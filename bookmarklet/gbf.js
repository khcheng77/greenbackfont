(function () {
  var d = document, S = 'gbf-style', B = 'gbf-bar';
  function off() {
    if (window.__gbfObs) { window.__gbfObs.disconnect(); window.__gbfObs = null; }
    var s = d.getElementById(S); if (s) s.remove();
    var b = d.getElementById(B); if (b) b.remove();
    d.querySelectorAll('[data-gbb]').forEach(function (e) {
      e.style.fontSize = e.dataset.gbo; delete e.dataset.gbb; delete e.dataset.gbo;
    });
  }
  if (d.getElementById(S)) { off(); return; }
  var k = 1.3;
  try { k = parseFloat(localStorage.getItem('gbf-k')) || 1.3; } catch (x) {}
  d.querySelectorAll('body *').forEach(function (e) {
    var f = parseFloat(getComputedStyle(e).fontSize);
    if (f) { e.dataset.gbb = f; e.dataset.gbo = e.style.fontSize; }
  });
  // Scale elements that appear later (infinite scroll, e.g. Facebook).
  // Measure them with the parent's font-size temporarily put back to its
  // original value, so sizes relative to the parent are not enlarged twice.
  function grow(roots) {
    var items = [], parents = [];
    roots.forEach(function (r) {
      if (!r.isConnected || r.dataset.gbb || r.closest('#' + B)) return;
      var p = r.parentElement;
      if (p && p.dataset.gbb && parents.indexOf(p) < 0) parents.push(p);
      items.push(r);
    });
    if (!items.length) return;
    parents.forEach(function (p) { p.style.setProperty('font-size', p.dataset.gbb + 'px', 'important'); });
    var els = [];
    items.forEach(function (r) {
      [r].concat([].slice.call(r.querySelectorAll('*'))).forEach(function (e) {
        if (e.dataset.gbb) return;
        var f = parseFloat(getComputedStyle(e).fontSize);
        if (f) { e.dataset.gbo = e.style.fontSize; els.push([e, f]); }
      });
    });
    parents.forEach(function (p) { p.style.setProperty('font-size', (p.dataset.gbb * k) + 'px', 'important'); });
    els.forEach(function (x) {
      x[0].dataset.gbb = x[1];
      x[0].style.setProperty('font-size', (x[1] * k) + 'px', 'important');
    });
  }
  function apply() {
    d.querySelectorAll('[data-gbb]').forEach(function (e) {
      e.style.setProperty('font-size', (e.dataset.gbb * k) + 'px', 'important');
    });
    try { localStorage.setItem('gbf-k', k); } catch (x) {}
  }
  var st = d.createElement('style'); st.id = S;
  st.textContent =
    'html,body,body *:not(#gbf-bar):not(#gbf-bar *){background-color:#2e5a43!important;color:#f3f6ef!important;border-color:rgba(255,255,255,.15)!important;box-shadow:none!important}' +
    'body *:not(#gbf-bar):not(#gbf-bar *){text-shadow:1px 1px 0 #1d3d2c,2px 2px 0 #1a3727,3px 3px 4px rgba(0,0,0,.35)!important}' +
    'p,li,blockquote,dd,td{line-height:1.85!important;letter-spacing:.03em!important}' +
    'a,a *{color:#dcf1a8!important}' +
    '#gbf-bar{position:fixed;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px}' +
    '#gbf-bar button{all:initial;font:600 17px sans-serif;background:#1a3727;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:12px;padding:10px 15px;box-shadow:0 2px 8px rgba(0,0,0,.4)}';
  d.head.appendChild(st);
  var bar = d.createElement('div'); bar.id = B;
  [['A−', function () { k = Math.max(1, k - 0.15); apply(); }],
   ['A＋', function () { k = Math.min(2.5, k + 0.15); apply(); }],
   ['✕', off]].forEach(function (b) {
    var x = d.createElement('button'); x.textContent = b[0]; x.onclick = b[1]; bar.appendChild(x);
  });
  d.body.appendChild(bar);
  apply();
  window.__gbfObs = new MutationObserver(function (recs) {
    var roots = [];
    recs.forEach(function (r) {
      r.addedNodes.forEach(function (n) { if (n.nodeType === 1) roots.push(n); });
    });
    grow(roots);
  });
  window.__gbfObs.observe(d.body, { childList: true, subtree: true });
})();
