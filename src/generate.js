/* Challenge generation. Each level is a bank of expression shapes; the
   concrete sets are shuffled into them, so one shape yields many challenges. */
(function (global) {
  'use strict';

  var S = global.Sets;
  var v = S.v, not = S.not, and = S.and, or = S.or, diff = S.diff, sym = S.sym;
  var a = v(0), b = v(1), c = v(2);

  var LEVELS = {
    1: {
      n: 2,
      bank: [
        or(a, b),
        and(a, b),
        not(a),
        diff(a, b),
        or(a, not(b))
      ]
    },
    2: {
      n: 2,
      bank: [
        not(or(a, b)),
        not(and(a, b)),
        and(not(a), b),
        and(not(a), not(b)),
        or(not(a), b),
        sym(a, b),
        not(sym(a, b)),
        diff(not(a), b)
      ]
    },
    3: {
      n: 3,
      bank: [
        or(or(a, b), c),
        and(and(a, b), c),
        and(or(a, b), c),
        or(a, and(b, c)),
        diff(or(a, b), c),
        and(and(a, b), not(c)),
        or(and(a, b), c),
        diff(a, or(b, c))
      ]
    },
    4: {
      n: 3,
      bank: [
        and(not(or(a, b)), c),
        and(a, not(or(b, c))),
        or(not(and(a, b)), c),
        and(sym(a, b), c),
        diff(sym(a, b), c),
        or(and(not(a), not(b)), c),
        not(or(or(a, b), c)),
        or(diff(a, b), diff(c, b)),
        and(or(a, b), not(and(a, b))),
        and(not(a), or(b, c))
      ]
    }
  };

  var ORDER = [1, 2, 3, 4];

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function levelOf(level) {
    return level === 'mix' ? pick(ORDER) : level;
  }

  /* A challenge is identified both by how it reads and by which regions it
     covers — "(A ∪ B)′" and "A′ ∖ B" are different formulas with the same
     answer, and a worksheet carrying both teaches nothing twice. */
  function keyOf(ch) { return '#' + ch.n + ':' + ch.mask; }

  function remember(recent, ch) {
    recent.push(ch.text);
    recent.push(keyOf(ch));
    while (recent.length > 24) recent.shift();
    return recent;
  }

  /* recent: keys from remember(). Returns the freshest challenge it can
     find; once the level's pool is exhausted it repeats rather than fail. */
  function next(level, recent) {
    recent = recent || [];
    var relaxed = null;
    for (var attempt = 0; attempt < 80; attempt++) {
      var lv = levelOf(level);
      var spec = LEVELS[lv];
      var ast = S.remap(pick(spec.bank), shuffle([0, 1, 2].slice(0, spec.n)));
      var mask = S.maskOf(ast, spec.n);
      /* An expression covering nothing or everything is not a drawing task. */
      if (mask === 0 || mask === S.fullMask(spec.n)) continue;
      var cand = { ast: ast, n: spec.n, mask: mask, text: S.format(ast), level: lv };
      if (!relaxed) relaxed = cand;
      if (recent.indexOf(cand.text) >= 0 || recent.indexOf(keyOf(cand)) >= 0) continue;
      return cand;
    }
    return relaxed;
  }

  function batch(level, count) {
    var out = [], recent = [];
    for (var i = 0; i < count; i++) {
      var ch = next(level, recent);
      out.push(ch);
      remember(recent, ch);
    }
    return out;
  }

  global.Generate = {
    next: next, batch: batch, remember: remember, keyOf: keyOf,
    LEVELS: LEVELS, ORDER: ORDER
  };
})(window);
