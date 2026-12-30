// De barberstoel in 3D, helemaal in code (geen model, geen foto). Eén lamp erboven die bij het openen aanflikkert.
// Scrollen draait de stoel en brengt de camera dichterbij. NOIRstoel.p zet de stand (0 tot 1).
(function () {
  const cv = document.getElementById('stoel'); if (!cv || !window.THREE) return;
  const T = THREE, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { document.documentElement.classList.add('geen-3d'); return; }
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  if ('outputColorSpace' in R) R.outputColorSpace = T.SRGBColorSpace;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 50);

  // omgeving voor de glans op het chroom: een paar lichte vlakken in het donker
  try {
    const es = new T.Scene(); es.background = new T.Color(0x020202);
    const vlak = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    vlak(6, 3, 0, 7, 0, 3.2); vlak(2, 6, -7, 2, 2, 1.1); vlak(1.2, 5, 7, 1, -3, 1.6); vlak(5, 1, 0, 1, 8, 0.5);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(es, 0.04).texture;
  } catch (e) {}

  const leer = new T.MeshStandardMaterial({ color: 0x121212, roughness: 0.46, metalness: 0.05, envMapIntensity: 0.75 });
  const chroom = new T.MeshStandardMaterial({ color: 0xe6e6e6, roughness: 0.16, metalness: 1, envMapIntensity: 1.4 });
  const mat = new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6, metalness: 0.6 });
  const stoel = new T.Group(); scene.add(stoel);
  const voegtoe = (geo, m, x, y, z, rx, rz) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; if (rz) o.rotation.z = rz; o.castShadow = o.receiveShadow = true; stoel.add(o); return o; };
  // kussen: afgerond blok (w breed, h hoog, d diep)
  function kussen(w, h, d, r) {
    const s = new T.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const b = Math.min(0.03, h * 0.3), g = new T.ExtrudeGeometry(s, { depth: h - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 8 });
    g.translate(0, 0, -(h - b * 2) / 2); g.rotateX(Math.PI / 2); return g;
  }
  const cil = (r1, r2, h, n) => new T.CylinderGeometry(r1, r2, h, n || 48);
  // voet en zuil
  voegtoe(cil(0.44, 0.46, 0.035), chroom, 0, 0.018, 0);
  voegtoe(cil(0.1, 0.36, 0.12), chroom, 0, 0.095, 0);
  voegtoe(cil(0.075, 0.075, 0.3), chroom, 0, 0.3, 0);
  voegtoe(cil(0.11, 0.11, 0.05), mat, 0, 0.44, 0);
  // zitting
  voegtoe(new T.BoxGeometry(0.62, 0.05, 0.58), mat, 0, 0.49, 0.02);
  voegtoe(kussen(0.6, 0.13, 0.58, 0.08), leer, 0, 0.58, 0.03);
  // rug (iets achterover) en hoofdsteun
  const rug = new T.Group(); rug.position.set(0, 0.62, -0.25); rug.rotation.x = -0.2; stoel.add(rug);
  const inRug = (geo, m, x, y, z, rx) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; o.castShadow = o.receiveShadow = true; rug.add(o); return o; };
  inRug(kussen(0.58, 0.12, 0.72, 0.09), leer, 0, 0.38, 0, Math.PI / 2);
  inRug(new T.BoxGeometry(0.6, 0.74, 0.03), mat, 0, 0.38, -0.07);
  for (const x of [-0.07, 0.07]) inRug(cil(0.012, 0.012, 0.2, 12), chroom, x, 0.82, -0.02);
  inRug(kussen(0.3, 0.1, 0.17, 0.05), leer, 0, 0.95, 0.0, Math.PI / 2);
  for (let i = 0; i < 4; i++) inRug(new T.BoxGeometry(0.5, 0.006, 0.004), mat, 0, 0.14 + i * 0.16, 0.062); // stiknaden
  // gravure: de naam van de zaak in de rugleuning (voor in het leer, achter in de plaat)
  function gravure(tekst, w, h, px) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const regels = tekst.split('|'); regels.forEach((r, i) => { const groot = i === 0; x.font = '700 ' + (groot ? px : px * 0.2) + 'px "Helvetica Neue",Helvetica,Arial,sans-serif';
      if (!groot) { try { x.letterSpacing = (px * 0.11) + 'px'; } catch (e) {} } x.fillText(r, c.width / 2, c.height * (regels.length > 1 ? (groot ? 0.42 : 0.8) : 0.5)); });
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  const graveer = (tekst, w, h, px, kleur, ruw, met) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ color: kleur, roughness: ruw, metalness: met, envMapIntensity: 1.1,
    alphaMap: gravure(tekst, w, h, px), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  const gVoor = graveer('N\u00baIR', 0.4, 0.16, 300, 0x3a3a3a, 0.3, 0.2); gVoor.position.set(0, 0.52, 0.0625); rug.add(gVoor);
  const gAchter = graveer('N\u00baIR|BARBERSHOP', 0.5, 0.3, 330, 0xd8d8d8, 0.22, 1); gAchter.position.set(0, 0.42, -0.0865); gAchter.rotation.y = Math.PI; rug.add(gAchter);
  // tondeuse op de zitting
  const tond = new T.Group(); tond.position.set(0.1, 0.668, 0.1); tond.rotation.y = 0.7; tond.scale.setScalar(1.55); tond.position.y = 0.68; stoel.add(tond);
  const inT = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; tond.add(o); return o; };
  inT(kussen(0.05, 0.042, 0.17, 0.02), mat, 0, 0, 0);
  inT(new T.BoxGeometry(0.052, 0.006, 0.05), chroom, 0, 0.012, -0.02);
  inT(new T.BoxGeometry(0.046, 0.03, 0.03), chroom, 0, -0.002, 0.098);
  inT(new T.BoxGeometry(0.05, 0.008, 0.02), chroom, 0, -0.014, 0.118);
  for (let i = 0; i < 9; i++) inT(new T.BoxGeometry(0.0028, 0.007, 0.012), chroom, -0.02 + i * 0.005, -0.014, 0.132);
  inT(new T.BoxGeometry(0.012, 0.004, 0.03), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6 }), 0, 0.022, 0.03);
  // armleuningen
  for (const s of [-1, 1]) {
    voegtoe(kussen(0.085, 0.055, 0.46, 0.035), leer, s * 0.36, 0.86, 0.02);
    voegtoe(new T.BoxGeometry(0.06, 0.02, 0.44), chroom, s * 0.36, 0.825, 0.02);
    voegtoe(cil(0.016, 0.016, 0.3, 14), chroom, s * 0.36, 0.67, 0.2);
    voegtoe(cil(0.016, 0.016, 0.3, 14), chroom, s * 0.36, 0.67, -0.14);
    voegtoe(new T.BoxGeometry(0.03, 0.05, 0.5), chroom, s * 0.33, 0.5, 0.02);
  }
  // voetensteun
  for (const s of [-1, 1]) voegtoe(cil(0.016, 0.016, 0.5, 14), chroom, s * 0.17, 0.36, 0.5, -0.95);
  voegtoe(new T.BoxGeometry(0.44, 0.025, 0.16), chroom, 0, 0.2, 0.72, 0.25);
  for (let i = 0; i < 5; i++) voegtoe(new T.BoxGeometry(0.4, 0.012, 0.012), mat, 0, 0.214 + (i - 2) * 0.0075, 0.72 + (i - 2) * 0.03, 0.25);
  // pomphendel
  voegtoe(cil(0.012, 0.012, 0.34, 12), chroom, 0.2, 0.36, -0.1, 0, -1.05);
  voegtoe(new T.SphereGeometry(0.03, 20, 14), mat, 0.35, 0.445, -0.1);

  // vloer en lamp
  const vloer = new T.Mesh(new T.CircleGeometry(9, 64), new T.MeshStandardMaterial({ color: 0x080808, roughness: 0.82, metalness: 0.05, envMapIntensity: 0 }));
  vloer.rotation.x = -Math.PI / 2; vloer.receiveShadow = true; scene.add(vloer);
  const lamp = new T.SpotLight(0xffffff, 0, 14, 0.36, 0.55, 1.2); lamp.position.set(0.3, 5, 0.9); lamp.target.position.set(0, 0.5, 0);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0004; lamp.shadow.normalBias = 0.02; lamp.shadow.radius = 5; scene.add(lamp, lamp.target);
  const rand = new T.SpotLight(0xffffff, 0, 12, 0.22, 0.8, 1); rand.position.set(-3.2, 2.6, -3.6); rand.target.position.set(0, 0.95, 0); scene.add(rand, rand.target);
  
  const LAMP = (+T.REVISION >= 155) ? 520 : 8; // nieuwere versies rekenen licht in candela

  const S = { p: 0, doel: 0, muis: 0 };
  function maat() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const t0 = performance.now(); let zicht = true, vorige = t0;
  function teken(nu) {
    const t = (nu - t0) / 1000, dt = Math.min(0.05, (nu - vorige) / 1000); vorige = nu;
    S.p += (S.doel - S.p) * Math.min(1, dt * 5);
    const p = S.p, smal = cam.aspect < 0.9;
    // lamp flikkert aan: uit, tik, tik, aan
    const aan = reduce ? 1 : t < 0.5 ? 0 : t < 0.58 ? 0.7 : t < 0.8 ? 0.05 : t < 0.86 ? 0.9 : t < 1.05 ? 0.2 : Math.min(1, 0.6 + (t - 1.05) * 1.2);
    lamp.intensity = LAMP * aan * (1 - 0.03 * Math.sin(t * 9) * Math.sin(t * 2.3));
    rand.intensity = LAMP * 0.22 * aan;
    stoel.rotation.y = -0.62 + p * 5.9 + (reduce ? 0 : Math.sin(t * 0.35) * 0.09) + S.muis * 0.25;
    const d = (smal ? 6.3 : 4.3) - p * 1.25, hoek = 0.25 + p * 0.5;
    cam.position.set(Math.sin(hoek) * d * 0.25, 1.25 + p * 0.55, d);
    cam.lookAt(smal ? 0 : -0.55 + p * 1.25, smal ? 0.28 + p * 0.3 : 0.72 + p * 0.1, 0);
    R.render(scene, cam);
  }
  const lus = (nu) => { if (zicht && !document.hidden) teken(nu); requestAnimationFrame(lus); };
  new ResizeObserver(maat).observe(cv); maat();
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { zicht = e[0].isIntersecting; }).observe(cv);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') S.muis = e.clientX / innerWidth - 0.5; }, { passive: true });
  // filmstand: de opname tekent elk beeld zelf met stap(seconden), de eigen lus staat dan uit
  if (!window.ZAAK_KLOK) requestAnimationFrame(lus);
  window.NOIRstoel = { zet: (p) => { S.doel = p; }, direct: (p) => { S.doel = S.p = p; }, stap: (t) => { S.p = S.doel; teken(t0 + t * 1000); } };
})();
