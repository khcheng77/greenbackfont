(function () {
  var d = document, S = 'gbf-style', B = 'gbf-bar', G = '#2e5a43', W = '#f3f6ef';
  // Sites that lay text out in fixed-size boxes (Facebook etc.) clip text
  // whose font is enlarged. There, zoom instead: narrow the layout viewport
  // so the site lays itself out for a smaller screen, and the browser scales
  // the result up to fill the real one.
  var noScale = /(^|\.)(facebook|instagram|threads)\.(com|net)$/.test(location.hostname);

  function off() {
    var v = window.__gbfVP;
    if (v) { if (v.old == null) v.m.remove(); else v.m.setAttribute('content', v.old); window.__gbfVP = null; }
    if (window.__gbfObs) { window.__gbfObs.disconnect(); window.__gbfObs = null; }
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

  var k = 1.3;
  try { k = parseFloat(localStorage.getItem('gbf-k')) || 1.3; } catch (x) {}

  // Backgrounds the stylesheet could not override (inline !important etc.)
  // become green; icons drawn with a CSS mask get the text colour instead.
  function paint(e) {
    if (e.dataset.gbc != null || e.closest('#' + B)) return;
    var c = getComputedStyle(e), m = c.webkitMaskImage || c.maskImage, want;
    if (m && m !== 'none') want = W;
    else if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'rgb(46, 90, 67)') want = G;
    if (!want) return;
    e.dataset.gbc = e.style.getPropertyValue('background-color') + '|' + e.style.getPropertyPriority('background-color');
    e.style.setProperty('background-color', want, 'important');
  }
  function sz(e, f) { e.style.setProperty('font-size', (f * k) + 'px', 'important'); }
  function zoom() {
    var v = window.__gbfVP;
    if (!v) {
      var m = d.querySelector('meta[name=viewport]'), old = m ? m.getAttribute('content') : null;
      if (!m) { m = d.createElement('meta'); m.name = 'viewport'; d.head.appendChild(m); }
      v = window.__gbfVP = { m: m, old: old, w: d.documentElement.clientWidth };
    }
    v.m.setAttribute('content', 'width=' + Math.round(v.w / k) + ', initial-scale=' + k.toFixed(2));
  }
  function apply() {
    if (noScale) zoom();
    d.querySelectorAll('[data-gbb]').forEach(function (e) { sz(e, e.dataset.gbb); });
    try { localStorage.setItem('gbf-k', k); } catch (x) {}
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
        if (noScale || e.dataset.gbb) return;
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

  grow([d.body]);
  if (noScale) apply();
  window.__gbfObs = new MutationObserver(function (recs) {
    var roots = [];
    recs.forEach(function (r) {
      r.addedNodes.forEach(function (n) { if (n.nodeType === 1) roots.push(n); });
    });
    grow(roots);
  });
  window.__gbfObs.observe(d.body, { childList: true, subtree: true });
})();
