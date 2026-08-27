/* Venn diagram renderer. Region fills are built from nested SVG masks;
   clicks are resolved by distance-to-centre, which stays exact even where
   three circles overlap. */
(function (global) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  var GEO = {
    2: {
      w: 400, h: 300,
      rect: [10, 10, 380, 280],
      circles: [[160, 148, 90], [240, 148, 90]],
      labels: [[104, 86], [296, 86]]
    },
    3: {
      w: 400, h: 320,
      rect: [10, 10, 380, 300],
      circles: [[158, 132, 78], [242, 132, 78], [200, 208, 78]],
      labels: [[102, 84], [298, 84], [200, 274]]
    }
  };

  function el(name, attrs) {
    var e = document.createElementNS(NS, name), k;
    for (k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    return e;
  }

  function regionAt(x, y, geo) {
    var m = 0;
    for (var i = 0; i < geo.circles.length; i++) {
      var c = geo.circles[i], dx = x - c[0], dy = y - c[1];
      if (dx * dx + dy * dy <= c[2] * c[2]) m |= (1 << i);
    }
    return m;
  }

  function create(opts) {
    opts = opts || {};
    var n = opts.n || 2;
    var geo = GEO[n];
    var id = 'v' + (++uid);
    var size = opts.size || 400;
    var interactive = !!opts.interactive;
    var labelSize = Math.min(120, Math.round(17 * 400 / size));

    var wrap = document.createElement('div');
    wrap.className = 'venn' + (interactive ? ' venn--interactive' : '');
    /* Fluid diagrams fill their column and scale their labels with it;
       fixed ones (thumbnails, worksheet cells) render at exactly `size`. */
    wrap.style.width = opts.fluid ? '100%' : size + 'px';
    wrap.style.maxWidth = (opts.maxWidth || size) + 'px';

    var svg = el('svg', {
      viewBox: '0 0 ' + geo.w + ' ' + geo.h,
      xmlns: NS, role: 'img', class: 'venn-svg'
    });

    var defs = el('defs');

    /* Hatch patterns carry their own tint, so one fill attribute per region
       is enough to express every feedback state. */
    function hatch(name, colorVar, bgOpacity) {
      var p = el('pattern', {
        id: id + name, width: 8, height: 8,
        patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)'
      });
      var bg = el('rect', { width: 8, height: 8, opacity: bgOpacity });
      bg.style.fill = colorVar;
      var line = el('rect', { width: 3, height: 8, opacity: 0.55 });
      line.style.fill = colorVar;
      p.appendChild(bg); p.appendChild(line);
      defs.appendChild(p);
    }
    hatch('-hp', 'var(--pink)', 0.2);
    hatch('-hb', 'var(--blue)', 0.16);

    var clip = el('clipPath', { id: id + '-clip' });
    clip.appendChild(el('rect', { x: geo.rect[0], y: geo.rect[1], width: geo.rect[2], height: geo.rect[3], rx: 5 }));
    defs.appendChild(clip);

    for (var i = 0; i < n; i++) {
      var c = geo.circles[i];
      var mIn = el('mask', { id: id + '-in' + i, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: geo.w, height: geo.h });
      mIn.appendChild(el('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#fff' }));
      var mOut = el('mask', { id: id + '-out' + i, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: geo.w, height: geo.h });
      mOut.appendChild(el('rect', { x: 0, y: 0, width: geo.w, height: geo.h, fill: '#fff' }));
      mOut.appendChild(el('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#000' }));
      defs.appendChild(mIn); defs.appendChild(mOut);
    }
    svg.appendChild(defs);

    var frame = el('rect', {
      x: geo.rect[0], y: geo.rect[1], width: geo.rect[2], height: geo.rect[3],
      rx: 5, class: 'venn-frame', 'vector-effect': 'non-scaling-stroke'
    });
    svg.appendChild(frame);

    /* One group per region, built by intersecting "inside circle i" and
       "outside circle i" masks — n nested groups deep. */
    var fills = [];
    var count = 1 << n;
    for (var r = 0; r < count; r++) {
      var node = el('rect', { x: 0, y: 0, width: geo.w, height: geo.h, class: 'venn-fill' });
      fills.push(node);
      var cur = node;
      for (var k = 0; k < n; k++) {
        var g = el('g', { mask: 'url(#' + id + ((r >> k) & 1 ? '-in' : '-out') + k + ')' });
        g.appendChild(cur);
        cur = g;
      }
      var outer = el('g', { 'clip-path': 'url(#' + id + '-clip)', 'pointer-events': 'none' });
      outer.appendChild(cur);
      svg.appendChild(outer);
    }

    for (var j = 0; j < n; j++) {
      svg.appendChild(el('circle', {
        cx: geo.circles[j][0], cy: geo.circles[j][1], r: geo.circles[j][2],
        class: 'venn-outline', 'vector-effect': 'non-scaling-stroke'
      }));
    }

    if (opts.labels !== false) {
      for (var L = 0; L < n; L++) {
        var t = el('text', {
          x: geo.labels[L][0], y: geo.labels[L][1],
          'text-anchor': 'middle', 'font-size': labelSize, class: 'venn-label'
        });
        t.textContent = 'ABC'.charAt(L);
        svg.appendChild(t);
      }
      var u = el('text', {
        x: geo.rect[0] + 14, y: geo.rect[1] + labelSize + 2,
        'font-size': Math.round(labelSize * 0.72), class: 'venn-label venn-label--u'
      });
      u.textContent = 'U';
      svg.appendChild(u);
    }

    var hover = -1;
    var state = { shaded: 0, answer: null, mode: 'edit' };

    function paint() {
      for (var r = 0; r < count; r++) {
        var on = (state.shaded >> r) & 1;
        var want = state.answer === null ? on : (state.answer >> r) & 1;
        var cls = 'venn-fill';
        if (state.mode === 'check') {
          if (on && want) cls += ' is-correct';
          else if (on && !want) cls += ' is-wrong';
          else if (!on && want) cls += ' is-missing';
        } else if (state.mode === 'show') {
          if (want) cls += ' is-solution';
        } else if (on) {
          cls += ' is-shaded';
        }
        if (r === hover && state.mode === 'edit') cls += ' is-hover';
        fills[r].setAttribute('class', cls);
        var f = fills[r];
        f.style.fill = cls.indexOf('is-wrong') >= 0 ? 'url(#' + id + '-hp)'
          : cls.indexOf('is-missing') >= 0 ? 'url(#' + id + '-hb)' : '';
      }
    }

    if (interactive) {
      var pad = el('rect', {
        x: geo.rect[0], y: geo.rect[1], width: geo.rect[2], height: geo.rect[3],
        rx: 5, class: 'venn-hit'
      });
      svg.appendChild(pad);

      var toPoint = function (evt) {
        var ctm = svg.getScreenCTM();
        if (!ctm) return null;
        var pt = svg.createSVGPoint();
        pt.x = evt.clientX; pt.y = evt.clientY;
        return pt.matrixTransform(ctm.inverse());
      };

      pad.addEventListener('mousemove', function (e) {
        var p = toPoint(e);
        if (!p) return;
        var r = regionAt(p.x, p.y, geo);
        if (r !== hover) { hover = r; paint(); }
      });
      pad.addEventListener('mouseleave', function () {
        if (hover !== -1) { hover = -1; paint(); }
      });
      pad.addEventListener('click', function (e) {
        var p = toPoint(e);
        if (!p) return;
        toggle(regionAt(p.x, p.y, geo));
      });
    }

    wrap.appendChild(svg);

    /* Keyboard and screen-reader path: one real button per region, hidden
       until focused. Overlapping lens shapes cannot be tabbed to otherwise. */
    var keys = null;
    if (interactive && opts.regionName) {
      keys = document.createElement('div');
      keys.className = 'region-keys';
      for (var q = 0; q < count; q++) {
        (function (r) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'region-key';
          b.textContent = opts.regionName(r);
          b.addEventListener('click', function () { toggle(r); });
          b.addEventListener('focus', function () { hover = r; paint(); });
          b.addEventListener('blur', function () { hover = -1; paint(); });
          keys.appendChild(b);
        })(q);
      }
      wrap.appendChild(keys);
    }

    function toggle(r) {
      if (state.mode !== 'edit') return;
      state.shaded ^= (1 << r);
      paint();
      if (opts.onChange) opts.onChange(state.shaded, r);
    }

    function setState(next) {
      if (next.hasOwnProperty('shaded')) state.shaded = next.shaded;
      if (next.hasOwnProperty('answer')) state.answer = next.answer;
      if (next.hasOwnProperty('mode')) state.mode = next.mode;
      paint();
    }

    function setLabel(text) { svg.setAttribute('aria-label', text); }

    paint();
    return {
      el: wrap, svg: svg, setState: setState, setLabel: setLabel,
      get shaded() { return state.shaded; },
      keys: keys
    };
  }

  global.Venn = { create: create, GEO: GEO, regionAt: regionAt };
})(window);
