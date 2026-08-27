/* Printable worksheet: blank diagrams to shade, then an answer key. */
(function (global) {
  'use strict';

  var S = global.Sets, V = global.Venn, I = global.I18N;

  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function render(host, items, opt) {
    opt = opt || {};
    host.innerHTML = '';

    var head = h('div', 'sheet-head');
    head.appendChild(h('h2', null, I.t('sheet.heading')));
    var meta = h('div', 'sheet-meta');
    meta.appendChild(h('span', null, I.t('sheet.name') + ':'));
    meta.appendChild(h('span', null, I.t('sheet.date') + ':'));
    head.appendChild(meta);
    host.appendChild(head);
    host.appendChild(h('p', 'sheet-intro', I.t('sheet.instructions')));

    var grid = h('div', 'sheet-grid');
    items.forEach(function (it, i) {
      var cell = h('div', 'sheet-item');
      var top = h('div', 'sheet-item-head');
      top.appendChild(h('span', 'sheet-num', (i + 1) + '.'));
      top.appendChild(h('span', 'sheet-expr', S.formatHTML(it.ast, opt)));
      cell.appendChild(top);
      var venn = V.create({ n: it.n, size: 200, interactive: false });
      venn.setLabel(S.format(it.ast));
      cell.appendChild(venn.el);
      grid.appendChild(cell);
    });
    host.appendChild(grid);

    if (!opt.withKey) return;

    var key = h('div', 'sheet-key');
    key.appendChild(h('h3', null, I.t('sheet.key')));
    var kgrid = h('div', 'sheet-grid');
    items.forEach(function (it, i) {
      var cell = h('div', 'sheet-item');
      var top = h('div', 'sheet-item-head');
      top.appendChild(h('span', 'sheet-num', (i + 1) + '.'));
      top.appendChild(h('span', 'sheet-expr', S.formatHTML(it.ast, opt)));
      cell.appendChild(top);
      var venn = V.create({ n: it.n, size: 140, interactive: false });
      venn.setState({ shaded: it.mask, mode: 'edit' });
      venn.setLabel(S.format(it.ast));
      cell.appendChild(venn.el);
      cell.appendChild(h('p', 'key-regions', I.regionNames(it.mask, it.n).join(' · ')));
      kgrid.appendChild(cell);
    });
    key.appendChild(kgrid);
    host.appendChild(key);
  }

  global.Worksheet = { render: render };
})(window);
