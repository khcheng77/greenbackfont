(function () {
  var d = document, S = 'gbf-style', B = 'gbf-bar', G = '#2e5a43', W = '#f3f6ef';
  // Facebook etc. position every line in fixed-size boxes and do not lay out
  // again, so enlarged text gets clipped. There, show the page's text in a
  // full-screen green reader of our own instead of restyling the page.
  var reader = /(^|\.)(facebook|instagram|threads)\.(com|net)$/.test(location.hostname);
  var k = 1.3;
  try { k = parseFloat(localStorage.getItem('gbf-k')) || 1.3; } catch (x) {}
  function save() { try { localStorage.setItem('gbf-k', k); } catch (x) {} }
  var bs = 'all:initial;font:600 17px sans-serif;background:#1a3727;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:12px;padding:10px 15px;box-shadow:0 2px 8px rgba(0,0,0,.4)';
  if (reader) {
    // Facebook blocks text selection, so the reader starts in "pick" mode:
    // tap the post (yellow outline), widen or narrow the outline, then show
    // only that part's text in the reader.
    if (window.__gbfQuit) { window.__gbfQuit(); return; }
    var h = d.documentElement, cur = null, hist = [], o = null;
    var junk = /^(讚|說讚|回覆|留言|留言……|留言\.\.\.|撰寫留言.*|分享|傳送|加朋友|追蹤|來去逛逛|查看更多|顯示更多|查看翻譯|已編輯|作者|頭號粉絲|最相關|所有留言|贊助|[·•…]+|[\d,.\s]*[萬千KkMm]?)$/;
    var when = /^(\d+\s*(秒|分鐘|分|小時|天|週|個月|年)(前)?|剛剛|昨天.*)$/;
    function clean(t) {
      return t.split('\n').map(function (l) {
        return l.replace(/[\uE000-\uF8FF\uFFFD]|[\uDB80-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/\s*[·•]\s*(加朋友|追蹤)\s*$/, '').replace(/\s+$/, '');
      }).filter(function (l) {
        var x = l.trim();
        return !x || !(junk.test(x) || when.test(x));
      }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    function bar(items, css) {
      var b = d.createElement('div');
      b.style.cssText = 'all:initial;position:fixed;z-index:2147483647;display:flex;flex-wrap:wrap;gap:8px;align-items:center;' + css;
      items.forEach(function (it) {
        var x = d.createElement(it[1] ? 'button' : 'span');
        x.textContent = it[0];
        x.style.cssText = it[1] ? bs : 'all:initial;color:#fff;font:600 16px sans-serif;flex-basis:100%';
        if (it[1]) x.onclick = function (ev) { ev.stopPropagation(); it[1](); };
        b.appendChild(x);
      });
      d.body.appendChild(b);
      return b;
    }
    function mark(e) {
      if (cur) cur.style.outline = cur.dataset.gbol || '';
      cur = e;
      if (e) {
        e.dataset.gbol = e.style.outline;
        e.style.setProperty('outline', '4px solid #ffd54a', 'important');
      }
    }
    function txtOf(e) { return (e.innerText || '').trim(); }
    function pick(ev) {
      if (ui.contains(ev.target)) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      var e = ev.target;
      while (e.parentElement && e.parentElement !== d.body && txtOf(e).length < 40) e = e.parentElement;
      hist = []; mark(e);
    }
    function grow() {
      if (!cur) return;
      var e = cur, t = txtOf(e);
      while (e.parentElement && e.parentElement !== d.body && txtOf(e.parentElement) === t) e = e.parentElement;
      if (e.parentElement && e.parentElement !== d.body) { hist.push(cur); mark(e.parentElement); }
    }
    function shrink() { if (hist.length) mark(hist.pop()); }
    function endPick() {
      window.removeEventListener('click', pick, true);
      if (ui) { ui.remove(); ui = null; }
      mark(null);
    }
    function quit() {
      endPick();
      if (o) { o.remove(); o = null; }
      h.style.overflow = window.__gbfOv || '';
      window.__gbfQuit = null;
    }
    function show() {
      var t = clean(cur ? cur.innerText : d.body.innerText);
      endPick();
      o = d.createElement('div');
      var body = d.createElement('div');
      body.textContent = t || '（沒有抓到文字）';
      function fit() { body.style.fontSize = Math.round(18 * k) + 'px'; save(); }
      o.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483646;overflow-y:auto;background:' + G + ';display:block';
      body.style.cssText = 'all:initial;display:block;padding:20px 18px 96px;white-space:pre-wrap;word-break:break-word;color:' + W + ';font-family:sans-serif;font-weight:600;line-height:1.75;letter-spacing:.04em;text-shadow:1px 1px 0 #1d3d2c,2px 2px 0 #1a3727,3px 3px 4px rgba(0,0,0,.35)';
      o.appendChild(body);
      d.body.appendChild(o);
      o.appendChild(bar([
        ['A−', function () { k = Math.max(1, k - 0.15); fit(); }],
        ['A＋', function () { k = Math.min(2.5, k + 0.15); fit(); }],
        ['✕', quit]
      ], 'right:12px;bottom:12px'));
      window.__gbfOv = h.style.overflow; h.style.overflow = 'hidden';
      fit();
    }
    var ui = bar([
      ['點一下想看的貼文，黃框框住整篇後按「顯示」'],
      ['大一點', grow], ['小一點', shrink], ['顯示', show], ['取消', quit]
    ], 'left:0;right:0;bottom:0;padding:10px 12px 14px;background:#1a3727;box-shadow:0 -2px 10px rgba(0,0,0,.5)');
    window.addEventListener('click', pick, true);
    window.__gbfQuit = quit;
    return;
  }

  function off() {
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
    'body *:not(#gbf-bar):not(#gbf-bar *){text-shadow:1px 1px 0 #1d3d2c,2px 2px 0 #1a3727,3px 3px 4px rgba(0,0,0,.35)!important}' +
    'p,li,blockquote,dd,td{line-height:1.85!important;letter-spacing:.03em!important}' +
    'a,a *{color:#dcf1a8!important}' +
    '#gbf-bar{position:fixed;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px}' +
    '#gbf-bar button{' + bs + '}';
  d.head.appendChild(st);

  var bar = d.createElement('div'); bar.id = B;
  [['A−', function () { k = Math.max(1, k - 0.15); apply(); }],
   ['A＋', function () { k = Math.min(2.5, k + 0.15); apply(); }],
   ['✕', off]].forEach(function (b) {
    var x = d.createElement('button'); x.textContent = b[0]; x.onclick = b[1]; bar.appendChild(x);
  });
  d.body.appendChild(bar);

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
