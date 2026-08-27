/* Set algebra core: AST, evaluation over regions, formatting, parsing, steps. */
(function (global) {
  'use strict';

  var NAMES = ['A', 'B', 'C'];

  function v(i) { return { t: 'var', i: i }; }
  function not(a) { return { t: 'not', a: a }; }
  function and(a, b) { return { t: 'and', a: a, b: b }; }
  function or(a, b) { return { t: 'or', a: a, b: b }; }
  function diff(a, b) { return { t: 'diff', a: a, b: b }; }
  function sym(a, b) { return { t: 'sym', a: a, b: b }; }
  var UNIV = { t: 'univ' };
  var EMPTY = { t: 'empty' };

  /* ---- evaluation ------------------------------------------------------ */
  /* A region is a bitmask over set membership: bit i set means "inside set i".
     With n sets there are 2^n regions, and any expression evaluates to a
     bitfield over those regions — so comparing answers is one === test. */

  function inRegion(ast, r) {
    switch (ast.t) {
      case 'var': return ((r >> ast.i) & 1) === 1;
      case 'not': return !inRegion(ast.a, r);
      case 'and': return inRegion(ast.a, r) && inRegion(ast.b, r);
      case 'or': return inRegion(ast.a, r) || inRegion(ast.b, r);
      case 'diff': return inRegion(ast.a, r) && !inRegion(ast.b, r);
      case 'sym': return inRegion(ast.a, r) !== inRegion(ast.b, r);
      case 'univ': return true;
      case 'empty': return false;
    }
    return false;
  }

  function maskOf(ast, n) {
    var m = 0, count = 1 << n;
    for (var r = 0; r < count; r++) if (inRegion(ast, r)) m |= (1 << r);
    return m;
  }

  function fullMask(n) { return (1 << (1 << n)) - 1; }

  function countBits(m) {
    var c = 0;
    while (m) { c += m & 1; m >>= 1; }
    return c;
  }

  function regionList(mask, n) {
    var out = [], count = 1 << n;
    for (var r = 0; r < count; r++) if (mask & (1 << r)) out.push(r);
    return out;
  }

  function varsUsed(ast, out) {
    out = out || {};
    if (ast.t === 'var') out[ast.i] = true;
    if (ast.a) varsUsed(ast.a, out);
    if (ast.b) varsUsed(ast.b, out);
    return out;
  }

  /* How many circles to draw. Always at least two, so a lone A still reads
     as a Venn diagram rather than a single circle. */
  function setCount(ast) {
    var used = varsUsed(ast), max = -1, k;
    for (k in used) if (used.hasOwnProperty(k)) max = Math.max(max, +k);
    return Math.min(3, Math.max(2, max + 1));
  }

  function remap(ast, p) {
    switch (ast.t) {
      case 'var': return v(p[ast.i]);
      case 'not': return not(remap(ast.a, p));
      case 'univ': return UNIV;
      case 'empty': return EMPTY;
      default: return { t: ast.t, a: remap(ast.a, p), b: remap(ast.b, p) };
    }
  }

  /* ---- formatting ------------------------------------------------------ */

  var PREC = { or: 1, diff: 2, sym: 2, and: 3, not: 4, var: 5, univ: 5, empty: 5 };

  var OPS_SYMBOL = {
    names: NAMES, univ: 'U', empty: '∅',
    or: '∪', and: '∩', diff: '\\', sym: 'Δ',
    not: '′', notPostfix: true
  };

  /* Typeable form — every character is on a normal keyboard, so a formula
     can be copied out of the app, typed back in, or written in a message. */
  var OPS_KEYBOARD = {
    names: NAMES, univ: 'U', empty: '{}',
    or: 'u', and: 'n', diff: '\\', sym: 'xor',
    not: "'", notPostfix: true
  };

  var OPS_WORDS = {
    de: {
      names: NAMES, univ: 'U', empty: 'leere Menge',
      or: 'vereinigt mit', and: 'geschnitten mit', diff: 'ohne',
      sym: 'x', symPrefix: 'genau eines von', not: 'nicht', notPostfix: false
    },
    en: {
      names: NAMES, univ: 'U', empty: 'empty set',
      or: 'union', and: 'intersect', diff: 'without',
      sym: 'x', symPrefix: 'exactly one of', not: 'not', notPostfix: false
    }
  };

  function isBinary(t) { return t === 'or' || t === 'and' || t === 'diff' || t === 'sym'; }

  function fmt(ast, need, ops) {
    var p = PREC[ast.t], s;
    switch (ast.t) {
      case 'var': return ops.names[ast.i];
      case 'univ': return ops.univ;
      case 'empty': return ops.empty;
      case 'not':
        if (ops.notOverline) {
          /* The bar does the grouping, so the operand takes no brackets and
             the whole thing behaves as a single atom to its parent. */
          s = '<span class="ovl">' + fmt(ast.a, 0, ops) + '</span>';
          p = PREC.var;
        } else {
          s = ops.notPostfix
            ? fmt(ast.a, PREC.not + 1, ops) + ops.not
            : ops.not + ' ' + fmt(ast.a, PREC.not + 1, ops);
        }
        break;
      default:
        /* "A only-in-one-of B" does not read as English or German, so in
           words mode symmetric difference becomes a prefix form. */
        if (ops.symPrefix && ast.t === 'sym') {
          s = ops.symPrefix + ' (' + fmt(ast.a, 0, ops) + ', ' + fmt(ast.b, 0, ops) + ')';
          p = PREC.var;
        } else {
          s = operand(ast.a, ast, ops) + ' ' + ops[ast.t] + ' ' + operand(ast.b, ast, ops);
        }
    }
    return p < need ? '(' + s + ')' : s;
  }

  /* Display favours clarity over minimal brackets: a nested operator is
     always bracketed unless it continues a chain of the same associative
     operator (A ∪ B ∪ C stays flat, (A △ B) ∖ C does not). The parser is
     more permissive than this — precedence still applies to typed input. */
  function operand(node, parent, ops) {
    if (isBinary(node.t)) {
      var chain = node.t === parent.t && (parent.t === 'or' || parent.t === 'and');
      return chain ? fmt(node, 0, ops) : '(' + fmt(node, 0, ops) + ')';
    }
    if (node.t === 'not' && !ops.notPostfix) return '(' + fmt(node, 0, ops) + ')';
    return fmt(node, 0, ops);
  }

  function opsFor(opt) {
    opt = opt || {};
    if (opt.words) return OPS_WORDS[opt.lang] || OPS_WORDS.de;
    if (opt.keyboard) return OPS_KEYBOARD;
    return OPS_SYMBOL;
  }

  function format(ast, opt) { return fmt(ast, 0, opsFor(opt)); }

  /* Three display modes over one formatter:
       school   — ∪ ∩ \\ with the complement written as an overbar (Ā)
       keyboard — plain typeable text, copy-paste and retype safe
       words    — the operators spelled out in German or English         */
  function formatHTML(ast, opt) {
    opt = opt || {};
    var base = opsFor(opt), ops = {}, k;
    for (k in base) if (base.hasOwnProperty(k)) ops[k] = base[k];

    if (opt.keyboard) return fmt(ast, 0, ops);

    ops.names = ['<i>A</i>', '<i>B</i>', '<i>C</i>'];
    if (opt.words) return fmt(ast, 0, ops);

    ops.univ = '<i>U</i>';
    ops.notOverline = true;
    ['or', 'and', 'diff', 'sym', 'empty'].forEach(function (key) {
      ops[key] = '<span class="op">' + base[key] + '</span>';
    });
    return fmt(ast, 0, ops);
  }

  function formatKeyboard(ast) { return fmt(ast, 0, OPS_KEYBOARD); }

  /* ---- parsing --------------------------------------------------------- */

  var KEYWORDS = {
    union: 'or', or: 'or', oder: 'or', vereinigt: 'or', vereinigung: 'or', cup: 'or',
    and: 'and', und: 'and', schnitt: 'and', geschnitten: 'and', durchschnitt: 'and',
    intersect: 'and', intersection: 'and', cap: 'and',
    minus: 'diff', ohne: 'diff', without: 'diff', diff: 'diff', differenz: 'diff',
    xor: 'sym', symdiff: 'sym',
    not: 'not', nicht: 'not', complement: 'not', komplement: 'not', compl: 'not'
  };

  var CHAR_OPS = {
    '∪': 'or', '|': 'or', '+': 'or',
    '∩': 'and', '&': 'and', '*': 'and',
    '∖': 'diff', '\\': 'diff', '-': 'diff', '−': 'diff',
    '△': 'sym', 'Δ': 'sym', '∆': 'sym'
  };

  /* U+2032 PRIME is what the app itself prints, so it must parse too. */
  var COMPL_CHARS = "'′’ʼ´`ᶜ";
  var PREFIX_NOT = '¬~!';

  function ParseError(code, pos, text) {
    return { code: code, pos: pos, text: text || '' };
  }

  function tokenize(src) {
    var toks = [], i = 0, n = src.length;
    while (i < n) {
      var ch = src.charAt(i);
      if (/\s/.test(ch)) { i++; continue; }

      if (/[A-Za-z]/.test(ch)) {
        var start = i, run = '';
        while (i < n && /[A-Za-z]/.test(src.charAt(i))) { run += src.charAt(i); i++; }
        var kw = KEYWORDS[run.toLowerCase()];
        if (kw) { toks.push({ k: kw, pos: start, s: run }); continue; }

        /* Not a whole keyword, so scan inside the run — "AuB", "AnB" and
           "AxorB" are all written without spaces. Set letters win over
           keywords at each position, otherwise "cup" would read as C-u-p. */
        var j = 0;
        while (j < run.length) {
          var c = run.charAt(j), up = c.toUpperCase();

          if (up === 'A' || up === 'B' || up === 'C') {
            toks.push({ k: 'var', i: up.charCodeAt(0) - 65, pos: start + j, s: c });
            j++;
            continue;
          }

          var hit = null, len;
          for (len = Math.min(12, run.length - j); len >= 2; len--) {
            var sub = run.substr(j, len).toLowerCase();
            if (KEYWORDS[sub]) { hit = { k: KEYWORDS[sub], len: len, s: run.substr(j, len) }; break; }
          }
          if (hit) {
            toks.push({ k: hit.k, pos: start + j, s: hit.s });
            j += hit.len;
            continue;
          }

          if (up === 'N') toks.push({ k: 'and', pos: start + j, s: c });
          /* U is the universal set in operand position and union between
             operands; the parser decides which from context. */
          else if (up === 'U') toks.push({ k: 'ambigU', pos: start + j, s: c });
          else throw ParseError('unknown', start + j, c);
          j++;
        }
        continue;
      }

      if (CHAR_OPS[ch]) { toks.push({ k: CHAR_OPS[ch], pos: i, s: ch }); i++; continue; }
      if (COMPL_CHARS.indexOf(ch) >= 0) { toks.push({ k: 'compl', pos: i, s: ch }); i++; continue; }
      if (PREFIX_NOT.indexOf(ch) >= 0) { toks.push({ k: 'not', pos: i, s: ch }); i++; continue; }
      if (ch === '(' || ch === '[') { toks.push({ k: 'lp', pos: i, s: ch }); i++; continue; }
      if (ch === ')' || ch === ']') { toks.push({ k: 'rp', pos: i, s: ch }); i++; continue; }
      if (ch === '∅' || ch === '0') { toks.push({ k: 'empty', pos: i, s: ch }); i++; continue; }
      if (ch === '{' && src.charAt(i + 1) === '}') { toks.push({ k: 'empty', pos: i, s: '{}' }); i += 2; continue; }
      if (ch === '^' && /[cC]/.test(src.charAt(i + 1))) { toks.push({ k: 'compl', pos: i, s: '^c' }); i += 2; continue; }
      throw ParseError('unknown', i, ch);
    }
    return toks;
  }

  function parse(src) {
    var toks, pos = 0;
    try { toks = tokenize(src); }
    catch (e) { return { error: e }; }
    if (!toks.length) return { error: ParseError('empty', 0) };

    function peek() { return toks[pos] || { k: 'eof', pos: src.length, s: '' }; }
    function isBin(kind) {
      var t = peek();
      if (t.k === kind) return true;
      return kind === 'or' && t.k === 'ambigU';
    }

    function primary() {
      var t = peek();
      if (t.k === 'lp') {
        pos++;
        var inner = expr();
        if (peek().k !== 'rp') throw ParseError('unclosed', t.pos, '(');
        pos++;
        return postfix(inner);
      }
      if (t.k === 'var') { pos++; return postfix(v(t.i)); }
      if (t.k === 'ambigU') { pos++; return postfix(UNIV); }
      if (t.k === 'empty') { pos++; return postfix(EMPTY); }
      if (t.k === 'not') { pos++; return postfix(not(primary())); }
      if (t.k === 'rp') throw ParseError('extra_paren', t.pos, t.s);
      if (t.k === 'eof') throw ParseError('operand_expected', t.pos, '');
      throw ParseError('operand_expected', t.pos, t.s);
    }

    function postfix(node) {
      while (peek().k === 'compl') { pos++; node = not(node); }
      return node;
    }

    function level(kinds, next) {
      var node = next();
      for (;;) {
        var hit = null;
        for (var i = 0; i < kinds.length; i++) if (isBin(kinds[i])) { hit = kinds[i]; break; }
        if (!hit) return node;
        pos++;
        var rhs = next();
        node = hit === 'and' ? and(node, rhs)
          : hit === 'or' ? or(node, rhs)
            : hit === 'diff' ? diff(node, rhs) : sym(node, rhs);
      }
    }

    function andLevel() { return level(['and'], primary); }
    function diffLevel() { return level(['diff', 'sym'], andLevel); }
    function expr() { return level(['or'], diffLevel); }

    var ast;
    try { ast = expr(); }
    catch (e) { return { error: e }; }
    if (pos < toks.length) return { error: ParseError('trailing', toks[pos].pos, toks[pos].s) };
    return { ast: ast };
  }

  /* ---- step-by-step solution ------------------------------------------ */
  /* Post-order walk: every sub-expression is itself a set of regions, so
     each node becomes one drawable step, innermost first. */

  function steps(ast, n) {
    var out = [];
    (function walk(node) {
      if (node.t === 'var' || node.t === 'univ' || node.t === 'empty') return;
      if (node.a) walk(node.a);
      if (node.b) walk(node.b);
      out.push({ ast: node, mask: maskOf(node, n) });
    })(ast);
    if (!out.length) out.push({ ast: ast, mask: maskOf(ast, n) });
    return out;
  }

  /* ---- equivalent expressions ----------------------------------------- */
  /* Enumerate short expressions over the same sets and keep the ones that
     land on exactly the same regions. This is where De Morgan shows up. */

  function alternatives(ast, n, limit) {
    var target = maskOf(ast, n), mine = format(ast), i, x, y, k;
    var atoms = [];
    for (i = 0; i < n; i++) { atoms.push(v(i)); atoms.push(not(v(i))); }
    var cands = atoms.concat([UNIV, EMPTY]);
    var bin = { or: or, and: and, diff: diff, sym: sym };
    var kinds = ['or', 'and', 'diff', 'sym'];
    for (x = 0; x < atoms.length; x++) {
      for (y = 0; y < atoms.length; y++) {
        if (format(atoms[x]) === format(atoms[y])) continue;
        for (k = 0; k < kinds.length; k++) {
          var e = bin[kinds[k]](atoms[x], atoms[y]);
          cands.push(e);
          cands.push(not(e));
        }
      }
    }
    /* Key that ignores operand order for commutative operators, so
       "B′ ∩ A′" is not offered as a second, different-looking answer. */
    function canon(node) {
      switch (node.t) {
        case 'var': return NAMES[node.i];
        case 'univ': return 'U';
        case 'empty': return '0';
        case 'not': return '!(' + canon(node.a) + ')';
        default:
          var l = canon(node.a), r = canon(node.b);
          if (node.t !== 'diff' && l > r) { var tmp = l; l = r; r = tmp; }
          return node.t + '(' + l + ',' + r + ')';
      }
    }

    var seen = {}, res = [], hits = [];
    seen[canon(ast)] = 1;
    for (i = 0; i < cands.length; i++) {
      if (maskOf(cands[i], n) !== target) continue;
      var key = canon(cands[i]);
      if (seen[key]) continue;
      seen[key] = 1;
      var s = format(cands[i]);
      if (s === mine) continue;
      hits.push({ ast: cands[i], text: s });
    }
    /* Prefer plain ∪ / ∩ / ′ rewrites — those are the ones worth learning
       (De Morgan), not an incidental ∖ or △ form of the same regions. */
    function score(s) {
      /* Must list the characters format() actually emits — this silently
         stopped working once ∖ became a plain backslash. */
      var odd = s.replace(/[^\\Δ]/g, '').length;
      return s.length + 4 * odd;
    }
    hits.sort(function (p, q) { return score(p.text) - score(q.text) || p.text.localeCompare(q.text); });
    /* Only keep runners-up that are genuinely comparable to the best one;
       a contorted equivalent teaches nothing. */
    var best = hits.length ? score(hits[0].text) : 0;
    for (i = 0; i < hits.length && res.length < (limit || 2); i++) {
      if (score(hits[i].text) > best + 4) break;
      res.push(hits[i]);
    }
    return res;
  }

  global.Sets = {
    NAMES: NAMES,
    v: v, not: not, and: and, or: or, diff: diff, sym: sym, UNIV: UNIV, EMPTY: EMPTY,
    inRegion: inRegion, maskOf: maskOf, fullMask: fullMask, countBits: countBits,
    regionList: regionList, setCount: setCount, remap: remap,
    format: format, formatHTML: formatHTML, formatKeyboard: formatKeyboard,
    parse: parse, steps: steps,
    alternatives: alternatives
  };
})(window);
