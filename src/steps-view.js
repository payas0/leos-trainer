/* Renders a worked solution: one thumbnail per sub-expression, innermost
   first, each with a sentence explaining what that operator did. */
(function (global) {
  'use strict';

  var S = global.Sets, V = global.Venn, I = global.I18N;

  function m(html) { return '<span class="m">' + html + '</span>'; }

  function explain(node, opt) {
    var params = { a: m(S.formatHTML(node.a || node, opt)) };
    if (node.b) params.b = m(S.formatHTML(node.b, opt));
    return I.t('step.' + node.t, params);
  }

  /* Region names contain commas ("A und B, nicht C"), so the list between
     them needs a separator that cannot be mistaken for one. */
  var SEP = ' · ';

  function regionSummary(mask, n) {
    var names = I.regionNames(mask, n);
    if (names.length <= 4) return names.join(SEP);
    return names.slice(0, 4).join(SEP) + ' …';
  }

  function render(host, ast, n, opt) {
    host.innerHTML = '';
    var steps = S.steps(ast, n);

    var heading = document.createElement('h2');
    heading.textContent = I.t('steps.title');
    host.appendChild(heading);

    var list = document.createElement('div');
    list.className = 'step-list';

    steps.forEach(function (st, i) {
      var isFinal = i === steps.length - 1;
      var item = document.createElement('div');
      item.className = 'step' + (isFinal ? ' is-final' : '');

      var thumbBox = document.createElement('div');
      thumbBox.className = 'step-thumb';
      var thumb = V.create({ n: n, size: 88, interactive: false });
      thumb.setState({ shaded: st.mask, mode: 'edit' });
      thumb.setLabel(S.format(st.ast) + ' — ' + regionSummary(st.mask, n));
      thumbBox.appendChild(thumb.el);

      var body = document.createElement('div');
      body.className = 'step-body';
      body.innerHTML =
        '<div class="step-n">' + (isFinal ? I.t('step.result') : (i + 1)) + '</div>' +
        '<div class="step-expr">' + S.formatHTML(st.ast, opt) + '</div>' +
        '<p class="step-text">' + explain(st.ast, opt) + '</p>' +
        '<p class="step-count">' +
          I.t('step.count', { k: S.countBits(st.mask), total: 1 << n }) +
          ' — ' + regionSummary(st.mask, n) +
        '</p>';

      item.appendChild(thumbBox);
      item.appendChild(body);
      list.appendChild(item);
    });

    host.appendChild(list);
  }

  global.StepsView = { render: render, regionSummary: regionSummary };
})(window);
