// Een voorwerp van blokjes dat een QR-code wordt (zelfde idee als de boom op de IBE MOTION-site).
// Van opzij zie je het voorwerp. Klik je erop, dan kantelt het naar bovenaanzicht en staat er een QR-code die je
// kunt scannen: hij opent WhatsApp met de zaak. De matrix staat in js/zaak.js (ZAAK.qr) en is gemaakt met
// Documents/IBE MOTION/Dienstensites/tools/qrgen.py voor https://wa.me/<nummer>?text=<vooringevulde tekst> (versie 5L, 37x37). Ander nummer of andere tekst: matrix opnieuw maken.
(function () {
  const Z = window.ZAAK, QR = Z.qr.matrix, K = Z.qr.kleuren;
  const Q = 3, N = QR.length, S = N + Q * 2, L = 0.82;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const dark = (x, z) => { const i = x - Q, j = z - Q; return i >= 0 && j >= 0 && i < N && j < N && QR[j][i] === '1'; };

  function model(soort) {
    let occ = new Map(); const B = 31, key = (x, k, z) => x + ',' + k + ',' + z;
    const put = (x, k, z, col) => { if (x >= 0 && z >= 0 && x < B && z < B && k >= 0) occ.set(key(x, k, z), col); };
    const c = 15;
    const schijf = (r, k0, k1, col) => { for (let x = 0; x < B; x++) for (let z = 0; z < B; z++) if (Math.hypot(x - c, z - c) <= r) for (let k = k0; k <= k1; k++) put(x, k, z, typeof col === 'function' ? col(x, k, z) : col); };
    const doos = (x0, x1, z0, z1, k0, k1, col) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let k = k0; k <= k1; k++) put(x, k, z, col); };
    if (soort === 'paal') {
      schijf(5.2, 0, 1, K.metaal); schijf(4.2, 2, 2, K.metaal2);
      schijf(3.3, 3, 17, (x, k, z) => { const a = Math.atan2(z - c, x - c) / (Math.PI * 2) + 0.5, s = (a * 3 + k * 0.17) % 1; return s < 0.34 ? K.streep1 : s < 0.67 ? K.streep2 : K.streep3; });
      schijf(4.2, 18, 18, K.metaal2); schijf(4.8, 19, 19, K.metaal);
      for (let x = 0; x < B; x++) for (let z = 0; z < B; z++) for (let k = 20; k <= 25; k++) if (Math.hypot(x - c, z - c, (k - 22.2) * 1.0) <= 3.1) put(x, k, z, K.bol);
    } else {
      schijf(5.6, 0, 0, K.metaal); schijf(4.4, 1, 1, K.metaal2); schijf(1.6, 2, 5, K.metaal);
      doos(9, 21, 10, 21, 6, 8, K.leer);                       // zitting
      doos(9, 21, 8, 10, 9, 18, K.leer); doos(10, 20, 8, 8, 9, 18, K.leer2); // rug
      doos(12, 18, 8, 10, 19, 22, K.leer);                     // hoofdsteun
      doos(7, 8, 11, 20, 9, 11, K.metaal); doos(22, 23, 11, 20, 9, 11, K.metaal); // armleuningen
      doos(7, 8, 11, 12, 6, 8, K.metaal2); doos(22, 23, 11, 12, 6, 8, K.metaal2);
      doos(11, 12, 22, 25, 3, 5, K.metaal2); doos(18, 19, 22, 25, 3, 5, K.metaal2); // beugels
      doos(10, 20, 25, 27, 2, 3, K.metaal);                    // voetensteun
    }
    if (S !== B) { const f = S / B, o2 = new Map(); for (const kk of occ.keys()) { const k = +kk.split(',')[1]; if (k > (o2.top || 0)) o2.top = k; }
      const top = Math.ceil(((o2.top || 0) + 1) * f); for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) for (let k = 0; k < top; k++) { const col = occ.get(key(Math.floor(x / f), Math.floor(k / f), Math.floor(z / f))); if (col !== undefined) o2.set(key(x, k, z), col); }
      delete o2.top; occ = o2; } // het voorwerp is getekend op 31 blokjes en groeit mee met een grotere QR-code
    const out = [];
    for (const [kk, col] of occ) {
      const [x, k, z] = kk.split(',').map(Number);
      out.push([x, 0.3 + k * L, z, L, col, dark(x, z) ? K.donker : K.licht, { t: !occ.has(key(x, k + 1, z)), px: !occ.has(key(x + 1, k, z)), nx: !occ.has(key(x - 1, k, z)), pz: !occ.has(key(x, k, z + 1)), nz: !occ.has(key(x, k, z - 1)) }]);
    }
    for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) if (dark(x, z) && !occ.has(key(x, 0, z))) out.push([x, 0, z, 0.14, K.donker, K.donker]);
    return out;
  }

  function start(wrap) {
    const canvas = wrap.querySelector('canvas'), ctx = canvas.getContext('2d'), hint = wrap.querySelector('.qr-hint');
    const blocks = model(Z.qr.model), naam = Z.qr.model === 'paal' ? 'de paal' : 'de stoel';
    let W = 0, dpr = 1, yaw = Math.PI / 4, k = 0, from = 0, to = 0, t0 = 0, vis = false, auto = 0, last = 0;
    const film = !!window.ZAAK_FILM, K0 = window.ZAAK_KLOK || null, klok = () => (K0 ? K0.t : performance.now()); // K0: de opname zet de tijd zelf
    function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; canvas.width = canvas.height = W * dpr; }
    function setTarget(v) {
      from = k; to = v; t0 = klok() || 1;
      const tik = matchMedia('(pointer: coarse)').matches ? 'Tik' : 'Klik';
      if (hint) hint.innerHTML = v ? (tik === 'Tik' && !film ? `QR-code naar WhatsApp · <b>tik nog een keer en je zit in de chat met ${Z.kort}</b>` : `Scan en je zit in WhatsApp met ${Z.kort} · <b>${tik.toLowerCase()} voor ${naam}</b>`) : `${tik} op ${naam} · <b>er zit een QR-code in</b>`;
      wrap.classList.toggle('is-qr', !!v);
    }
    function draw(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (t0) { const g = clamp((now - t0) / 1600); k = from + (to - from) * ease(g); if (g >= 1) t0 = 0; }
      if (to === 0 && !reduce) yaw += dt * 0.35 * (1 - k);
      else { const tgt = Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2); yaw += (tgt - yaw) * Math.min(1, dt * 4); }
      const pitch = (24 + 66 * k) * Math.PI / 180;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const zoom = (W / S) * (0.56 + 0.39 * k), X0 = W / 2, Y0 = W / 2 + W * 0.2 * (1 - k);
      const P = (x, y, z) => { const ux = x - S / 2, uz = z - S / 2, rx = ux * cy - uz * sy, rz = ux * sy + uz * cy; return [X0 + rx * zoom, Y0 + (rz * sp - y * cp) * zoom, rz * cp + y * sp]; };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W);
      const faces = [];
      const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([nx, nz]) => nx * sy + nz * cy > 0.001);
      const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); return `rgb(${(((n >> 16) & 255) * f) | 0},${(((n >> 8) & 255) * f) | 0},${((n & 255) * f) | 0})`; };
      // van opzij heeft de bovenkant de kleur van het voorwerp, pas bij het kantelen komt de QR-code erin
      const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
      const meng = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${(A[0] + (B[0] - A[0]) * t) | 0},${(A[1] + (B[1] - A[1]) * t) | 0},${(A[2] + (B[2] - A[2]) * t) | 0})`; };
      function box(x, y, z, w, h, d, col, top, v) {
        const x1 = x + w, y1 = y + h, z1 = z + d, depth = P(x + w / 2, y + h / 2, z + d / 2)[2];
        if (!v || v.t) faces.push({ d: depth + h * 0.001, c: (v && top && top !== col) ? meng(col, top, clamp((k - 0.12) / 0.55)) : (top || col), p: [P(x, y1, z), P(x1, y1, z), P(x1, y1, z1), P(x, y1, z1)] });
        if (cp < 0.02) return;
        for (const [nx, nz] of sides) {
          if (v && !(nx > 0 ? v.px : nx < 0 ? v.nx : nz > 0 ? v.pz : v.nz)) continue;
          const f = nx ? 0.82 : 0.62;
          const q = nx > 0 ? [[x1, z], [x1, z1]] : nx < 0 ? [[x, z1], [x, z]] : nz > 0 ? [[x1, z1], [x, z1]] : [[x, z], [x1, z]];
          faces.push({ d: depth - 0.01, c: shade(col, f), p: [P(q[0][0], y1, q[0][1]), P(q[1][0], y1, q[1][1]), P(q[1][0], y, q[1][1]), P(q[0][0], y, q[0][1])] });
        }
      }
      box(0, -1.2, 0, S, 1.2, S, K.rand, K.licht);
      const base = faces.splice(0);
      for (const b of blocks) box(b[0], b[1], b[2], 1, b[3], 1, b[4], b[5] || b[4], b[6]);
      faces.sort((a, b) => a.d - b.d);
      for (const f of base.concat(faces)) {
        ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(f.p[0][0], f.p[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(f.p[i][0], f.p[i][1]); ctx.closePath(); ctx.fill();
        if (k < 0.98) { ctx.strokeStyle = f.c; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
    }
    const loop = (now) => { if (vis && !document.hidden) draw(now); requestAnimationFrame(loop); };
    last = klok(); resize(); draw(klok());
    new ResizeObserver(() => { resize(); draw(klok()); }).observe(canvas);
    // op een telefoon kun je je eigen scherm niet scannen: daar opent een tik op de QR-code WhatsApp zelf
    const wissel = () => { clearTimeout(auto); if (to && k > 0.9 && matchMedia('(pointer: coarse)').matches && !film) { window.open('https://wa.me/' + Z.wa + (Z.waTekst ? '?text=' + encodeURIComponent(Z.waTekst) : ''), '_blank', 'noopener'); return; } setTarget(to ? 0 : 1); };
    canvas.addEventListener('click', wissel);
    canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wissel(); } });
    setTarget(0);
    if ('IntersectionObserver' in window) {
      let first = true;
      new IntersectionObserver((en) => { vis = en[0].isIntersecting; if (vis && first && !film) { first = false; auto = setTimeout(() => setTarget(1), 3600); } }, { threshold: 0.3 }).observe(canvas);
    } else { vis = true; setTarget(1); }
    if (K0) wrap.stap = () => draw(K0.t); else requestAnimationFrame(loop);
    wrap.qrShow = (v) => { if (!v) yaw = Math.PI / 4; setTarget(v); t0 = 0; k = v; draw(klok()); };
  }
  const boot = () => document.querySelectorAll('.qr-blok').forEach(start);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
