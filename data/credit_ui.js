/* GRPO vs RA-GRPO credit on one real sampled program (data/credit.js, computed with the released code).
   Both advantages stand side by side for every line. Hovering the image or a line links an element to its code. */
(function creditInit() {
  'use strict';
  const E = (window.CREDIT || [])[0]; if (!E || !$('#credit')) return;
  const CV = '?v=1128d', S = E.samples[E.start || 0], VIEW = 58;   // the code opens (and returns) around line VIEW, where red and green lines mix
  let ids = null, box = {}, cred = {}, feat = [], sel = null;
  const col = v => `rgba(${v >= 0 ? '61,138,74' : '192,69,63'},${(0.10 + 0.50 * Math.min(1, Math.abs(v) / 1.5)).toFixed(3)})`;
  const cv = $('#crcv'), [c0, c1] = cv.querySelectorAll('canvas'), code = $('#crcode'), main = $('#crmain');
  function load(src) {
    return new Promise(res => { const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, im.width, im.height).data, a = new Int32Array(im.width * im.height), bb = {};
      for (let p = 0; p < a.length; p++) {
        const k = a[p] = d[4 * p] + 256 * d[4 * p + 1] - 2; if (k < 0) continue;
        const px = p % im.width, py = (p - px) / im.width, b = bb[k] || (bb[k] = [px, py, px, py]);
        if (px < b[0]) b[0] = px; if (py < b[1]) b[1] = py; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py;
      }
      res({a, w: im.width, h: im.height, bb});
    }; im.src = src + CV; });
  }
  const lineOf = k => { const j = S.lines.findIndex(L => L.el.length === 1 && L.el[0] === k); return j >= 0 ? j : S.lines.findIndex(L => L.el.includes(k)); };
  function size() {
    main.classList.toggle('tall', E.h / E.w > 0.6);
    const W = Math.min(cv.parentElement.clientWidth, 520), sc = W / E.w;
    for (const c of [c0, c1]) { c.width = E.w; c.height = E.h; c.style.width = W + 'px'; c.style.height = E.h * sc + 'px'; }
    cv.style.width = W + 'px'; cv.style.height = E.h * sc + 'px'; $('#crref').style.width = W + 'px'; $('#crref').parentElement.style.width = W + 'px';
    const im = new Image(); im.onload = () => c0.getContext('2d').drawImage(im, 0, 0, E.w, E.h); im.src = S.img + CV;
  }
  function rect(x, b, pad) { x.beginPath(); x.roundRect(b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad, 4); x.stroke(); }
  function draw() {
    const x = c1.getContext('2d'), u = E.w / (parseFloat(c1.style.width) || E.w);
    x.clearRect(0, 0, E.w, E.h); if (!ids) return;
    if (sel != null) {
      const d = x.createImageData(E.w, E.h), ks = new Set(sel);
      for (let p = 0; p < ids.a.length; p++) if (!ks.has(ids.a[p])) { const o = 4 * p; d.data[o] = d.data[o + 1] = d.data[o + 2] = 255; d.data[o + 3] = 175; }
      x.putImageData(d, 0, 0);
    }
    for (const k in box) {
      const on = sel != null && sel.includes(+k);
      if (!on && !(cred[k] < 0 && sel == null)) continue;
      x.lineWidth = (on ? 2.4 : 1.6) * u; x.setLineDash(on ? [] : [5 * u, 3.5 * u]); x.strokeStyle = cred[k] < 0 ? '#c0453f' : '#3d8a4a';
      rect(x, box[k], 4 * u);
    }
  }
  function list() {
    code.innerHTML = S.lines.map((L, i) => `<div class="ln${L.a == null ? '' : (L.a < 0 ? ' neg' : ' pos')}" data-i="${i}"><span class="no">${i + 1}</span><span class="src">${hiMarkup(L.t) || ' '}</span>` +
      (L.a == null ? '<span></span><span></span>' : `<span class="v" style="background:${col(S.A)}">${sgn(S.A)}</span><span class="v" style="background:${col(L.a)}">${sgn(L.a)}</span>`) + '</div>').join('');
    code.querySelectorAll('.ln').forEach(el => { el.onmouseenter = () => pick(S.lines[+el.dataset.i].el, +el.dataset.i, false); });
  }
  function jump(el) {   // same rule as the other demos: bring the line into the upper third when it is out of view
    const r = el.getBoundingClientRect(), B = code.getBoundingClientRect();
    if (r.top < B.top + 20 || r.bottom > B.bottom - 20) code.scrollTop += r.top - B.top - code.clientHeight * .35;
  }
  function pick(ks, li, scroll) {
    sel = ks && ks.length ? ks : null;
    code.querySelectorAll('.ln.on').forEach(el => el.classList.remove('on'));
    const el = li != null && code.querySelector(`.ln[data-i="${li}"]`);
    if (el) { el.classList.add('on'); if (scroll) jump(el); }
    draw();
  }
  c1.onpointermove = ev => {
    if (!ids) return;
    const r = c1.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * ids.w), y = Math.floor((ev.clientY - r.top) / r.height * ids.h); let k = ids.a[y * ids.w + x];
    if (k == null || k < 0 || !(k in cred)) {   // off the ink: the smallest element whose box (plus a margin) holds the pointer
      let best = null, ba = 1e12;
      for (const j in box) { const b = box[j], m = 7; if (x >= b[0] - m && x <= b[2] + m && y >= b[1] - m && y <= b[3] + m) { const a = (b[2] - b[0] + 1) * (b[3] - b[1] + 1); if (a < ba) { ba = a; best = +j; } } }
      k = best;
    }
    if (k == null) { if (sel) pick(null, null); return; }
    if (!sel || sel[0] !== k) pick([k], lineOf(k), true);
  };
  c1.addEventListener('pointerleave', () => pick(null, null));
  code.addEventListener('mouseleave', () => pick(null, null));
  function home() { const el = code.querySelector(`.ln[data-i="${VIEW - 1}"]`); if (el) code.scrollTop = Math.max(0, el.offsetTop - code.clientHeight * .12); }
  main.addEventListener('pointerleave', () => { pick(null, null); home(); });
  addEventListener('resize', () => { size(); draw(); });
  $('#crref').src = E.ref + CV; size(); list();
  load(S.ids).then(I => {
    ids = I; box = I.bb;
    for (const k in box) { const j = lineOf(+k); if (j >= 0 && S.lines[j].a != null) cred[k] = S.lines[j].a; else delete box[k]; }
    feat = S.lines.map((L, i) => i).filter(i => S.lines[i].a != null && S.lines[i].a < 0).sort((a, b) => S.lines[a].a - S.lines[b].a).slice(0, 5).sort((a, b) => b - a);
    home();
    draw();
  });
})();
