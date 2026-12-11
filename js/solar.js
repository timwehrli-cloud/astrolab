/* =====================================================================
   Astrolab · Sonnensystem-Ansicht (Canvas)
   - Abstände massstabgetreu in AE, Planeten vergrössert gezeichnet
   - Spielzeit: 1 Erdjahr = 1 Stunde, für alle gleich (ab Spielstart 1.1.2026)
   - Zoom von Erde & Mond bis zum beobachtbaren Universum
   ===================================================================== */
(function () {
  const D = window.AL_DATA, LY = D.LY;
  const EPOCH = Date.UTC(2026, 0, 1);
  const TAU = Math.PI * 2, L10 = Math.log10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };

  /* ---------- Bahnen (Kepler) ---------- */
  function kepler(M, e) { let E = M; for (let i = 0; i < 8; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }
  function bodyPos(b, T) {
    if (!b.a) return [0, 0];
    const w = (b.w || 0) * Math.PI / 180, e = b.e || 0;
    const M0 = b.M0 != null ? b.M0 : (b.L0 - (b.w || 0));
    const M = (M0 * Math.PI / 180 + TAU * T / b.P) % TAU;
    const E = kepler(M, e);
    const x = b.a * (Math.cos(E) - e), y = b.a * Math.sqrt(1 - e * e) * Math.sin(E);
    return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
  }
  function orbitPath(b, n) {
    const pts = [], w = (b.w || 0) * Math.PI / 180, e = b.e || 0;
    for (let i = 0; i <= n; i++) { const E = i / n * TAU, x = b.a * (Math.cos(E) - e), y = b.a * Math.sqrt(1 - e * e) * Math.sin(E); pts.push([x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]); }
    return pts;
  }
  const BMAP = {}; D.BODIES.forEach(b => BMAP[b.id] = b);
  const PATHS = {}; D.BODIES.forEach(b => { if (b.a) PATHS[b.id] = orbitPath(b, b.e > 0.5 ? 400 : 180); });

  /* ---------- Feste Zufallsmengen ---------- */
  function belt(n, a0, a1, seed, incl) { const R = rng(seed), out = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * Math.pow(R(), .9); out.push({ a, ph: R() * TAU, P: Math.pow(a, 1.5), sz: R() < .08 ? 1.6 : 1, j: (R() - .5) * incl }); } return out; }
  const ASTER = belt(1400, 2.1, 3.3, 11, .12), KUIPER = belt(1100, 30, 50, 22, 3);
  const OORT = (() => { const R = rng(33), o = []; for (let i = 0; i < 2200; i++) { const r = Math.pow(10, L10(2000) + (L10(100000) - L10(2000)) * Math.pow(R(), .7)); const t = R() * TAU; o.push([r * Math.cos(t), r * Math.sin(t)]); } return o; })();
  const LOCALSTARS = (() => { const R = rng(44), o = []; for (let i = 0; i < 2600; i++) { const r = Math.pow(R(), .5) * 4000 * LY, t = R() * TAU; const c = R(); o.push([r * Math.cos(t), r * Math.sin(t), c < .12 ? "#FFB27A" : c < .3 ? "#CFE2FF" : "#FFF6E0", .5 + R() * 1.2]); } return o; })();
  const deep = id => D.DEEP.find(o => o.id === id);
  const posOf = o => [o.d * Math.cos(o.ang), o.d * Math.sin(o.ang)];
  const GC = posOf(deep("milchstrasse")), AND = posOf(deep("andromeda")), TRI = posOf(deep("triangulum")), LAN = posOf(deep("laniakea")), ATT = posOf(deep("attraktor"));
  const DWARFS = (() => { const R = rng(55), o = [], c = [(GC[0] + AND[0]) / 2, (GC[1] + AND[1]) / 2]; for (let i = 0; i < 60; i++) { const near = R() < .5 ? GC : AND, r = (R() < .6 ? 0.6e6 : 2.5e6) * LY * Math.sqrt(R()), t = R() * TAU; const base = R() < .8 ? near : c; o.push([base[0] + r * Math.cos(t), base[1] + r * Math.sin(t), 1 + R() * 1.5]); } return o; })();
  const LANI = (() => {   // Galaxiengruppen in Strömen Richtung Grosser Attraktor
    const R = rng(66), o = [], rad = 260e6 * LY;
    for (let s = 0; s < 26; s++) { // Ströme
      const t0 = R() * TAU, r0 = rad * (.55 + R() * .45); let x = LAN[0] + r0 * Math.cos(t0), y = LAN[1] + r0 * Math.sin(t0);
      for (let k = 0; k < 30; k++) { const dx = ATT[0] - x, dy = ATT[1] - y, l = Math.hypot(dx, dy) || 1; x += dx / l * rad * .035 + (R() - .5) * rad * .05; y += dy / l * rad * .035 + (R() - .5) * rad * .05; o.push([x, y, R() < .1 ? 2.2 : 1.2]); }
    }
    for (let i = 0; i < 500; i++) { const r = rad * Math.sqrt(R()), t = R() * TAU; o.push([LAN[0] + r * Math.cos(t), LAN[1] + r * Math.sin(t), .9]); }
    return o;
  })();
  const WEB = (() => {   // kosmisches Netz
    const R = rng(77), U = 46.5e9 * LY, nodes = [], pts = [];
    while (nodes.length < 420) { const x = (R() * 2 - 1) * U, y = (R() * 2 - 1) * U; if (Math.hypot(x, y) < U * .97) nodes.push([x, y]); }
    nodes.forEach((n, i) => {
      const near = nodes.map((m, j) => [j, (m[0] - n[0]) ** 2 + (m[1] - n[1]) ** 2]).sort((a, b) => a[1] - b[1]).slice(1, 4);
      near.forEach(([j]) => { if (j < i) return; const m = nodes[j]; const k = 18; for (let q = 0; q < k; q++) { const f = R(), jx = (R() - .5) * U * .025, jy = (R() - .5) * U * .025; pts.push([n[0] + (m[0] - n[0]) * f + jx, n[1] + (m[1] - n[1]) * f + jy, .8]); } });
      for (let q = 0; q < 14; q++) { const r = U * .02 * Math.sqrt(R()), t = R() * TAU; pts.push([n[0] + r * Math.cos(t), n[1] + r * Math.sin(t), 1.3]); }
    });
    return pts;
  })();

  /* ---------- Galaxien-Bilder (einmal vorgezeichnet) ---------- */
  function spiralTex(size, o) {
    const cv = document.createElement("canvas"); cv.width = cv.height = size; const x = cv.getContext("2d"), c = size / 2, R = rng(o.seed);
    const g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, o.core); g.addColorStop(.12, o.core2); g.addColorStop(.45, "rgba(80,90,160,.10)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < o.n; i++) {
      const arm = Math.floor(R() * o.arms), t = Math.pow(R(), .8) * o.turns * TAU, r = (o.r0 + t / (o.turns * TAU) * (1 - o.r0)) * c * .95;
      const spread = (R() - .5) * (.35 + t * .05) * o.spread, a = t + arm * TAU / o.arms + spread;
      const px = c + r * Math.cos(a) + (R() - .5) * 6, py = c + r * Math.sin(a) + (R() - .5) * 6;
      const pick = R(); x.fillStyle = pick < .06 ? "rgba(255,120,170,.55)" : pick < .5 ? "rgba(170,200,255,.35)" : "rgba(255,240,220,.28)";
      const s = R() < .03 ? 2.4 : 1.2; x.fillRect(px, py, s, s);
    }
    for (let i = 0; i < o.n * .25; i++) { const r = Math.pow(R(), 2) * c * .35, a = R() * TAU; x.fillStyle = "rgba(255,225,170,.25)"; x.fillRect(c + r * Math.cos(a), c + r * Math.sin(a) * (o.bar ? .45 : 1), 1.4, 1.4); }
    x.globalCompositeOperation = "source-over";
    return cv;
  }
  let TEX = null;
  const tex = () => TEX || (TEX = {
    mw: spiralTex(1600, { seed: 5, n: 70000, arms: 4, turns: .9, r0: .12, spread: 1, core: "rgba(255,236,190,.95)", core2: "rgba(255,205,140,.45)", bar: true }),
    and: spiralTex(1024, { seed: 6, n: 42000, arms: 2, turns: 1.3, r0: .1, spread: 1.3, core: "rgba(255,240,210,1)", core2: "rgba(255,215,160,.5)" }),
    tri: spiralTex(512, { seed: 7, n: 9000, arms: 2, turns: 1.1, r0: .08, spread: 1.6, core: "rgba(220,230,255,.8)", core2: "rgba(160,190,255,.3)" }),
    dw: spiralTex(256, { seed: 8, n: 2500, arms: 1, turns: .3, r0: 0, spread: 6, core: "rgba(220,230,255,.5)", core2: "rgba(170,190,255,.2)" })
  });

  /* ---------- Echte Oberflächen (Solar System Scope, CC BY 4.0, NASA-Daten) ---------- */
  const TFILE = { sonne: "2k_sun.jpg", merkur: "2k_mercury.jpg", venus: "2k_venus_atmosphere.jpg", erde: "2k_earth_daymap.jpg", mond: "2k_moon.jpg", mars: "2k_mars.jpg", jupiter: "2k_jupiter.jpg", saturn: "2k_saturn.jpg", uranus: "2k_uranus.jpg", neptun: "2k_neptune.jpg",
    /* Monde & Zwergplaneten: Karten von NASA/JPL/USGS (Voyager, Galileo, Dawn, New Horizons) */
    io: "io.jpg", europa: "europa.jpg", ganymed: "ganymed.jpg", kallisto: "kallisto.jpg", ceres: "ceres.jpg", pluto: "pluto.jpg",
    titan: "@titan" /* Titan zeigt im sichtbaren Licht nur seine orange Dunsthülle – wird hier berechnet */,
    /* weitere wichtige Monde: Oberfläche wird aus Farbe, Flecken und Kratern berechnet */
    phobos: "@p", deimos: "@p", mimas: "@p", enceladus: "@p", rhea: "@p", iapetus: "@p", miranda: "@p", titania: "@p", oberon: "@p", triton: "@p", charon: "@p" };
  /* Drehung um die eigene Achse (Tage, minus = rückwärts) und Achsneigung (Grad) */
  const SPIN = { sonne: [25.4, 7.25], merkur: [58.65, .03], venus: [-243.0, 2.6], erde: [.9973, 23.44], mond: [1e12, 6.7] /* gebundene Rotation: zeigt immer dieselbe Seite */, mars: [1.026, 25.2], jupiter: [.4135, 3.1], saturn: [.444, 26.7], uranus: [-.718, 97.8], neptun: [.671, 28.3],
    io: [1.769, 0], europa: [3.551, .1], ganymed: [7.155, .2], kallisto: [16.69, .3], titan: [15.95, 26.7], ceres: [.378, 4], pluto: [-6.387, 122.5],
    phobos: [.319, 0], deimos: [1.263, 0], mimas: [.942, 0], enceladus: [1.37, 0], rhea: [4.518, 0], iapetus: [79.32, 15], miranda: [1.413, 97], titania: [8.706, 97], oberon: [13.46, 97], triton: [-5.877, 30], charon: [6.387, 120] };
  const TEXD = {}, TEXC = {}, TW = 1024, TH = 512;
  const SPIN_SLOW = .1;
  /* Von Hand gedreht (wischen/ziehen): Drehung um die Achse (rot, in Umdrehungen) und Kippen (pitch, Bogenmass) */
  const UR = {}; const urot = id => (UR[id] ? UR[id].rot : 0), upitch = id => (UR[id] ? UR[id].pitch : 0);   // Eigendrehung 10× verlangsamt, sonst wird es in der Nahansicht hektisch
  function loadTex(id) {
    if (TEXD[id] !== undefined || !TFILE[id]) return TEXD[id] || null;
    TEXD[id] = null;
    if (TFILE[id][0] === "@") { if (id === "titan") titanTex(id); else procTex(id); return null; }
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"); c.width = TW; c.height = TH; const g = c.getContext("2d");
      g.drawImage(im, 0, 0, TW, TH);
      const big = document.createElement("canvas"); big.width = 2048; big.height = 1024; const bg = big.getContext("2d"); bg.drawImage(im, 0, 0, 2048, 1024);
      const done = () => { g.drawImage(big, 0, 0, TW, TH); TEXC[id] = big; TEXD[id] = g.getImageData(0, 0, TW, TH).data; };
      if (id === "erde") {   // Wolken darüberlegen
        const cl = new Image(); cl.onload = () => { bg.globalCompositeOperation = "screen"; bg.globalAlpha = .85; bg.drawImage(cl, 0, 0, 2048, 1024); done(); }; cl.onerror = done; cl.src = "tex/2k_earth_clouds.jpg";
      } else done();
    };
    im.onerror = () => { TEXD[id] = false; };
    im.src = "tex/" + TFILE[id];
    return null;
  }
  /* Titan: dichte orange Dunsthülle mit sanften Bändern und dunklerer Nordkappe */
  function titanTex(id) {
    const W = 1024, H = 512, big = document.createElement("canvas"); big.width = W; big.height = H;
    const g = big.getContext("2d"), img = g.createImageData(W, H), o = img.data;
    for (let y = 0; y < H; y++) {
      const lat = 90 - (y + .5) / H * 180;
      let k = 1 - .04 * Math.max(0, lat) / 90;   // Norden etwas dunkler als Süden
      if (lat > 55) k *= 1 - .28 * Math.min(1, (lat - 55) / 25);      // dunkle Polhaube im Norden
      if (lat < -60) k *= 1 + .06 * Math.min(1, (-60 - lat) / 25);
      for (let x = 0; x < W; x++) {
        const lon = x / W * Math.PI * 2, n = 1, f = k * n, p = (y * W + x) * 4;
        o[p] = Math.min(255, 222 * f); o[p + 1] = Math.min(255, 156 * f); o[p + 2] = Math.min(255, 66 * f); o[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const c = document.createElement("canvas"); c.width = TW; c.height = TH; const gc = c.getContext("2d"); gc.drawImage(big, 0, 0, TW, TH);
    TEXC[id] = big; TEXD[id] = gc.getImageData(0, 0, TW, TH).data;
  }
  /* Berechnete Mondoberflächen: Grundfarbe, weiche Flecken, Krater mit hellem Rand */
  const PROC = {
    phobos: { c: [138, 127, 114], v: .22, cr: 120, big: [[.25, .1, .12]] }, deimos: { c: [161, 151, 138], v: .12, cr: 60 },
    mimas: { c: [201, 197, 190], v: .1, cr: 160, big: [[.55, -.05, .17]] }, enceladus: { c: [242, 245, 248], v: .05, cr: 40, stripes: [[-62, 140, 195, 210]] },
    rhea: { c: [207, 202, 195], v: .1, cr: 180 }, iapetus: { c: [214, 205, 190], v: .08, cr: 90, dark: [62, 48, 36] },
    miranda: { c: [185, 182, 176], v: .2, cr: 50, chevron: true }, titania: { c: [183, 173, 164], v: .12, cr: 120, canyons: true },
    oberon: { c: [163, 154, 146], v: .14, cr: 150 }, triton: { c: [217, 200, 190], v: .1, cr: 20, cap: [236, 205, 196] }, charon: { c: [168, 162, 158], v: .12, cr: 70, pole: [120, 70, 55] }
  };
  function procTex(id) {
    const P = PROC[id] || { c: [180, 180, 180], v: .1, cr: 80 }, W = 1024, H = 512;
    const big = document.createElement("canvas"); big.width = W; big.height = H; const g = big.getContext("2d");
    let sd = 0; for (const ch of id) sd = (sd * 31 + ch.charCodeAt(0)) % 233280; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
    const col = (c, k) => `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
    g.fillStyle = col(P.c, 1); g.fillRect(0, 0, W, H);
    if (P.dark) { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, col(P.dark, 1)); gr.addColorStop(.38, col(P.dark, 1)); gr.addColorStop(.52, col(P.c, .9)); gr.addColorStop(.9, col(P.c, 1)); gr.addColorStop(1, col(P.dark, 1)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (P.cap) { const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, col(P.cap, 1)); gr.addColorStop(.4, col(P.cap, .95)); gr.addColorStop(.55, col(P.c, .85)); gr.addColorStop(1, col(P.c, .8)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (P.pole) { const gr = g.createLinearGradient(0, 0, 0, H * .25); gr.addColorStop(0, col(P.pole, 1)); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H * .25); }
    /* weiche helle und dunkle Flecken */
    for (let i = 0; i < 60; i++) { const x = rnd() * W, y = H * .1 + rnd() * H * .8, r = 30 + rnd() * 110, k = 1 + (rnd() - .5) * 2 * P.v;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col(P.c, k).replace("rgb", "rgba").replace(")", ",.5)")); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
    if (P.stripes) P.stripes.forEach(([lat, l0, l1, w]) => { const y = (90 - lat) / 180 * H; g.strokeStyle = "rgba(150,190,220,.55)"; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(l0 / 360 * W + i * 40, y + i * 9); g.bezierCurveTo((l0 + 40) / 360 * W, y + 20 + i * 8, (l1 - 40) / 360 * W, y - 10 + i * 8, l1 / 360 * W + i * 40, y + i * 9); g.stroke(); } });
    if (P.canyons) { g.strokeStyle = "rgba(60,52,46,.45)"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); let x = rnd() * W, y = H * (.3 + rnd() * .4); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += 30 + rnd() * 40; y += (rnd() - .5) * 40; g.lineTo(x, y); } g.stroke(); } }
    if (P.chevron) { g.strokeStyle = "rgba(240,236,228,.5)"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(560 + i * 9, 180); g.lineTo(620 + i * 9, 260 + i * 4); g.lineTo(560 + i * 9, 340); g.stroke(); } g.strokeStyle = "rgba(70,66,60,.45)"; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(250, 300, 40 + i * 9, 26 + i * 6, 0, 0, Math.PI * 2); g.stroke(); } }
    /* Krater: dunkle Mulde mit hellem Rand (in Polnähe breiter gezogen) */
    const crater = (x, y, r) => { const lat = (.5 - y / H) * Math.PI, sx = 1 / Math.max(.25, Math.cos(lat));
      for (const dx of [-W, 0, W]) { g.save(); g.translate(x + dx, y); g.scale(sx, 1);
        const gr = g.createRadialGradient(-r * .15, -r * .15, r * .1, 0, 0, r); gr.addColorStop(0, col(P.c, .72)); gr.addColorStop(.75, col(P.c, .82)); gr.addColorStop(.9, col(P.c, 1.07)); gr.addColorStop(1, col(P.c, .97));
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.restore(); } };
    (P.big || []).forEach(([u, lat, rr]) => crater(u * W, (.5 - lat) * H, rr * H));
    for (let i = 0; i < P.cr; i++) { const r = Math.pow(rnd(), 2.6) * 22 + 1.5; crater(rnd() * W, H * .06 + rnd() * H * .88, r); }
    const c = document.createElement("canvas"); c.width = TW; c.height = TH; const gc = c.getContext("2d"); gc.drawImage(big, 0, 0, TW, TH);
    TEXC[id] = big; TEXD[id] = gc.getImageData(0, 0, TW, TH).data;
  }
  /* ---------- Ringe: Saturn (Bild), Jupiter, Uranus, Neptun (aus echten Abständen berechnet) ---------- */
  const RINGSPEC = {   // [innen, aussen] in Planetenradien, Bänder [Radius, Breite, Deckkraft], Farbe
    jupiter: { r0: 1.25, r1: 1.95, col: [176, 140, 105], bands: [[1.5, .22, .07], [1.765, .045, .42], [1.86, .08, .08]] },
    uranus: { r0: 1.55, r1: 2.08, col: [190, 205, 214], bands: [[1.64, .006, .55], [1.67, .006, .5], [1.71, .007, .55], [1.75, .008, .55], [1.82, .007, .5], [1.86, .007, .5], [1.9, .008, .55], [1.96, .022, .9], [1.6, .05, .06]] },
    neptun: { r0: 1.6, r1: 2.6, col: [170, 190, 215], bands: [[1.69, .05, .16], [2.15, .012, .6], [2.27, .1, .08], [2.54, .012, .7]] }
  };
  const RCV = {};
  function ringFor(id) {
    if (id === "saturn") { const c = ringCanvas(); return c ? { c, ro: 2.27 } : null; }
    const S = RINGSPEC[id]; if (!S) return null; if (RCV[id]) return RCV[id];
    const N = 768, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), out = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const r = Math.hypot(x + .5 - N / 2, y + .5 - N / 2) / (N / 2) * S.r1; if (r < S.r0 || r > S.r1) continue;
      let a = 0; for (const [rb, w, al] of S.bands) a += al * Math.exp(-(((r - rb) / w) ** 2)); a = Math.min(1, a);
      if (id === "neptun" && Math.abs(r - 2.54) < .03) { const ang = Math.atan2(y - N / 2, x - N / 2); if (ang > .4 && ang < 1.1) a = Math.min(1, a * 2.2); }   // Adams-Ring mit hellen Bögen
      const o = (y * N + x) * 4; out.data[o] = S.col[0]; out.data[o + 1] = S.col[1]; out.data[o + 2] = S.col[2]; out.data[o + 3] = a * 255;
    }
    g.putImageData(out, 0, 0); return (RCV[id] = { c, ro: S.r1 });
  }
  let RING = undefined;
  function ringCanvas() {
    if (RING !== undefined) return RING; RING = null;
    const im = new Image(); im.onload = () => {
      const N = 768, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d");
      const sc = document.createElement("canvas"); sc.width = im.width; sc.height = 1; const sg = sc.getContext("2d"); sg.drawImage(im, 0, 0, im.width, 1); const strip = sg.getImageData(0, 0, im.width, 1).data;
      const out = g.createImageData(N, N), R0 = 1.24, R1 = 2.27;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const r = Math.hypot(x + .5 - N / 2, y + .5 - N / 2) / (N / 2) * R1; if (r < R0 || r > R1) continue;
        const u = Math.min(im.width - 1, Math.floor((r - R0) / (R1 - R0) * im.width)) * 4, o = (y * N + x) * 4;
        out.data[o] = strip[u]; out.data[o + 1] = strip[u + 1]; out.data[o + 2] = strip[u + 2]; out.data[o + 3] = strip[u + 3];
      }
      g.putImageData(out, 0, 0); RING = c;
    };
    im.onerror = () => { RING = false; }; im.src = "tex/2k_saturn_ring_alpha.png";
    return null;
  }
  const LUT = {};
  function lut(n) {
    if (LUT[n]) return LUT[n];
    const idx = [], u0 = [], v = [], z = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const nx = (x + .5) / n * 2 - 1, ny = (y + .5) / n * 2 - 1, d = nx * nx + ny * ny; if (d > 1) continue;
      const zz = Math.sqrt(1 - d); idx.push(y * n + x); u0.push(Math.atan2(nx, zz) / TAU); v.push(Math.min(TH - 1, Math.floor((Math.acos(ny) / Math.PI) * TH))); z.push(zz);
    }
    return (LUT[n] = { idx: Int32Array.from(idx), u0: Float32Array.from(u0), v: Int32Array.from(v), z: Float32Array.from(z), cv: null });
  }
  const SPH = {};
  function sphere(id, R, T) {
    const t = loadTex(id); if (!t) return null;
    const n = Math.max(8, Math.min(560, Math.ceil(R * 2 * Math.min(2, window.devicePixelRatio || 1))));
    const sp = SPIN[id] || [1, 0], rot = ((T * 365.25 / sp[0] * SPIN_SLOW + urot(id)) % 1 + 1) % 1;
    const key = id, cache = SPH[key];
    if (cache && cache.n === n && Math.abs(cache.rot - rot) < 0.25 / n) return cache.c;
    const L = lut(n), c = cache && cache.n === n ? cache.c : document.createElement("canvas"); c.width = n; c.height = n;
    const g = c.getContext("2d"), img = g.createImageData(n, n), o = img.data, sun = id === "sonne";
    for (let i = 0; i < L.idx.length; i++) {
      let u = L.u0[i] - rot + .5; u -= Math.floor(u);
      const ti = (L.v[i] * TW + Math.floor(u * TW)) * 4, p = L.idx[i] * 4, k = sun ? .55 + .45 * L.z[i] : .82 + .18 * L.z[i];
      o[p] = t[ti] * k; o[p + 1] = t[ti + 1] * k; o[p + 2] = t[ti + 2] * k; o[p + 3] = 255;
    }
    g.putImageData(img, 0, 0); SPH[key] = { n, rot, c };
    return c;
  }

  /* ---------- Grafikkarte (WebGL) für grosse Planeten: scharf und flüssig ---------- */
  const GL = (() => {
    let cv, gl, prog, loc = {}, texs = {}, ok = null;
    const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
    const FS = `precision highp float;
      uniform sampler2D t; uniform vec2 c; uniform float r, rot, tilt, pitch, sun, atm; uniform vec2 L; uniform vec3 ac;
      void main(){
        vec2 p=(gl_FragCoord.xy-c)/r; float d=dot(p,p);
        if(d>1.0){ if(atm>0.0 && d<1.06){ float k=(1.06-d)/0.06; float lit=clamp(dot(normalize(p),L)*0.8+0.4,0.0,1.0); gl_FragColor=vec4(ac*k*k*lit*atm, k*k*lit*atm); return;} discard; }
        float z=sqrt(1.0-d); float cp=cos(pitch), spp=sin(pitch); vec3 v=vec3(p.x, cp*p.y-spp*z, spp*p.y+cp*z);
        float cs=cos(tilt), sn=sin(tilt); vec2 q=vec2(cs*v.x+sn*v.y, -sn*v.x+cs*v.y);
        float lat=asin(clamp(q.y,-1.0,1.0)); float lon=atan(q.x, v.z);
        vec2 uv=vec2(fract(lon/6.2831853+0.5-rot), 0.5-lat/3.1415927);
        vec3 col=texture2D(t, uv).rgb;
        if(sun>0.5){ col*=0.55+0.45*z; gl_FragColor=vec4(col,1.0); return; }
        vec3 n=vec3(p,z); vec3 l=normalize(vec3(L,0.32));
        float dif=smoothstep(-0.08,0.25,dot(n,l));
        col*=0.14+0.86*dif; col*=0.88+0.12*z;
        if(atm>0.0){ col+=ac*pow(1.0-z,3.0)*0.9*dif*atm; }
        gl_FragColor=vec4(col,1.0);
      }`;
    function init() {
      if (ok !== null) return ok;
      try {
        cv = document.createElement("canvas"); gl = cv.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false });
        if (!gl) return (ok = false);
        const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        ["t", "c", "r", "rot", "tilt", "pitch", "sun", "atm", "L", "ac"].forEach(k => loc[k] = gl.getUniformLocation(prog, k));
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        return (ok = true);
      } catch (e) { return (ok = false); }
    }
    function tex(id) {
      if (texs[id]) return texs[id]; const src = TEXC[id]; if (!src) return null;
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return (texs[id] = t);
    }
    /* Zeichnet den sichtbaren Teil des Planeten direkt auf die 2D-Fläche x (Bildschirm-Koordinaten px,py,R) */
    function draw(x, id, px, py, R, T, sunAng, W, H, dpr) {
      if (!init()) return false; loadTex(id); const t = tex(id); if (!t) return false;
      const pad = R * .07, x0 = Math.max(0, Math.floor(px - R - pad)), y0 = Math.max(0, Math.floor(py - R - pad)), x1 = Math.min(W, Math.ceil(px + R + pad)), y1 = Math.min(H, Math.ceil(py + R + pad));
      if (x1 <= x0 || y1 <= y0) return true;
      let k = Math.min(dpr, 2); const maxPx = 1600; if ((x1 - x0) * k > maxPx) k = maxPx / (x1 - x0); if ((y1 - y0) * k > maxPx) k = Math.min(k, maxPx / (y1 - y0));
      const w = Math.max(1, Math.round((x1 - x0) * k)), h = Math.max(1, Math.round((y1 - y0) * k));
      if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w, 256); cv.height = Math.max(cv.height, h, 256); }
      gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST);
      const sp = SPIN[id] || [1, 0], rot = (((T * 365.25 / sp[0]) * SPIN_SLOW + urot(id)) % 1 + 1) % 1;
      gl.uniform1i(loc.t, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform2f(loc.c, (px - x0) * k, (y1 - py) * k); gl.uniform1f(loc.r, R * k); gl.uniform1f(loc.rot, rot);
      gl.uniform1f(loc.tilt, sp[1] * Math.PI / 180); gl.uniform1f(loc.pitch, id === "saturn" ? 0 : upitch(id)); gl.uniform1f(loc.sun, id === "sonne" ? 1 : 0);
      gl.uniform2f(loc.L, Math.cos(sunAng), Math.sin(sunAng));
      const atm = id === "erde" ? 1 : id === "titan" ? .8 : id === "venus" ? .7 : id === "mars" ? .35 : id === "neptun" || id === "uranus" ? .4 : 0;
      gl.uniform1f(loc.atm, atm); const ac = id === "erde" ? [.45, .7, 1] : id === "titan" ? [1, .68, .3] : id === "venus" ? [1, .9, .65] : id === "mars" ? [1, .6, .45] : [.55, .8, 1]; gl.uniform3f(loc.ac, ac[0], ac[1], ac[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.flush();
      x.save(); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(cv, 0, cv.height - h, w, h, x0, y0, x1 - x0, y1 - y0); x.restore();
      return true;
    }
    return { draw };
  })();

  /* ---------- Planeten zeichnen (Bild oder Ersatz-Zeichnung) ---------- */
  const VIEW = { W: 0, H: 0, dpr: 1 };
  function drawBody(x, id, px, py, R, sunAng, col, T) {
    if (R >= 44 && TFILE[id]) {
      loadTex(id);
      const tilt = -((SPIN[id] || [1, 0])[1]) * Math.PI / 180, rc = ringFor(id);
      if (TEXC[id]) {
        x.save(); x.translate(px, py);
        if (id === "sonne") { const g = x.createRadialGradient(0, 0, R * .9, 0, 0, R * 2.6); g.addColorStop(0, "rgba(255,200,90,.75)"); g.addColorStop(.3, "rgba(255,150,40,.25)"); g.addColorStop(1, "rgba(255,120,30,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 2.6, 0, TAU); x.fill(); }
        if (rc) ringImg(x, rc, R, tilt, true);
        x.restore();
        if (GL.draw(x, id, px, py, R, T, sunAng, VIEW.W, VIEW.H, VIEW.dpr)) {
          if (rc) { x.save(); x.translate(px, py); ringImg(x, rc, R, tilt, false); x.restore(); }
          return;
        }
      }
    }
    x.save(); x.translate(px, py);
    const sp = R >= 4 ? sphere(id, Math.min(R, 120), T) : null;
    if (sp) {
      const tilt = -((SPIN[id] || [1, 0])[1]) * Math.PI / 180;
      if (id === "sonne") {
        const g = x.createRadialGradient(0, 0, R * .9, 0, 0, R * 2.6); g.addColorStop(0, "rgba(255,200,90,.75)"); g.addColorStop(.3, "rgba(255,150,40,.25)"); g.addColorStop(1, "rgba(255,120,30,0)");
        x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 2.6, 0, TAU); x.fill();
      }
      const rc = ringFor(id);
      if (rc) ringImg(x, rc, R, tilt, true);
      x.save(); x.rotate(tilt); x.drawImage(sp, -R, -R, 2 * R, 2 * R); x.restore();
      if (id !== "sonne") {
        x.save(); x.beginPath(); x.arc(0, 0, R + .5, 0, TAU); x.clip();
        const g = x.createLinearGradient(Math.cos(sunAng) * R, -Math.sin(sunAng) * R, -Math.cos(sunAng) * R, Math.sin(sunAng) * R);
        g.addColorStop(0, "rgba(0,0,8,0)"); g.addColorStop(.44, "rgba(0,0,8,0)"); g.addColorStop(.58, "rgba(0,0,8,.62)"); g.addColorStop(1, "rgba(0,0,8,.8)");
        x.fillStyle = g; x.fillRect(-R - 1, -R - 1, 2 * R + 2, 2 * R + 2); x.restore();
        if (id === "erde" || id === "venus") { x.strokeStyle = id === "erde" ? "rgba(120,180,255,.45)" : "rgba(255,230,170,.35)"; x.lineWidth = Math.max(1, R * .03); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); }
      }
      if (rc) ringImg(x, rc, R, tilt, false);
      x.restore(); return;
    }
    if (id === "sonne") {
      const g = x.createRadialGradient(0, 0, R * .2, 0, 0, R * 3.2); g.addColorStop(0, "rgba(255,220,120,.9)"); g.addColorStop(.35, "rgba(255,170,60,.35)"); g.addColorStop(1, "rgba(255,140,40,0)");
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 3.2, 0, TAU); x.fill();
      const g2 = x.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); g2.addColorStop(0, "#FFF4B8"); g2.addColorStop(.6, "#FFC83D"); g2.addColorStop(1, "#FF9A1F");
      x.fillStyle = g2; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.restore(); return;
    }
    if (id === "saturn" && R > 3) ring(x, R, sunAng, true);
    x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fillStyle = col; x.fill();
    if (R > 5) {
      x.save(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip();
      const rot = T * 2;
      if (id === "erde") { x.fillStyle = "#34C76F"; [[-.35, -.2, .38, .3], [.3, .25, .3, .42], [.15 - ((rot * .3) % 2), -.45, .25, .18], [-.1, .55, .3, .15]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a * R, b * R, w * R, h * R, .5, 0, TAU); x.fill(); }); x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(0, -R * .9, R * .6, R * .2, 0, 0, TAU); x.fill(); x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = R * .1; x.beginPath(); x.arc(R * .1, R * .1, R * .55, 3.6, 5); x.stroke(); }
      else if (id === "mars") { x.fillStyle = "#B8432A"; [[-.3, .1, .3, .18], [.3, -.2, .25, .2], [.1, .45, .35, .12]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a * R, b * R, w * R, h * R, .3, 0, TAU); x.fill(); }); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(0, -R * .92, R * .45, R * .18, 0, 0, TAU); x.fill(); }
      else if (id === "jupiter") { const B = ["#F1D2A6", "#C98A56", "#EDC9A0", "#B87444", "#F3D9B5", "#C98A56", "#E8C496"]; B.forEach((c, i) => { x.fillStyle = c; x.fillRect(-R, -R + i * 2 * R / B.length, 2 * R, 2 * R / B.length + 1); }); x.fillStyle = "#C8412E"; x.beginPath(); x.ellipse(R * .3, R * .3, R * .22, R * .13, 0, 0, TAU); x.fill(); }
      else if (id === "saturn") { ["#F2DFA8", "#DFC27E", "#F2DFA8", "#D8B871", "#EED79A"].forEach((c, i) => { x.fillStyle = c; x.fillRect(-R, -R + i * 2 * R / 5, 2 * R, 2 * R / 5 + 1); }); }
      else if (id === "venus") { x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = R * .14; [-.4, 0, .4].forEach(o => { x.beginPath(); x.ellipse(0, o * R, R * 1.1, R * .25, .15, 0, TAU); x.stroke(); }); }
      else if (id === "neptun") { x.fillStyle = "#2F3FA8"; x.beginPath(); x.ellipse(-R * .25, R * .2, R * .25, R * .14, 0, 0, TAU); x.fill(); x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = R * .08; x.beginPath(); x.moveTo(-R, -R * .3); x.lineTo(R, -R * .4); x.stroke(); }
      else if (id === "uranus") { x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = R * .1; x.beginPath(); x.moveTo(-R * .2, -R); x.lineTo(-R * .2, R); x.stroke(); }
      else if (id === "pluto") { x.fillStyle = "#F4E7D7"; x.beginPath(); x.moveTo(R * .15, R * .55); x.bezierCurveTo(-R * .5, R * .1, -R * .1, -R * .45, R * .15, -R * .05); x.bezierCurveTo(R * .4, -R * .45, R * .8, R * .1, R * .15, R * .55); x.fill(); }
      else if (["merkur", "mond", "kallisto", "ceres", "ganymed", "phobos", "deimos", "mimas", "rhea", "oberon", "titania", "charon", "iapetus", "miranda"].includes(id)) { x.fillStyle = "rgba(0,0,0,.18)"; [[-.3, -.3, .18], [.35, .1, .14], [-.1, .4, .2], [.2, -.45, .1]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * R, b * R, r * R, 0, TAU); x.fill(); }); }
      else if (id === "io") { x.fillStyle = "#E07B2E"; [[-.3, .2, .12], [.3, -.2, .1], [.1, .4, .08]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a * R, b * R, r * R, 0, TAU); x.fill(); }); }
      // Schatten auf der Nachtseite
      const g = x.createLinearGradient(Math.cos(sunAng) * R, -Math.sin(sunAng) * R, -Math.cos(sunAng) * R, Math.sin(sunAng) * R);
      g.addColorStop(0, "rgba(0,0,20,0)"); g.addColorStop(.48, "rgba(0,0,20,0)"); g.addColorStop(.62, "rgba(4,6,30,.55)"); g.addColorStop(1, "rgba(4,6,30,.7)");
      x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
      x.restore();
      x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke();
    }
    if (id === "saturn" && R > 3) ring(x, R, sunAng, false);
    x.restore();
  }
  function ringImg(x, rc, R, tilt, back) {
    const Ro = R * rc.ro;
    x.save(); x.rotate(tilt); x.scale(1, .3);
    x.beginPath(); x.rect(-Ro, back ? -Ro : 0, 2 * Ro, Ro); x.clip();
    x.drawImage(rc.c, -Ro, -Ro, 2 * Ro, 2 * Ro); x.restore();
  }
  function ring(x, R, sunAng, back) {
    x.save(); x.rotate(-.35);
    x.beginPath(); x.ellipse(0, 0, R * 2.2, R * .62, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    x.strokeStyle = "rgba(233,207,139,.9)"; x.lineWidth = Math.max(1.5, R * .32); x.stroke();
    x.beginPath(); x.ellipse(0, 0, R * 1.75, R * .48, 0, back ? Math.PI : 0, back ? TAU : Math.PI);
    x.strokeStyle = "rgba(200,170,110,.8)"; x.lineWidth = Math.max(1, R * .14); x.stroke();
    x.restore();
  }

  /* =================================================================
     Steuerung
     ================================================================= */
  function create(canvas, opts) {
    opts = opts || {};
    const x = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    const cam = { cx: 0, cy: 0, s: 100 };
    let follow = null, anim = null, sel = null, speed = 1, simT = null, lastNow = performance.now(), running = true, hover = null;
    let picks = [], ox = 0, oxT = 0;
    const BG = (() => { const R = rng(99), o = []; for (let i = 0; i < 380; i++) o.push([R(), R(), R() * 1.3 + .3, R() * TAU, R()]); return o; })();

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    resize(); window.addEventListener("resize", resize);

    const realT = () => (Date.now() - EPOCH) / 3.6e6;   // Spieljahre
    /* Die Zeit wird pro Bild nur EINMAL gelesen. Sonst rückt die Erde zwischen Kamera und Zeichnen ein paar Millisekunden weiter –
       bei starkem Zoom auf den Mond sind das viele Pixel, und das Bild springt. */
    let tF = null;
    const T = () => tF != null ? tF : simT == null ? realT() : simT;
    const minDim = () => Math.min(W, H) || 800;
    const viewW = () => minDim() / cam.s;        // sichtbare Breite (AE) entlang der kürzeren Seite
    const setViewW = w => { cam.s = minDim() / w; };
    const toS = (wx, wy) => [W / 2 + ox + (wx - cam.cx) * cam.s, H / 2 - (wy - cam.cy) * cam.s];
    const toW = (sx, sy) => [cam.cx + (sx - W / 2 - ox) / cam.s, cam.cy - (sy - H / 2) / cam.s];
    const Z_MIN = L10(6e-6), Z_MAX = L10(1.15e11 * LY);

    /* Position eines Objekts (Welt) */
    function where(id, t) {
      t = t == null ? T() : t;
      if (BMAP[id]) return bodyPos(BMAP[id], t);
      const m = D.MOONS.find(m => m.id === id);
      if (m) { const h = bodyPos(BMAP[m.host], t), a = TAU * (t * 365.25 / m.P) + hash(m.id) % 7; return [h[0] + m.a * Math.cos(a), h[1] + m.a * Math.sin(a)]; }
      const d = deep(id); if (d) return posOf(d);
      return [0, 0];
    }
    function fitWidth(id) {
      const o = D.byId(id); if (!o) return 50;
      if (o.comet) return 0.02;
      if (id === "saturn") return o.r * 2 * 2.3 / .9;
      if (id === "uranus" || id === "neptun") return o.r * 2 * 2.7 / .9;
      if (id === "jupiter") return o.r * 2 * 2 / .9;
      if (BMAP[id] || o.host) return o.r * 2 / .8;
      if (o.ring) return o.ring[1] * 2.6;
      if (o.probe) return 600;
      if (o.galaxy || o.cluster || (o.region && o.rad)) return o.rad * 2.8;
      if (o.d) return Math.max(3 * LY, o.d * .8);
      return 50;
    }

    /* ---------- Animationen ---------- */
    function flyTo(target, w, dur, lock) {
      const z0 = L10(viewW()), z1 = L10(w), c0 = [cam.cx, cam.cy];
      anim = { t0: performance.now(), dur: dur || clamp(700 + Math.abs(z1 - z0) * 260, 700, 4200), z0, z1, c0, target, lock };
    }
    function stepAnim(now) {
      if (!anim) return;
      const p = clamp((now - anim.t0) / anim.dur, 0, 1), e = ease(p);
      const z = anim.z0 + (anim.z1 - anim.z0) * e; setViewW(Math.pow(10, z));
      const tgt = typeof anim.target === "function" ? anim.target() : anim.target;
      // Mittelpunkt: beim Hinauszoomen wandert er mit der Breite, beim Hineinzoomen umgekehrt
      const w0 = Math.pow(10, anim.z0), w1 = Math.pow(10, anim.z1), wn = Math.pow(10, z);
      let f = Math.abs(w1 - w0) > 1e-12 ? (Math.abs(anim.z1 - anim.z0) > 1 ? (anim.z1 > anim.z0 ? (wn - w0) / (w1 - w0) : (1 / wn - 1 / w0) / (1 / w1 - 1 / w0)) : e) : e;
      f = clamp(f, 0, 1); if (anim.lock) f = 1;   // Kamera bleibt fest auf dem (bewegten) Objekt
      cam.cx = anim.c0[0] + (tgt[0] - anim.c0[0]) * f; cam.cy = anim.c0[1] + (tgt[1] - anim.c0[1]) * f;
      if (p >= 1) anim = null;
    }

    function goLevel(i, dur) {
      const L = D.LEVELS[clamp(i, 0, D.LEVELS.length - 1)];
      follow = L.follow || null;
      const target = L.follow ? () => where(L.follow) : L.center ? (() => { const o = deep(L.center); const p = posOf(o); return L.center === "milchstrasse" ? [p[0] * .5, p[1] * .5] : L.center === "lokalegruppe" ? [(GC[0] + AND[0]) / 2, (GC[1] + AND[1]) / 2] : p; })() : [0, 0];
      flyTo(target, L.w, dur);
    }
    /* Reise: Zündung → hinaus → hinüber → hinein (gibt true zurück, wenn eine Reise startet) */
    let trip = null, shake = 0, warp = 0, turbo = 1;   /* turbo < 1: Solarflügel machen die Reise schneller */
    const STREAKS = Array.from({ length: 110 }, () => ({ a: Math.random() * TAU, r: Math.random(), s: .6 + Math.random() * .9, w: .6 + Math.random() * 1.4 }));
    function focus(id, zoom) {
      const o = D.byId(id); if (!o) return false;
      sel = id;
      const moving = !!(BMAP[id] || o.host);
      const w = zoom === false ? viewW() : fitWidth(id);
      const tgt = moving ? () => where(id) : (o.galaxy === "mw" ? GC : o.region && id === "lokalegruppe" ? [(GC[0] + AND[0]) / 2, (GC[1] + AND[1]) / 2] : where(id));
      const tp = typeof tgt === "function" ? tgt() : tgt, vw = viewW();
      const dist = Math.hypot(tp[0] - cam.cx, tp[1] - cam.cy);
      const big = zoom !== false && (dist > vw * .35 || Math.abs(L10(w) - L10(vw)) > 1.4);
      if (!big) { follow = moving ? id : null; trip = null; flyTo(tgt, w); return false; }
      const from = follow && follow !== id ? follow : null, fromP = [cam.cx, cam.cy];
      follow = from; anim = null;
      const zMid = L10(Math.max(dist * 2.8, vw * 1.6, w * 1.6));
      trip = { id, from, stage: 0, t0: performance.now(), tgt, w, origin: from ? () => where(from) : fromP, zMid, fol: moving ? id : null };
      opts.onTrip && opts.onTrip({ phase: "ignite", id, dist });
      return true;
    }
    function stepTrip(now) {
      if (!trip) { shake *= .9; warp *= .92; return; }
      const el = now - trip.t0;
      if (trip.stage === 0) { shake = 3.5 * Math.min(1, el / 300); warp = Math.min(.25, el / 3000); if (el > 1000 * turbo) { trip.stage = 1; follow = null; flyTo(trip.origin, Math.pow(10, trip.zMid), 1900 * turbo, true); opts.onTrip && opts.onTrip({ phase: "cruise", id: trip.id }); } }
      else if (trip.stage === 1) { shake *= .94; warp = Math.min(.8, warp + .03); if (!anim) { trip.stage = 15; flyTo(trip.tgt, Math.pow(10, trip.zMid), 1400 * turbo); } }
      else if (trip.stage === 15) { warp = Math.min(1, warp + .04); if (!anim) { trip.stage = 2; flyTo(trip.tgt, trip.w, 2600 * turbo, true); opts.onTrip && opts.onTrip({ phase: "approach", id: trip.id }); } }
      else if (trip.stage === 2) { const p = anim ? clamp((now - anim.t0) / anim.dur, 0, 1) : 1; warp = Math.max(0, 1 - p * 1.4); shake = p > .7 ? 1.6 * (1 - p) * 3 : 0; if (!anim) { follow = trip.fol; const id = trip.id; trip = null; opts.onTrip && opts.onTrip({ phase: "arrive", id }); } }
    }

    /* ---------- Eingabe ---------- */
    const ptrs = new Map(); let drag = null, moved = 0, pinch = null;
    function zoomAt(sx, sy, factor) {
      anim = null; if (trip) { trip = null; opts.onTrip && opts.onTrip({ phase: "cancel" }); }
      const before = toW(sx, sy);
      let z = clamp(L10(viewW() / factor), Z_MIN, Z_MAX); setViewW(Math.pow(10, z));
      if (follow) return;   // beim Verfolgen bleibt das Objekt in der Mitte
      const after = toW(sx, sy); cam.cx += before[0] - after[0]; cam.cy += before[1] - after[1];
    }
    canvas.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022))); }, { passive: false });
    let spinId = null, spinT = 0;
    const spinTarget = (x0, y0) => {           // nur in der Nahansicht: Finger/Maus liegt auf dem grossen Planeten?
      const id = sel || follow; if (!id || trip) return null; const sc = screenOf(id); if (!sc || sc.r < 60) return null;
      return Math.hypot(x0 - sc.x, y0 - sc.y) < sc.r * .98 ? id : null;
    };
    canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]); moved = 0; if (ptrs.size === 1) { drag = [e.offsetX, e.offsetY]; spinId = spinTarget(e.offsetX, e.offsetY); spinT = performance.now(); if (spinId) { UR[spinId] = UR[spinId] || { rot: 0, pitch: 0, v: 0, vp: 0 }; UR[spinId].v = UR[spinId].vp = 0; } } else spinId = null; if (ptrs.size === 2) { const p = [...ptrs.values()]; pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); } });
    canvas.addEventListener("pointermove", e => {
      if (!ptrs.has(e.pointerId)) { hover = pick(e.offsetX, e.offsetY); canvas.style.cursor = hover ? "pointer" : "grab"; return; }
      const prev = ptrs.get(e.pointerId); ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (ptrs.size === 2 && pinch) { const p = [...ptrs.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); zoomAt((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, d / pinch); pinch = d; moved += 10; return; }
      const dx = e.offsetX - prev[0], dy = e.offsetY - prev[1]; moved += Math.abs(dx) + Math.abs(dy);
      if (spinId) {                              // Planet drehen statt Ansicht verschieben
        const u = UR[spinId], sc = screenOf(spinId), Rp = Math.max(60, sc ? sc.r : 100), now = performance.now(), dt = Math.max(8, now - spinT); spinT = now;
        const dr = dx / (2 * Math.PI * Rp), dp = dy / Rp;
        u.rot += dr; u.pitch = Math.max(-1.25, Math.min(1.25, u.pitch + dp)); u.v = dr / dt; u.vp = dp / dt;
        if (moved > 6) canvas.style.cursor = "grabbing"; return;
      }
      if (moved > 6) { anim = null; follow = null; if (trip) { trip = null; opts.onTrip && opts.onTrip({ phase: "cancel" }); } cam.cx -= dx / cam.s; cam.cy += dy / cam.s; canvas.style.cursor = "grabbing"; }
    });
    const up = e => {
      const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
      if (spinId && performance.now() - spinT > 80) { UR[spinId].v = UR[spinId].vp = 0; } spinId = null;
      if (was && ptrs.size === 0 && moved <= 6 && e.type === "pointerup") { const p = pick(e.offsetX, e.offsetY); if (p === "__base") { zoomBase(); opts.onBase && opts.onBase(); } else if (p) { const tr = focus(p); opts.onPick && opts.onPick(p, tr); } }
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("dblclick", e => zoomAt(e.offsetX, e.offsetY, 2.5));
    function pick(sx, sy) { for (const p of picks) if (p.prio && sx >= p.box[0] && sx <= p.box[2] && sy >= p.box[1] && sy <= p.box[3]) return p.id; let best = null, bd = 1e9; for (const p of picks) { const d = Math.hypot(p.x - sx, p.y - sy) - p.r; if (d < 24 && d < bd) { bd = d; best = p.id; } if (p.box && sx >= p.box[0] && sx <= p.box[2] && sy >= p.box[1] && sy <= p.box[3] && bd > 0) { bd = 0; best = p.id; } } return best; }

    /* ---------- Markierung «Mondbasis der Klasse» auf dem Mond ---------- */
    const BASE_LAT = -20 * Math.PI / 180, BASE_LON = -14 * Math.PI / 180;
    let lastBase = null;
    /* Antippen der Mondbasis: Kamera fliegt auf die Markierung zu (überbrückt die Ladezeit der 3D-Basis) */
    function zoomBase() {
      const mo = D.MOONS.find(m => m.id === "mond"); if (!lastBase || !mo) return;
      const off = lastBase; follow = "mond";
      flyTo(() => { const c = where("mond"); return [c[0] + off.dx * .96, c[1] + off.dy * .96]; }, mo.r * .12, 1700, true);
    }
    function baseMark(px, py, R, now) {
      const tl = (SPIN.mond[1]) * Math.PI / 180, cs = Math.cos(tl), sn = Math.sin(tl);
      const qx = Math.cos(BASE_LAT) * Math.sin(BASE_LON), qy = Math.sin(BASE_LAT);
      const bx = px + R * (cs * qx - sn * qy), by = py - R * (sn * qx + cs * qy);
      const pul = (now / 1100) % 1, big = R > 120;
      x.save();
      x.strokeStyle = "#5EEAD4"; x.shadowColor = "#5EEAD4"; x.shadowBlur = 12;
      x.globalAlpha = 1 - pul; x.lineWidth = 2; x.beginPath(); x.arc(bx, by, 6 + pul * (big ? 30 : 18), 0, TAU); x.stroke();
      x.globalAlpha = 1; x.lineWidth = 2.5; x.beginPath(); x.arc(bx, by, big ? 9 : 6, 0, TAU); x.stroke();
      x.fillStyle = "#5EEAD4"; x.beginPath(); x.arc(bx, by, 3, 0, TAU); x.fill();
      /* Schild mit Linie, links unterhalb vom Punkt */
      const txt = "🏠 Mondbasis der Klasse", sub = "Hier tippen!";
      x.font = '800 17px "Atkinson Hyperlegible", system-ui, sans-serif'; const w = Math.max(x.measureText(txt).width, 120) + 28, h = 50;
      let lx = bx - w - (big ? 60 : 34), ly = by + (big ? 50 : 30); if (lx < 10) lx = bx + (big ? 60 : 34); ly = Math.min(ly, VIEW.H - 190 - h);
      x.shadowBlur = 0; x.lineWidth = 1.5; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(bx, by); x.lineTo(lx + (lx < bx ? w : 0), ly + h / 2); x.stroke(); x.setLineDash([]);
      x.fillStyle = "rgba(6,28,44,.9)"; x.fillRect(lx, ly, w, h); x.lineWidth = 2; x.strokeRect(lx, ly, w, h);
      x.lineWidth = 4; x.beginPath(); x.moveTo(lx, ly + 12); x.lineTo(lx, ly); x.lineTo(lx + 12, ly); x.moveTo(lx + w, ly + h - 12); x.lineTo(lx + w, ly + h); x.lineTo(lx + w - 12, ly + h); x.stroke();
      x.fillStyle = "#CFFAF4"; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillText(txt, lx + 14, ly + 23);
      x.font = '700 13px "Atkinson Hyperlegible", system-ui, sans-serif'; x.fillStyle = "#5EEAD4"; x.globalAlpha = .65 + .35 * Math.sin(now / 300); x.fillText(sub, lx + 14, ly + 41);
      x.restore();
      lastBase = { dx: (bx - px) / cam.s, dy: -(by - py) / cam.s };
      picks.push({ id: "__base", prio: true, x: bx, y: by, r: 0, box: [Math.min(lx, bx - 16), Math.min(ly, by - 16), Math.max(lx + w, bx + 16), Math.max(ly + h, by + 16)] });
    }

    /* ---------- Zeichnen ---------- */
    const labels = [];
    function label(txt, sx, sy, a, id, o) {
      o = o || {}; if (a < .35) return;
      x.font = `${o.big ? 700 : 600} ${o.big ? 17 : 15}px "Atkinson Hyperlegible", system-ui, sans-serif`;
      const w = x.measureText(txt).width, bx = sx - w / 2 - 8, by = sy - 13;
      for (const l of labels) if (Math.abs(l[0] - sx) < (w + l[2]) / 2 + 4 && Math.abs(l[1] - sy) < 24) return;
      labels.push([sx, sy, w]);
      x.globalAlpha = a; x.fillStyle = o.bg || "rgba(8,12,34,.62)"; rr(bx, by, w + 16, 26, 13); x.fill();
      x.fillStyle = o.color || (id === sel ? "#FFE27A" : "#E9EEFF"); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, sx, sy); x.globalAlpha = 1;
      if (id) picks.push({ id, x: sx, y: sy, r: 0, box: [bx - 4, by - 4, bx + w + 20, by + 30] });
    }
    function rr(X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
    const onScreen = (sx, sy, m) => sx > -m && sx < W + m && sy > -m && sy < H + m;
    function dots(list, a, color, scale) {
      if (a <= .01) return; x.globalAlpha = a; x.fillStyle = color;
      for (const p of list) { const sx = W / 2 + ox + (p[0] - cam.cx) * cam.s, sy = H / 2 - (p[1] - cam.cy) * cam.s; if (sx < -5 || sx > W + 5 || sy < -5 || sy > H + 5) continue; const z = (p[2] || 1) * (scale || 1); x.fillRect(sx - z / 2, sy - z / 2, z, z); }
      x.globalAlpha = 1;
    }
    function texAt(img, wx, wy, rad, rot, squash, a) {
      if (a <= .01) return; const [sx, sy] = toS(wx, wy), r = rad * cam.s; if (!onScreen(sx, sy, r)) return;
      x.save(); x.globalAlpha = a; x.translate(sx, sy); x.rotate(rot || 0); x.scale(1, squash || 1); x.drawImage(img, -r, -r, 2 * r, 2 * r); x.restore();
    }
    const sizeBoost = () => 1 + 3 * clamp((L10(cam.s) - 1.6) / 3.4, 0, 1);

    function frame(now) {
      if (!running) return;
      const dt = Math.min(.1, (now - lastNow) / 1000); lastNow = now;
      if (speed !== 1) simT = (simT == null ? realT() : simT) + dt * (speed - 1) / 3600 + dt / 3600;
      tF = null; tF = T();
      stepAnim(now); stepTrip(now); ox += (oxT - ox) * Math.min(1, dt * 8);
      for (const k in UR) { if (k === spinId) continue; const u = UR[k];      // Schwung nach dem Loslassen, Kippen geht langsam zurück
        if (Math.abs(u.v) > 1e-7) { u.rot += u.v * dt * 1000; u.v *= Math.pow(.08, dt); } else u.v = 0;
        if (Math.abs(u.vp) > 1e-6) { u.pitch = Math.max(-1.25, Math.min(1.25, u.pitch + u.vp * dt * 1000)); u.vp *= Math.pow(.02, dt); } else u.vp = 0;
        u.pitch *= 1 - Math.min(1, dt * .35); }
      if (follow && !anim) { const p = where(follow); cam.cx = p[0]; cam.cy = p[1]; }
      { const fo = follow && (BMAP[follow] || D.MOONS.find(m => m.id === follow)); if (fo && fo.r && !anim) { const maxS = minDim() * 1.15 / fo.r; if (cam.s > maxS) cam.s = maxS; } }
      draw(now);
      opts.onView && opts.onView(info());
      requestAnimationFrame(frame);
    }
    function draw(now) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (shake > .05) x.translate((Math.random() - .5) * shake * 2, (Math.random() - .5) * shake * 2);
      const t = T(), s = cam.s, M = minDim(); VIEW.W = W; VIEW.H = H; VIEW.dpr = dpr; drawT = t;
      picks = []; labels.length = 0;
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#060A1F"); g.addColorStop(1, "#0B0F2E"); x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Hintergrundsterne (Bildschirm)
      const par = L10(s) * 7;
      for (const b of BG) { const sx = ((b[0] * W + par * b[2]) % W + W) % W, sy = b[1] * H; x.globalAlpha = .25 + .35 * (Math.sin(now / 900 + b[3]) * .5 + .5) * b[4]; x.fillStyle = "#fff"; x.fillRect(sx, sy, b[2], b[2]); }
      x.globalAlpha = 1;
      /* Sternstreifen während der Reise */
      if (warp > .02) {
        const cx0 = W / 2 + ox, cy0 = H / 2, R0 = Math.hypot(W, H) * .6;
        x.lineCap = "round";
        for (const st of STREAKS) {
          st.r += .012 * st.s * (.3 + warp * 2.2); if (st.r > 1) { st.r = .02 + Math.random() * .1; st.a = Math.random() * TAU; }
          const r1 = st.r * R0, r2 = r1 + (20 + st.r * 160) * warp;
          x.strokeStyle = `rgba(${st.s > 1.2 ? "207,255,248" : "180,220,255"},${(.15 + st.r * .7) * warp})`; x.lineWidth = st.w * (.5 + st.r);
          x.beginPath(); x.moveTo(cx0 + Math.cos(st.a) * r1, cy0 + Math.sin(st.a) * r1); x.lineTo(cx0 + Math.cos(st.a) * r2, cy0 + Math.sin(st.a) * r2); x.stroke();
        }
      }

      const U = 46.5e9 * LY;
      /* Universum */
      const aU = smooth(M * 3 / (U * s), .35, 1.2);
      if (aU > 0.01) {
        const [ux, uy] = toS(0, 0), ur = U * s;
        const cg = x.createRadialGradient(ux, uy, ur * .92, ux, uy, ur * 1.08); cg.addColorStop(0, "rgba(255,140,60,0)"); cg.addColorStop(.5, `rgba(255,140,70,${.55 * aU})`); cg.addColorStop(1, "rgba(255,140,60,0)");
        x.fillStyle = cg; x.beginPath(); x.arc(ux, uy, ur * 1.08, 0, TAU); x.fill();
        dots(WEB, aU * .85, "#B9A4FF", clamp(M / 900, .8, 1.6));
        label("Rand des beobachtbaren Universums", ux, uy - ur * 1.0 - 14, aU, "universum", { big: true, color: "#FFC59A" });
      }
      /* Laniakea */
      const LR = 260e6 * LY, aL = smooth(LR * s, 30, 110) * (1 - smooth(LR * s, M * 2.5, M * 7));
      if (aL > .01) {
        dots(LANI, aL * .9, "#9FB8FF", 1.1);
        const [lx, ly] = toS(LAN[0], LAN[1]);
        x.globalAlpha = aL * .5; x.strokeStyle = "#7DD3FC"; x.setLineDash([6, 8]); x.lineWidth = 1.5; x.beginPath(); x.arc(lx, ly, LR * s, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
        label("Laniakea-Superhaufen", lx, ly - LR * s - 14, aL, "laniakea", { big: true, color: "#9DE3FF" });
        ["virgo", "attraktor"].forEach(id => { const o = deep(id), p = toS(...posOf(o)); x.globalAlpha = aL; x.fillStyle = "#FDE68A"; x.beginPath(); x.arc(p[0], p[1], 4, 0, TAU); x.fill(); x.globalAlpha = 1; picks.push({ id, x: p[0], y: p[1], r: 6 }); label(o.name, p[0], p[1] + 16, aL, id); });
      }
      /* Lokale Gruppe */
      const TX = tex();
      const aLG = smooth(5e6 * LY * s, 25, 90) * (1 - smooth(5e6 * LY * s, M * 3, M * 9));
      if (aLG > .01) {
        dots(DWARFS, aLG * .7, "#C7D2FE", 1.3);
        const c = [(GC[0] + AND[0]) / 2, (GC[1] + AND[1]) / 2], [lx, ly] = toS(...c);
        x.globalAlpha = aLG * .45; x.strokeStyle = "#A5B4FC"; x.setLineDash([5, 7]); x.beginPath(); x.arc(lx, ly, 5e6 * LY * s, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
        label("Lokale Gruppe", lx, ly - 5e6 * LY * s - 14, aLG, "lokalegruppe", { big: true, color: "#C7D2FE" });
      }
      const glow = (sp, rpx, col) => { const a = smooth(rpx, .25, 1.2) * (1 - smooth(rpx, 12, 40)); if (a < .01 || !onScreen(sp[0], sp[1], 30)) return; const r = Math.max(7, rpx * 1.1); const gg = x.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], r); gg.addColorStop(0, col); gg.addColorStop(.35, col + "66"); gg.addColorStop(1, col + "00"); x.globalAlpha = a; x.fillStyle = gg; x.beginPath(); x.arc(sp[0], sp[1], r, 0, TAU); x.fill(); x.globalAlpha = 1; };
      const galA = rad => smooth(rad * s, 2.5, 10) * (1 - smooth(rad * s, M * 6, M * 14));
      [["andromeda", TX.and, .65, .42], ["triangulum", TX.tri, 1.2, .7], ["lmc", TX.dw, 0, .7], ["smc", TX.dw, .8, .6]].forEach(([id, img, rot, sq]) => {
        const o = deep(id), p = posOf(o), a = galA(o.rad); if (a < .01) return;
        texAt(img, p[0], p[1], o.rad, rot, sq, a);
        const sp = toS(...p); glow(sp, o.rad * s, id === "andromeda" ? "#FFE7C2" : "#CFE0FF");
        picks.push({ id, x: sp[0], y: sp[1], r: Math.max(8, o.rad * s * .6) });
        label(o.name, sp[0], sp[1] + Math.max(14, o.rad * s * sq + 12), smooth(o.rad * s, 1.6, 4) * (1 - smooth(o.rad * s, M * 6, M * 14)), id);
      });
      /* Milchstrasse */
      const MWR = 50000 * LY, aMW = galA(MWR);
      if (aMW > .01) {
        texAt(TX.mw, GC[0], GC[1], MWR, .4, 1, aMW);
      }
      { const sp = toS(...GC); glow(sp, MWR * s, "#FFE9C7");
        if (MWR * s > .6 && MWR * s < M * 14) { picks.push({ id: "milchstrasse", x: sp[0], y: sp[1], r: Math.max(8, MWR * s * .55) });
          label("Milchstrasse", sp[0], sp[1] + Math.max(16, MWR * s * .55 + 14), smooth(MWR * s, 1.5, 4) * (1 - smooth(MWR * s, M * 6, M * 14)), "milchstrasse", { big: MWR * s > 30 }); } }
      /* Sterne in der Umgebung */
      const aLS = smooth(4000 * LY * s, M * .25, M * .9) * (1 - smooth(4000 * LY * s, M * 25, M * 80)) * (1 - aMW * .6);
      if (aLS > .01) for (const p of LOCALSTARS) { const [sx, sy] = toS(p[0], p[1]); if (!onScreen(sx, sy, 3)) continue; x.globalAlpha = aLS * .8; x.fillStyle = p[2]; x.fillRect(sx, sy, p[3], p[3]); }
      x.globalAlpha = 1;
      D.DEEP.filter(o => o.size).forEach(o => {
        const p = posOf(o), [sx, sy] = toS(...p), dpx = o.d * s, a = smooth(dpx, 10, 40) * (1 - smooth(dpx, M * 8, M * 30));
        if (a < .01 || !onScreen(sx, sy, 30)) return;
        const r = o.size * .9; const gg = x.createRadialGradient(sx, sy, 0, sx, sy, r * 4); gg.addColorStop(0, o.color); gg.addColorStop(.25, o.color + "88"); gg.addColorStop(1, o.color + "00");
        x.globalAlpha = a; x.fillStyle = gg; x.beginPath(); x.arc(sx, sy, r * 4, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(sx, sy, r * .6, 0, TAU); x.fill(); x.globalAlpha = 1;
        picks.push({ id: o.id, x: sx, y: sy, r: r * 2 }); label(o.name, sx, sy + r * 2 + 12, a, o.id);
      });
      /* Oortsche Wolke */
      const aO = smooth(100000 * s, 25, 90) * (1 - smooth(2000 * s, M * .4, M * 1.5));
      if (aO > .01) { dots(OORT, aO * .55, "#BFE3FF", 1.2); const [ox, oy] = toS(0, 0); label("Oortsche Wolke", ox, oy - 60000 * s, aO, "oort", { color: "#BFE3FF" }); }
      /* Gürtel */
      const belt2 = (list, a, color) => { if (a <= .01) return; x.globalAlpha = a; x.fillStyle = color; for (const b of list) { const ang = b.ph + TAU * t / b.P, r = b.a + b.j * .2; const sx = W / 2 + ox + (r * Math.cos(ang) - cam.cx) * s, sy = H / 2 - (r * Math.sin(ang) - cam.cy) * s; if (sx < -3 || sx > W + 3 || sy < -3 || sy > H + 3) continue; x.fillRect(sx, sy, b.sz * 1.3, b.sz * 1.3); } x.globalAlpha = 1; };
      const aA = smooth(2.7 * s, 14, 40) * (1 - smooth(2.1 * s, M * 2, M * 6)); belt2(ASTER, aA * .8, "#B8AE9E");
      if (aA > .3) { const p = toS(0, 0); label("Asteroidengürtel", p[0] + 2.7 * s * .72, p[1] - 2.7 * s * .72, aA, "asteroiden", { color: "#D6CCBC" }); }
      const aK = smooth(40 * s, 12, 40) * (1 - smooth(30 * s, M * 2, M * 6)); belt2(KUIPER, aK * .65, "#9CC9E8");
      if (aK > .3) { const p = toS(0, 0); label("Kuipergürtel", p[0] - 44 * s * .7, p[1] + 44 * s * .72, aK, "kuiper", { color: "#B8DDF5" }); }
      /* Bahnen */
      const boost = sizeBoost();
      D.BODIES.forEach(b => {
        if (!b.a || b.r * s > 25) return; const a = smooth(b.a * s, 3, 16) * (1 - smooth(b.a * s, M * 6, M * 30)); if (a < .01) return;
        x.globalAlpha = a * (b.id === sel ? .85 : b.small ? .3 : .42); x.strokeStyle = b.id === sel ? "#FFE27A" : b.comet ? "#9ED9FF" : "#8EA2FF"; x.lineWidth = b.id === sel ? 1.6 : 1;
        if (b.small || b.comet) x.setLineDash([3, 5]);
        x.beginPath(); PATHS[b.id].forEach((p, i) => { const [sx, sy] = toS(p[0], p[1]); i ? x.lineTo(sx, sy) : x.moveTo(sx, sy); }); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      });
      /* Monde-Bahnen */
      D.MOONS.forEach(m => { const a = smooth(m.a * s, 10, 30) * (1 - smooth(m.r * s, 20, 60)) * (1 - smooth(BMAP[m.host].r * s, M * .2, M * .35)); if (a < .01) return; const h = where(m.host, t), [hx, hy] = toS(...h); x.globalAlpha = a * .35; x.strokeStyle = "#C7D2FE"; x.beginPath(); x.arc(hx, hy, m.a * s, 0, TAU); x.stroke(); x.globalAlpha = 1; });
      /* Heliopause + Voyager */
      const aH = smooth(120 * s, 30, 80) * (1 - smooth(120 * s, M * 3, M * 8));
      if (aH > .01) { const [hx, hy] = toS(0, 0); x.globalAlpha = aH * .35; x.strokeStyle = "#FDBA74"; x.setLineDash([2, 6]); x.beginPath(); x.arc(hx, hy, 120 * s, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; label("Grenze des Sonnenwinds", hx, hy + 120 * s + 14, aH * .9, null, { color: "#FDBA74" }); }
      const vo = deep("voyager"), aV = smooth(vo.d * s, 25, 70) * (1 - smooth(vo.d * s, M * 4, M * 12));
      if (aV > .01) { const [vx, vy] = toS(...posOf(vo)); x.globalAlpha = aV; x.fillStyle = "#E5E7EB"; x.fillRect(vx - 4, vy - 1.5, 8, 3); x.beginPath(); x.arc(vx, vy - 4, 4, Math.PI, 0); x.fill(); x.globalAlpha = 1; picks.push({ id: "voyager", x: vx, y: vy, r: 8 }); label("Voyager 1", vx, vy + 16, aV, "voyager"); }
      /* Sonne, Planeten, Monde */
      const sunA = 1 - smooth(30 * s, .05, .02); // bleibt sichtbar
      const sysA = smooth(30 * s, 1.2, 4);
      D.BODIES.forEach(b => {
        const p = bodyPos(b, t), [sx, sy] = toS(p[0], p[1]);
        let R = Math.max(b.r * s, b.minPx * (b.id === "sonne" ? 1 + 4 * clamp((L10(s) - 1) / 4, 0, 1) : boost));
        let a = b.a ? smooth(b.a * s, 3, 16) : sysA; if (b.id === "sonne") a = Math.max(sysA, sunA * 0);
        if (trip && (b.id === trip.id || b.id === trip.from)) { a = 1; R = Math.max(R, 6); }
        if (a < .02 || !onScreen(sx, sy, R * 4 + 40)) return;
        x.globalAlpha = a;
        if (b.comet) {
          const r = Math.hypot(p[0], p[1]), len = clamp(9 / r, 0, 3) * Math.max(20, s * .6), ang = Math.atan2(p[1], p[0]);
          if (len > 2) { const tx = sx + Math.cos(ang) * len, ty = sy - Math.sin(ang) * len, gg = x.createLinearGradient(sx, sy, tx, ty); gg.addColorStop(0, "rgba(190,231,255,.8)"); gg.addColorStop(1, "rgba(190,231,255,0)"); x.strokeStyle = gg; x.lineWidth = R * 1.6 + 2; x.lineCap = "round"; x.beginPath(); x.moveTo(sx, sy); x.lineTo(tx, ty); x.stroke(); }
          x.fillStyle = "#E0F4FF"; x.beginPath(); x.arc(sx, sy, R, 0, TAU); x.fill();
        } else drawBody(x, b.id, sx, sy, R, Math.atan2(-p[1], -p[0]), b.color, t);
        x.globalAlpha = 1;
        picks.push({ id: b.id, x: sx, y: sy, r: R + 4 });
        if (b.id === sel && R < 60) { x.strokeStyle = "#FFE27A"; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy, R + 6 + Math.sin(now / 250) * 1.5, 0, TAU); x.stroke(); }
        if (R < M * .3) label(b.name, sx, sy + R + (b.rings ? R * .5 : 0) + 15, a * (b.small ? smooth(b.a * s, 25, 60) : 1), b.id);
      });
      D.MOONS.forEach(m => {
        const tr = trip && (m.id === trip.id || m.id === trip.from);
        const a = tr ? 1 : smooth(m.a * s, 10, 30); if (a < .02) return;
        const p = where(m.id, t), [sx, sy] = toS(...p), R = Math.max(m.r * s, m.minPx * boost * .7, tr ? 5 : 0);
        if (!onScreen(sx, sy, R + 30)) return;
        x.globalAlpha = a; drawBody(x, m.id, sx, sy, R, Math.atan2(-p[1], -p[0]), m.color, t); x.globalAlpha = 1;
        picks.push({ id: m.id, x: sx, y: sy, r: R + 4 });
        if (m.id === sel && R < 60) { x.strokeStyle = "#FFE27A"; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy, R + 5, 0, TAU); x.stroke(); }
        if (m.id === "mond" && (sel === "mond" || follow === "mond") && R >= 22 && !(trip && trip.stage < 2)) baseMark(sx, sy, R, now);
        if (R < M * .3) label(m.name, sx, sy + R + 13, a * smooth(m.a * s, 25, 50), m.id);
      });
      /* Reise-Markierungen START / ZIEL */
      if (trip && trip.stage >= 1 && trip.stage !== 2) {
        [[trip.from, "START"], [trip.id, "ZIEL"]].forEach(([id, lab]) => {
          if (!id) return; const o = D.byId(id); if (!o) return; const [mx, my] = toS(...where(id, t));
          const rr = Math.max(14, Math.min(60, (o.r || 0) * s + 12)), c = lab === "ZIEL" ? "#5EEAD4" : "rgba(94,234,212,.55)", k = rr * .45;
          x.strokeStyle = c; x.lineWidth = 2; x.beginPath();
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => { x.moveTo(mx + dx * rr, my + dy * (rr - k)); x.lineTo(mx + dx * rr, my + dy * rr); x.lineTo(mx + dx * (rr - k), my + dy * rr); });
          x.stroke();
          x.font = "700 12px ui-monospace, Menlo, monospace"; x.textAlign = "center"; x.fillStyle = c; x.fillText(`${lab} · ${o.name.toUpperCase()}`, mx, my - rr - 8); x.textAlign = "left";
        });
      }
      /* «Du bist hier» */
      const here = smooth(30 * s, 3, .4);
      if (here > .02) {
        const [hx, hy] = toS(0, 0), pulse = (now / 1200) % 1;
        x.globalAlpha = here * (1 - pulse); x.strokeStyle = "#FFE27A"; x.lineWidth = 2; x.beginPath(); x.arc(hx, hy, 6 + pulse * 18, 0, TAU); x.stroke();
        x.globalAlpha = here; x.fillStyle = "#FFE27A"; x.beginPath(); x.arc(hx, hy, 3.5, 0, TAU); x.fill(); x.globalAlpha = 1;
        label("Du bist hier", hx, hy - 24, here, null, { color: "#FFE27A" });
      }
    }

    function info() {
      const z = L10(viewW()); let li = 0, bd = 1e9;
      D.LEVELS.forEach((L, i) => { const d = Math.abs(L10(L.w) - z); if (d < bd) { bd = d; li = i; } });
      const t = T();
      return { z, zMin: Z_MIN, zMax: Z_MAX, level: li, selNear: sel ? Math.abs(L10(fitWidth(sel)) - z) < .9 : false, year: Math.floor(t) + 1, frac: t - Math.floor(t), speed, follow, sel, viewW: viewW() };
    }

    let drawT = null;   // Zeitpunkt des zuletzt gezeichneten Bildes: schnelle Planeten stehen sonst woanders
    function screenOf(id) { const o = D.byId(id); if (!o) return null; const p = where(id, drawT), q = toS(p[0], p[1]); const R = Math.max((o.r || 0) * cam.s, (o.minPx || 3) * sizeBoost() * (o.host ? .7 : 1)); return { x: q[0], y: q[1], r: R }; }
    requestAnimationFrame(frame);
    return {
      goLevel, focus,
      select(id) { sel = id; },
      screen: screenOf,
      setShift(px) { oxT = px; },
      setTurbo(f) { turbo = f || 1; },
      unselect() { sel = null; },
      setZ(z) { anim = null; setViewW(Math.pow(10, clamp(z, Z_MIN, Z_MAX))); },
      zoomBy(f) { zoomAt(W / 2 + ox, H / 2, f); },
      setSpeed(k) { speed = k; if (k === 1) simT = null; },
      intro() { follow = "erde"; const p = where("erde"); cam.cx = p[0]; cam.cy = p[1]; setViewW(0.01); setTimeout(() => goLevel(1, 3800), 900); },
      levelZ: i => L10(D.LEVELS[i].w),
      info, resize,
      travelling: () => !!trip,
      destroy() { running = false; window.removeEventListener("resize", resize); }
    };
  }

  window.AL_SOLAR = { create };
})();
