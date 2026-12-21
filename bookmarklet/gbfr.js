(function () {
  var d = document, G = '#1f3d2e', W = '#d8e0d3';
  // Reader for Facebook, Instagram, Threads: those sites position every line
  // in fixed-size boxes, so enlarging their text clips it. Instead show the
  // tapped post's text in a full-screen green reader of our own.
  var k = 1.3;
  try { k = parseFloat(localStorage.getItem('gbf-k')) || 1.3; } catch (x) {}
  function save() { try { localStorage.setItem('gbf-k', k); } catch (x) {} }
  var bs = 'all:initial;font:600 17px sans-serif;background:#10231a;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:12px;padding:10px 15px;box-shadow:0 2px 8px rgba(0,0,0,.4)';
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
    body.style.cssText = 'all:initial;display:block;padding:20px 18px 96px;white-space:pre-wrap;word-break:break-word;color:' + W + ';font-family:sans-serif;font-weight:600;line-height:1.75;letter-spacing:.04em';
    o.appendChild(body);
    d.body.appendChild(o);
    o.appendChild(bar([
      ['A−', function () { k = Math.max(1, k - 0.15); fit(); }],
      ['A＋', function () { k = Math.min(2.5, k + 0.15); fit(); }],
      ['✕', quit]
    ], 'right:12px;bottom:12px'));
    // Back-to-top arrow above the buttons; shows once scrolled down a screen.
    var up = d.createElement('button');
    up.textContent = '↑';
    up.style.cssText = bs + ';position:fixed;right:12px;bottom:76px;width:46px;height:46px;padding:0;border-radius:50%;text-align:center;line-height:44px;font-size:22px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:2147483647';
    up.onclick = function () { o.scrollTo({ top: 0, behavior: 'smooth' }); };
    o.appendChild(up);
    o.addEventListener('scroll', function () {
      var on = o.scrollTop > innerHeight * 0.8;
      up.style.opacity = on ? 1 : 0; up.style.pointerEvents = on ? 'auto' : 'none';
    });
    window.__gbfOv = h.style.overflow; h.style.overflow = 'hidden';
    fit();
  }
  var ui = bar([
    ['點一下想看的貼文，黃框框住整篇後按「顯示」'],
    ['大一點', grow], ['小一點', shrink], ['顯示', show], ['取消', quit]
  ], 'left:0;right:0;bottom:0;padding:10px 12px 14px;background:#10231a;box-shadow:0 -2px 10px rgba(0,0,0,.5)');
  window.addEventListener('click', pick, true);
  window.__gbfQuit = quit;
})();
