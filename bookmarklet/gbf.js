(function () {
  var d = document, S = 'gbf-style', B = 'gbf-bar', G = '#1f3d2e', W = '#d8e0d3';
  var k = 1.3;
  try { k = parseFloat(localStorage.getItem('gbf-k')) || 1.3; } catch (x) {}
  function save() { try { localStorage.setItem('gbf-k', k); } catch (x) {} }
  var bs = 'all:initial;font:600 17px sans-serif;background:rgba(16,35,26,.45);color:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:10px 15px';
  function off() {
    if (window.__gbfObs) { window.__gbfObs.disconnect(); window.__gbfObs = null; }
    if (window.__gbfUp) { removeEventListener('scroll', window.__gbfUp); window.__gbfUp = null; }
    var s = d.getElementById(S); if (s) s.remove();
    var b = d.getElementById(B); if (b) b.remove();
    d.querySelectorAll('[data-gbb]').forEach(function (e) {
      e.style.fontSize = e.dataset.gbo; delete e.dataset.gbb; delete e.dataset.gbo;
    });
    d.querySelectorAll('[data-gbc]').forEach(function (e) {
      var o = e.dataset.gbc.split('|');
      e.style.setProperty('background-color', o[0], o[1]); delete e.dataset.gbc;
    });
  }
  if (d.getElementById(S)) { off(); return; }


  // Backgrounds the stylesheet could not override (inline !important etc.)
  // become green; icons drawn with a CSS mask get the text colour instead.
  function paint(e) {
    if (e.dataset.gbc != null || e.closest('#' + B)) return;
    var c = getComputedStyle(e), m = c.webkitMaskImage || c.maskImage, want;
    if (m && m !== 'none') want = W;
    else if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'rgb(31, 61, 46)') want = G;
    if (!want) return;
    e.dataset.gbc = e.style.getPropertyValue('background-color') + '|' + e.style.getPropertyPriority('background-color');
    e.style.setProperty('background-color', want, 'important');
  }
  function sz(e, f) { e.style.setProperty('font-size', (f * k) + 'px', 'important'); }
  function apply() {
    d.querySelectorAll('[data-gbb]').forEach(function (e) { sz(e, e.dataset.gbb); });
    save();
  }
  // New content (infinite scroll). Font sizes are measured with the parent
  // put back to its original size so relative sizes are not enlarged twice.
  function grow(roots) {
    var items = [], parents = [], els = [];
    roots.forEach(function (r) {
      if (!r.isConnected || r.closest('#' + B)) return;
      var p = r.parentElement;
      if (p && p.dataset.gbb && parents.indexOf(p) < 0) parents.push(p);
      items.push(r);
    });
    if (!items.length) return;
    parents.forEach(function (p) { p.style.setProperty('font-size', p.dataset.gbb + 'px', 'important'); });
    items.forEach(function (r) {
      [r].concat([].slice.call(r.querySelectorAll('*'))).forEach(function (e) {
        paint(e);
        if (e.dataset.gbb) return;
        var f = parseFloat(getComputedStyle(e).fontSize);
        if (f) { e.dataset.gbo = e.style.fontSize; els.push([e, f]); }
      });
    });
    parents.forEach(function (p) { sz(p, p.dataset.gbb); });
    els.forEach(function (x) { x[0].dataset.gbb = x[1]; sz(x[0], x[1]); });
  }

  var st = d.createElement('style'); st.id = S;
  st.textContent =
    'html,body,body *:not(#gbf-bar):not(#gbf-bar *){background-color:' + G + '!important;color:' + W + '!important;border-color:rgba(255,255,255,.15)!important;box-shadow:none!important}' +
    'body *:not(#gbf-bar):not(#gbf-bar *),body *::before,body *::after{text-shadow:none!important}' +
    'p,li,blockquote,dd,td{line-height:1.45!important;letter-spacing:.03em!important}' +
    'a,a *{color:#c3d99a!important}' +
    '#gbf-bar{position:fixed;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px}' +
    '#gbf-bar button{' + bs + '}';
  d.head.appendChild(st);

  // Drag the button row by its ⠿ handle (it can cover a site's own buttons);
  // the position is remembered per site. Top stays below 62px so the ↑ arrow
  // above the row stays on screen.
  function drag(b, hd) {
    function put(x, y) {
      var r = b.getBoundingClientRect();
      b.style.left = Math.max(0, Math.min(innerWidth - r.width, x)) + 'px';
      b.style.top = Math.max(62, Math.min(innerHeight - r.height, y)) + 'px';
      b.style.right = b.style.bottom = 'auto';
    }
    try { var p = JSON.parse(localStorage.getItem('gbf-pos')); if (p) put(p[0], p[1]); } catch (x) {}
    hd.onpointerdown = function (e) {
      e.preventDefault();
      var r = b.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      hd.setPointerCapture(e.pointerId);
      hd.onpointermove = function (e) { put(e.clientX - dx, e.clientY - dy); };
      hd.onpointerup = function () {
        hd.onpointermove = null;
        try { localStorage.setItem('gbf-pos', JSON.stringify([parseFloat(b.style.left), parseFloat(b.style.top)])); } catch (x) {}
      };
    };
  }
  var bar = d.createElement('div'); bar.id = B;
  [['⠿'], ['A−', function () { k = Math.max(1, k - 0.15); apply(); }],
   ['A＋', function () { k = Math.min(2.5, k + 0.15); apply(); }],
   ['✕', off]].forEach(function (b) {
    var x = d.createElement('button'); x.textContent = b[0]; x.onclick = b[1]; bar.appendChild(x);
  });
  var hd = bar.firstChild; hd.style.touchAction = 'none';
  // Back-to-top arrow above the buttons; shows once scrolled down a screen.
  var up = d.createElement('button');
  up.textContent = '↑';
  up.style.cssText = 'position:absolute;right:0;bottom:62px;width:46px;height:46px;padding:0;border-radius:50%;text-align:center;line-height:44px;font-size:22px;opacity:0;pointer-events:none;transition:opacity .2s';
  up.onclick = function () { scrollTo({ top: 0, behavior: 'smooth' }); };
  bar.appendChild(up);
  window.__gbfUp = function () {
    var on = scrollY > innerHeight * 0.8;
    up.style.opacity = on ? 1 : 0; up.style.pointerEvents = on ? 'auto' : 'none';
  };
  addEventListener('scroll', window.__gbfUp, { passive: true });
  d.body.appendChild(bar);
  drag(bar, hd);

  grow([d.body]);
  window.__gbfObs = new MutationObserver(function (recs) {
    var roots = [];
    recs.forEach(function (r) {
      r.addedNodes.forEach(function (n) { if (n.nodeType === 1) roots.push(n); });
    });
    grow(roots);
  });
  window.__gbfObs.observe(d.body, { childList: true, subtree: true });
})();
