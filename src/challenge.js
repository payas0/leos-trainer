/* One shading challenge: the formula, the diagram to shade, and the
   check / steps / answer controls. Used by both the practice tab and the
   your-own-formula tab, so the two behave identically. */
(function (global) {
  'use strict';

  var S = global.Sets, V = global.Venn, I = global.I18N, SV = global.StepsView;

  function el(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  function button(cls) {
    var b = el('button', cls);
    b.type = 'button';
    return b;
  }

  /* Clipboard API needs a secure origin; opened from disk it is absent, so
     fall back to a throwaway textarea. */
  function copyText(text, btn) {
    var label = I.t('copy');
    var done = function () {
      btn.textContent = I.t('copy.done');
      setTimeout(function () { btn.textContent = label; }, 1400);
    };
    var manual = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* nothing to do */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, manual);
    } else manual();
  }

  function create(opts) {
    opts = opts || {};
    var notation = opts.notation || function () { return {}; };

    var root = el('div');
    var card = el('div', 'card');

    var promptLabel = el('p', 'prompt-label');
    var expr = el('p', 'expr');

    var ascii = el('p', 'expr-ascii');
    var asciiLabel = el('span', 'expr-ascii-label');
    var asciiCode = document.createElement('code');
    var copyBtn = button('copy-btn');
    ascii.appendChild(asciiLabel);
    ascii.appendChild(asciiCode);
    ascii.appendChild(copyBtn);

    var play = el('div', 'play');
    var vennHost = el('div');
    var side = el('div', 'play-side');
    var btnCheck = button('btn btn--primary');
    var btnSteps = button('btn');
    var btnAnswer = button('btn');
    var btnNext = opts.showNext ? button('btn') : null;
    var hint = el('p', 'hint');
    side.appendChild(btnCheck);
    side.appendChild(btnSteps);
    side.appendChild(btnAnswer);
    if (btnNext) side.appendChild(btnNext);
    side.appendChild(hint);
    play.appendChild(vennHost);
    play.appendChild(side);

    var status = el('p', 'status');

    card.appendChild(promptLabel);
    card.appendChild(expr);
    card.appendChild(ascii);
    card.appendChild(play);
    card.appendChild(status);

    var stepsBox = el('div', 'steps');
    stepsBox.hidden = true;

    root.appendChild(card);
    root.appendChild(stepsBox);

    var ch = null, venn = null;
    var checked = false, helped = false, stepsOpen = false;

    function setStatus(html, kind) {
      status.className = 'status' + (kind ? ' status--' + kind : '');
      status.innerHTML = html;
    }

    function mountVenn(n) {
      vennHost.innerHTML = '';
      venn = V.create({
        n: n,
        size: 460,
        fluid: true,
        maxWidth: 560,
        interactive: true,
        regionName: function (r) { return I.regionName(r, n); },
        onChange: function () { if (!checked) setStatus(''); }
      });
      vennHost.appendChild(venn.el);
    }

    function renderExpr() {
      if (!ch) return;
      var opt = notation();
      expr.className = 'expr' +
        (opt.words ? ' expr--words' : '') +
        (opt.keyboard ? ' expr--kbd' : '');
      expr.innerHTML = S.formatHTML(ch.ast, opt);

      /* The typeable form is redundant when it is already what is shown,
         and when the formula came from a text field the user typed. */
      var show = opts.showAscii !== false && !opt.keyboard;
      ascii.hidden = !show;
      if (show) {
        asciiLabel.textContent = I.t('expr.typeable');
        asciiCode.textContent = S.formatKeyboard(ch.ast);
        copyBtn.textContent = I.t('copy');
      }
    }

    function renderSteps() {
      stepsBox.hidden = !stepsOpen;
      btnSteps.textContent = I.t(stepsOpen ? 'train.stepsHide' : 'train.steps');
      if (!stepsOpen || !ch) return;
      SV.render(stepsBox, ch.ast, ch.n, notation());
    }

    function renderChrome() {
      promptLabel.textContent = I.t('train.prompt');
      hint.textContent = I.t('train.hint');
      btnAnswer.textContent = I.t('train.solution');
      if (btnNext) btnNext.textContent = I.t('train.next');
      btnCheck.textContent = I.t(checked && !btnCheck.disabled ? 'train.retry' : 'train.check');
      renderExpr();
      renderSteps();
    }

    function check() {
      if (!ch) return;

      if (checked) {                    /* the button reads "try again" now */
        checked = false;
        venn.setState({ mode: 'edit', answer: null });
        btnCheck.textContent = I.t('train.check');
        setStatus('');
        return;
      }

      var shaded = venn.shaded;
      if (shaded === 0) {               /* nothing to check yet */
        setStatus(I.t('train.nothing'), 'no');
        return;
      }

      if (shaded === ch.mask) {
        checked = true;
        venn.setState({ mode: 'check', answer: ch.mask });
        btnCheck.disabled = true;
        setStatus('<b>' + I.t(helped ? 'train.correct' : 'train.correctFirst') + '</b>', 'ok');
        if (opts.onCorrect) opts.onCorrect(!helped, ch);
        return;
      }

      var full = S.fullMask(ch.n);
      var wrong = S.countBits(shaded & ~ch.mask & full);
      var missing = S.countBits(~shaded & ch.mask & full);
      var parts = [], legend = [];
      if (wrong) {
        parts.push(I.t(wrong === 1 ? 'train.tooMany.one' : 'train.tooMany.other', { n: wrong }));
        legend.push(I.t('train.legendWrong'));
      }
      if (missing) {
        parts.push(I.t(missing === 1 ? 'train.missing.one' : 'train.missing.other', { n: missing }));
        legend.push(I.t('train.legendMissing'));
      }

      checked = true;
      helped = true;
      venn.setState({ mode: 'check', answer: ch.mask });
      btnCheck.textContent = I.t('train.retry');
      setStatus(parts.join(' ') + ' <span class="legend">' + legend.join(' · ') + '</span>', 'no');
      if (opts.onWrong) opts.onWrong(ch);
    }

    function reveal() {
      if (!ch) return;
      helped = true;
      checked = true;
      venn.setState({ mode: 'show', answer: ch.mask });
      btnCheck.disabled = true;
      setStatus(I.t('train.revealed') +
        ' <span class="legend">' + SV.regionSummary(ch.mask, ch.n) + '</span>');
      if (opts.onReveal) opts.onReveal(ch);
    }

    function setChallenge(next) {
      ch = next;
      checked = false;
      helped = false;
      stepsOpen = false;
      mountVenn(ch.n);
      venn.setLabel(S.format(ch.ast));
      btnCheck.disabled = false;
      setStatus('');
      renderChrome();
    }

    btnCheck.addEventListener('click', check);
    btnAnswer.addEventListener('click', reveal);
    btnSteps.addEventListener('click', function () {
      stepsOpen = !stepsOpen;
      renderSteps();
    });
    copyBtn.addEventListener('click', function () {
      if (ch) copyText(S.formatKeyboard(ch.ast), copyBtn);
    });
    if (btnNext) btnNext.addEventListener('click', function () {
      if (opts.onNext) opts.onNext();
    });

    return {
      el: root,
      setChallenge: setChallenge,
      render: renderChrome,
      current: function () { return ch; }
    };
  }

  global.Challenge = { create: create, copyText: copyText };
})(window);
