/* Wiring: three modes over one shared set-algebra core. */
(function () {
  'use strict';

  var S = window.Sets, I = window.I18N, G = window.Generate,
      C = window.Challenge, W = window.Worksheet;

  var $ = function (id) { return document.getElementById(id); };

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem('vt.' + key);
      localStorage.setItem('vt.' + key, value);
    } catch (e) { /* file:// or private mode — settings just won't persist */ }
    return null;
  }

  var savedLevel = store('level');
  var state = {
    lang: I.has(store('lang')) ? store('lang') : 'de',
    notation: ['school', 'keyboard', 'words'].indexOf(store('notation')) >= 0
      ? store('notation') : 'school',
    level: savedLevel === 'mix' ? 'mix' : (Number(savedLevel) || 1),
    theme: store('theme') !== null
      ? store('theme')
      : (document.documentElement.getAttribute('data-theme') || ''),
    streak: 0,
    best: Number(store('best')) || 0,
    trainRecent: [],
    freeAst: null,
    freeText: null,
    sheetItems: []
  };

  function notationOpt() {
    return {
      words: state.notation === 'words',
      keyboard: state.notation === 'keyboard',
      lang: state.lang
    };
  }

  /* ---- the two challenge cards ----------------------------------------- */

  var trainCard = C.create({
    notation: notationOpt,
    showNext: true,
    onNext: function () { newChallenge(); },
    onCorrect: function (firstTry) {
      if (firstTry) {
        state.streak += 1;
        if (state.streak > state.best) { state.best = state.streak; store('best', String(state.best)); }
      }
      renderScore();
    },
    onWrong: function () { state.streak = 0; renderScore(); },
    onReveal: function () { state.streak = 0; renderScore(); }
  });

  /* The formula tab is the same challenge — you just wrote it yourself, so
     there is no score, no next button, and no need to repeat the typed
     form back at you. Equivalents are a reward for solving, not a hint. */
  var freeCard = C.create({
    notation: notationOpt,
    showNext: false,
    showAscii: false,
    onCorrect: function () { renderFreeEquiv(); },
    onReveal: function () { renderFreeEquiv(); }
  });

  /* ---- generic chrome -------------------------------------------------- */

  function applyStaticText() {
    I.set(state.lang);
    document.documentElement.lang = state.lang;
    document.title = I.t('app.title');
    var i, nodes = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < nodes.length; i++) nodes[i].textContent = I.t(nodes[i].getAttribute('data-i18n'));
    nodes = document.querySelectorAll('[data-i18n-label]');
    for (i = 0; i < nodes.length; i++) nodes[i].setAttribute('aria-label', I.t(nodes[i].getAttribute('data-i18n-label')));
    $('formulaInput').placeholder = I.t('free.placeholder');
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    $('themeBtn').textContent = state.theme === 'light' ? '☀' : state.theme === 'dark' ? '☾' : '◐';
  }

  function setTab(name) {
    ['train', 'free', 'sheet'].forEach(function (n) { $('tab-' + n).hidden = n !== name; });
    var tabs = document.querySelectorAll('.tabs button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-selected', tabs[i].getAttribute('data-tab') === name ? 'true' : 'false');
    }
  }

  function levelLabel(lv) { return lv === 'mix' ? I.t('level.mix') : I.t('level.' + lv); }

  function buildLevelChips() {
    var host = $('levelChips');
    host.innerHTML = '';
    G.ORDER.concat(['mix']).forEach(function (lv) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = levelLabel(lv);
      b.setAttribute('aria-pressed', String(lv === state.level));
      b.addEventListener('click', function () {
        state.level = lv;
        store('level', String(lv));
        buildLevelChips();
        newChallenge();
      });
      host.appendChild(b);
    });
  }

  function buildSheetLevels() {
    var sel = $('sheetLevel'), keep = sel.value;
    sel.innerHTML = '';
    G.ORDER.concat(['mix']).forEach(function (lv) {
      var o = document.createElement('option');
      o.value = String(lv);
      o.textContent = levelLabel(lv);
      sel.appendChild(o);
    });
    sel.value = keep || '2';
  }

  function buildHelpTable() {
    var t = $('helpTable');
    t.innerHTML = '<thead><tr><th>' + I.t('free.helpSym') + '</th><th>' +
      I.t('free.helpName') + '</th><th>' + I.t('free.helpType') + '</th></tr></thead>';
    var body = document.createElement('tbody');
    I.help().forEach(function (row) {
      var tr = document.createElement('tr');
      row.forEach(function (cell, i) {
        var td = document.createElement('td');
        /* The symbol column carries markup for the overbar. */
        if (i === 0) td.innerHTML = cell; else td.textContent = cell;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    t.appendChild(body);
  }

  /* ---- practice mode --------------------------------------------------- */

  function newChallenge() {
    var ch = G.next(state.level, state.trainRecent);
    G.remember(state.trainRecent, ch);
    trainCard.setChallenge(ch);
  }

  function renderScore() {
    $('streakOut').textContent = state.streak;
    $('bestOut').textContent = state.best;
  }

  /* ---- your own formula ------------------------------------------------ */

  var KEYS = ['A', 'B', 'C', 'u', 'n', "'", '\\', 'xor', '(', ')', 'U', '{}'];

  function buildKeypad() {
    var host = $('keypad');
    host.innerHTML = '';
    KEYS.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'key';
      b.textContent = k;
      b.addEventListener('click', function () { insert(k); });
      host.appendChild(b);
    });
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'key key--util';
    back.textContent = '⌫';
    back.addEventListener('click', function () {
      var el = $('formulaInput');
      var a = el.selectionStart, b = el.selectionEnd;
      if (a === b && a > 0) { el.value = el.value.slice(0, a - 1) + el.value.slice(a); a -= 1; }
      else { el.value = el.value.slice(0, a) + el.value.slice(b); }
      el.selectionStart = el.selectionEnd = a;
      el.focus();
      renderFree();
    });
    host.appendChild(back);
  }

  function insert(text) {
    var el = $('formulaInput');
    var a = el.selectionStart, b = el.selectionEnd;
    el.value = el.value.slice(0, a) + text + el.value.slice(b);
    el.selectionStart = el.selectionEnd = a + text.length;
    el.focus();
    renderFree();
  }

  function renderFreeEquiv() {
    var host = $('freeEquiv');
    if (!state.freeAst) { host.hidden = true; return; }
    var n = S.setCount(state.freeAst);
    var alts = S.alternatives(state.freeAst, n, 2);
    if (!alts.length) { host.hidden = true; return; }
    host.hidden = false;
    host.innerHTML = '<span class="field-label">' + I.t('free.equiv') + '</span>' +
      alts.map(function (alt) {
        return '<span class="equiv">' + S.formatHTML(alt.ast, notationOpt()) + '</span>';
      }).join('');
  }

  function renderFree() {
    var input = $('formulaInput');
    var res = S.parse(input.value);
    var errBox = $('parseError');

    if (res.error) {
      input.classList.add('is-bad');
      var e = res.error;
      errBox.innerHTML = I.t('err.' + e.code, { t: e.text }) +
        (e.text ? ' <code>' + I.t('err.pos', { n: e.pos + 1 }) + '</code>' : '');
      return;                     /* keep the last valid challenge on screen */
    }

    input.classList.remove('is-bad');
    errBox.textContent = '';

    var ast = res.ast;
    var text = S.format(ast);
    /* Only restart the challenge when the formula actually changed — typing
       a space should not wipe out what has already been shaded. */
    if (text === state.freeText) return;

    state.freeAst = ast;
    state.freeText = text;
    var n = S.setCount(ast);
    freeCard.setChallenge({ ast: ast, n: n, mask: S.maskOf(ast, n) });
    $('freeEquiv').hidden = true;
  }

  /* ---- worksheet mode --------------------------------------------------- */

  function sheetLevelValue() {
    var v = $('sheetLevel').value;
    return v === 'mix' ? 'mix' : Number(v);
  }

  function rerollSheet() {
    state.sheetItems = G.batch(sheetLevelValue(), Number($('sheetCount').value));
    renderSheet();
  }

  function renderSheet() {
    var opt = notationOpt();
    opt.withKey = $('sheetKey').checked;
    W.render($('sheetOut'), state.sheetItems, opt);
  }

  /* ---- language and notation ------------------------------------------- */

  function rerenderAll() {
    trainCard.render();
    freeCard.render();
    renderSheet();
    if (!$('freeEquiv').hidden) renderFreeEquiv();
  }

  function setLang(lang) {
    state.lang = lang;
    store('lang', lang);
    var btns = $('langSeg').querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-lang') === lang));
    }
    applyStaticText();
    buildLevelChips();
    buildSheetLevels();
    buildHelpTable();
    rerenderAll();
  }

  function setNotation(mode) {
    state.notation = mode;
    store('notation', mode);
    var btns = $('notationSeg').querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', String(btns[i].getAttribute('data-notation') === mode));
    }
    rerenderAll();
  }

  /* ---- boot ------------------------------------------------------------- */

  function init() {
    $('trainCardHost').appendChild(trainCard.el);
    $('freeCardHost').appendChild(freeCard.el);

    applyTheme();
    buildKeypad();
    buildLevelChips();
    buildSheetLevels();
    buildHelpTable();
    applyStaticText();

    var langBtns = $('langSeg').querySelectorAll('button');
    for (var i = 0; i < langBtns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
      })(langBtns[i]);
    }
    var notBtns = $('notationSeg').querySelectorAll('button');
    for (var j = 0; j < notBtns.length; j++) {
      (function (b) {
        b.addEventListener('click', function () { setNotation(b.getAttribute('data-notation')); });
      })(notBtns[j]);
    }

    $('themeBtn').addEventListener('click', function () {
      state.theme = state.theme === '' ? 'light' : state.theme === 'light' ? 'dark' : '';
      store('theme', state.theme);
      applyTheme();
    });

    var tabs = document.querySelectorAll('.tabs button');
    for (var k = 0; k < tabs.length; k++) {
      (function (b) {
        b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
      })(tabs[k]);
    }

    $('formulaInput').addEventListener('input', renderFree);

    $('sheetLevel').addEventListener('change', rerollSheet);
    $('sheetCount').addEventListener('change', rerollSheet);
    $('sheetKey').addEventListener('change', renderSheet);
    $('btnReroll').addEventListener('click', rerollSheet);
    $('btnPrint').addEventListener('click', function () { window.print(); });
    if (window.self !== window.top) {
      var note = document.createElement('span');
      note.className = 'hint';
      note.id = 'framedNote';
      note.setAttribute('data-i18n', 'sheet.framed');
      note.textContent = I.t('sheet.framed');
      $('btnPrint').parentNode.appendChild(note);
    }

    newChallenge();
    renderFree();
    rerollSheet();
    setLang(state.lang);
    setNotation(state.notation);
    renderScore();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
