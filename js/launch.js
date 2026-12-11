/* =====================================================================
   Astrolab · Raketenstart (Canvas, realistisch, ca. 38 s, überspringbar)
   AL_LAUNCH.run(host, { avatar, outfit, sound, onDone })
   Ablauf: Startrampe im Morgenlicht → Blick durchs Kapselfenster → Countdown 10…0
           → Zündung → Abheben → durch die Wolken → schneller als der Schall
           → Brennschluss + Stufentrennung → Rettungsturm ab → Kapsel trennt sich
           → Anflug und Andocken an der Raumstation → Rauszoomen bis zur ganzen Erde
   ===================================================================== */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t = clamp(t, 0, 1), t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const mix = (c1, c2, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`; };

  /* ---------- Rakete (SVG → Bild). Teile in SVG-Einheiten (y): Turm 0–102, Kapsel 102–210, Servicemodul 210–262, Stufe 2 262–470, Stufe 1 470–1000 ---------- */
  const PART = { tower: [0, 102], capsule: [102, 262], stage2: [262, 470], stage1: [470, 1000] };
  function rocketSvg(avatar, outfit) {
    const A = window.AL_ASTRO, inner = A.svg(avatar, outfit || {}, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    const logo = window.AL_LOGO ? window.AL_LOGO.mark({ still: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "") : "";
    const band = (y, h, c) => `<rect x="58" y="${y}" width="84" height="${h}" fill="${c || "#0F172A"}"/>`;
    const panel = (y) => `<line x1="58" y1="${y}" x2="142" y2="${y}" stroke="#94A3B8" stroke-width=".8" opacity=".55"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 1000" width="800" height="4000">
  <defs>
    <linearGradient id="cy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C8594"/><stop offset=".14" stop-color="#E9EDF2"/><stop offset=".34" stop-color="#FFFFFF"/><stop offset=".72" stop-color="#C3CAD4"/><stop offset="1" stop-color="#4B5563"/></linearGradient>
    <linearGradient id="cyd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B0F19"/><stop offset=".3" stop-color="#3A4252"/><stop offset=".5" stop-color="#252B36"/><stop offset="1" stop-color="#05070C"/></linearGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E97A4"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#CDD3DB"/><stop offset="1" stop-color="#5B6472"/></linearGradient>
    <linearGradient id="dk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111827"/><stop offset=".35" stop-color="#4B5563"/><stop offset="1" stop-color="#0B0F19"/></linearGradient>
    <linearGradient id="noz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3B2F2A"/><stop offset=".35" stop-color="#A16207"/><stop offset=".55" stop-color="#78350F"/><stop offset="1" stop-color="#1C1917"/></linearGradient>
    <linearGradient id="frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0F2FE" stop-opacity=".0"/><stop offset=".5" stop-color="#E0F2FE" stop-opacity=".35"/><stop offset="1" stop-color="#E0F2FE" stop-opacity="0"/></linearGradient>
    <radialGradient id="glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".4"/><stop offset=".5" stop-color="#93C5FD" stop-opacity=".08"/><stop offset="1" stop-color="#1E3A8A" stop-opacity=".35"/></radialGradient>
    <clipPath id="win"><circle cx="100" cy="158" r="21"/></clipPath>
  </defs>
  <!-- Rettungsturm -->
  <path d="M100 2 L100 24" stroke="#6B7280" stroke-width="2.4"/><path d="M95 24 L105 24 L108 34 L92 34Z" fill="#B91C1C"/>
  <path d="M93 34 L107 34 L109 72 L91 72Z" fill="url(#dk)"/><path d="M91 46 L86 52 M109 46 L114 52" stroke="#374151" stroke-width="2.5"/>
  <path d="M91 72 L80 102 M109 72 L120 102 M95 72 L88 102 M105 72 L112 102" stroke="#A1A1AA" stroke-width="2.2"/>
  <!-- Kapsel -->
  <path d="M82 102 L118 102 L142 204 L58 204Z" fill="url(#cap)" stroke="#5B6472" stroke-width="1.4"/>
  <path d="M84 112 L116 112 M70 176 L130 176" stroke="#94A3B8" stroke-width=".8" opacity=".7"/>
  <circle cx="100" cy="158" r="26" fill="#475569" stroke="#1F2937" stroke-width="2"/><circle cx="100" cy="158" r="21" fill="#0B1220"/>
  <g clip-path="url(#win)"><rect x="79" y="137" width="42" height="42" fill="#1E293B"/><rect x="79" y="168" width="42" height="11" fill="#334155"/>
    <svg x="70" y="131" width="60" height="60" viewBox="58 22 84 84">${inner}</svg></g>
  <circle cx="100" cy="158" r="21" fill="url(#glass)"/><path d="M86 148 Q90 140 99 138" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 23.5).toFixed(1)}" cy="${(158 + Math.sin(a) * 23.5).toFixed(1)}" r="1.2" fill="#CBD5E1"/>`; }).join("")}
  <rect x="56" y="204" width="88" height="7" fill="#3F2A1D"/>
  <!-- Servicemodul -->
  <rect x="58" y="211" width="84" height="51" fill="url(#cy)" stroke="#6B7280" stroke-width="1"/><rect x="58" y="226" width="84" height="20" fill="#C9A227" opacity=".55"/><rect x="58" y="226" width="84" height="20" fill="url(#cy)" opacity=".35"/>
  <!-- Zweite Stufe -->
  <rect x="58" y="262" width="84" height="208" fill="url(#cy)" stroke="#6B7280" stroke-width="1.1"/>${panel(300)}${panel(360)}${panel(420)}
  <svg x="66" y="282" width="68" height="68" viewBox="0 0 120 120">${logo}</svg>
  <g transform="translate(92 365)"><rect width="16" height="16" rx="1.5" fill="#DC2626"/><rect x="6.5" y="3" width="3" height="10" fill="#fff"/><rect x="3" y="6.5" width="10" height="3" fill="#fff"/></g>
  ${band(440, 30, "url(#cyd)")}
  <!-- Erste Stufe -->
  <rect x="58" y="470" width="84" height="480" fill="url(#cy)" stroke="#6B7280" stroke-width="1.1"/>
  ${band(470, 16, "url(#cyd)")}${band(880, 70, "url(#cyd)")}${[520, 600, 680, 760, 840].map(panel).join("")}
  <rect x="58" y="500" width="84" height="360" fill="url(#frost)" class="frost"/>
  <text x="0" y="0" transform="translate(113 515) rotate(90)" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="38" letter-spacing="8" fill="#0F172A">ASTROLAB</text>
  <path d="M58 840 L44 950 L58 950Z M142 840 L156 950 L142 950Z" fill="#1F2937"/>
  <!-- Triebwerke -->
  <path d="M62 950 L138 950 L134 962 L66 962Z" fill="#27272A"/>
  <path d="M68 962 L86 962 L91 996 L63 996Z" fill="url(#noz)"/><path d="M91 962 L109 962 L114 999 L86 999Z" fill="url(#noz)"/><path d="M114 962 L132 962 L137 996 L109 996Z" fill="url(#noz)"/>
</svg>`;
  }
  /* ---------- Raumstation (ohne Fremdbilder, damit sie als Bild geladen werden kann) ---------- */
  function stationSvg() {
    const wing = (x, y, w, h, flip) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${h}" fill="url(#pv)" stroke="#C9A227" stroke-width="2"/>${Array.from({ length: Math.floor(h / 16) }, (_, i) => `<line x1="0" y1="${(i + 1) * 16}" x2="${w}" y2="${(i + 1) * 16}" stroke="#C9A227" stroke-width=".8" opacity=".6"/>`).join("")}<line x1="${w / 2}" y1="0" x2="${w / 2}" y2="${h}" stroke="#E5E7EB" stroke-width="3"/><rect x="0" y="0" width="${w}" height="${h}" fill="url(#pvs)"/></g>`;
    const mod = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2.6}" fill="url(#mod)" stroke="#475569" stroke-width="1.6"/>${Array.from({ length: Math.floor(w / 22) }, (_, i) => `<line x1="${x + 11 + i * 22}" y1="${y + 3}" x2="${x + 11 + i * 22}" y2="${y + h - 3}" stroke="#94A3B8" stroke-width=".8" opacity=".6"/>`).join("")}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="2000" height="1040">
  <defs>
    <linearGradient id="pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B5BA9"/><stop offset=".5" stop-color="#1E3A8A"/><stop offset="1" stop-color="#0B1B48"/></linearGradient>
    <linearGradient id="pvs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="mod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4BCC8"/><stop offset=".22" stop-color="#F4F6F9"/><stop offset=".55" stop-color="#D3D8DF"/><stop offset="1" stop-color="#4E5868"/></linearGradient>
    <linearGradient id="tr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5E7EB"/><stop offset="1" stop-color="#6B7280"/></linearGradient>
  </defs>
  ${[[60, 40], [60, 300], [190, 40], [190, 300], [700, 40], [700, 300], [830, 40], [830, 300]].map(([x, y]) => wing(x, y, 110, 180)).join("")}
  <rect x="40" y="246" width="920" height="28" fill="url(#tr)" stroke="#475569" stroke-width="1.5"/>${Array.from({ length: 46 }, (_, i) => `<path d="M${40 + i * 20} 246 L${60 + i * 20} 274" stroke="#6B7280" stroke-width="1.2"/>`).join("")}
  <path d="M300 274 L340 274 L360 420 L320 420Z M700 274 L660 274 L640 420 L680 420Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.5"/>
  ${mod(330, 210, 160, 54)}${mod(510, 210, 160, 54)}${mod(470, 176, 60, 124)}
  ${mod(150, 214, 180, 46)}
  <!-- Andockstutzen links (hier dockt die Kapsel an) -->
  <rect x="112" y="220" width="40" height="34" rx="6" fill="url(#mod)" stroke="#475569" stroke-width="1.6"/><rect x="100" y="216" width="14" height="42" rx="3" fill="#9CA3AF" stroke="#374151" stroke-width="1.6"/>
  <circle cx="98" cy="237" r="4" fill="#22C55E"/>
  <path d="M500 176 L500 120 M486 120 Q500 140 514 120Z" stroke="#CBD5E1" stroke-width="3" fill="#E5E7EB"/>
</svg>`;
  }
  const svgImg = s => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });
  const loadImg = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });

  /* ---------- Erde aus der echten Karte, in kleinen Häppchen berechnet (damit nichts ruckelt) ----------
     Zeichnet eine Kugel (Mitte cx/cy, Radius r) in eine Leinwand w×h. lat0 kippt die Kugel, lon0 dreht sie. */
  let TEX = null;
  function texData(day, clouds) {
    if (TEX) return TEX;
    const TW = 2048, TH = 1024, tc = document.createElement("canvas"); tc.width = TW; tc.height = TH; const tg = tc.getContext("2d");
    tg.drawImage(day, 0, 0, TW, TH); const D = tg.getImageData(0, 0, TW, TH).data; let C = null;
    if (clouds) { tg.clearRect(0, 0, TW, TH); tg.drawImage(clouds, 0, 0, TW, TH); C = tg.getImageData(0, 0, TW, TH).data; }
    return (TEX = { D, C, TW, TH });
  }
  function sphereJob(day, clouds, w, h, cx, cy, r, lat0, lon0, done) {
    const T = texData(day, clouds), { D, C, TW, TH } = T;
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), im = g.createImageData(w, h), o = im.data;
    const cl = Math.cos(lat0), sl = Math.sin(lat0), L = [-.62, .38, .69], Ln = Math.hypot(...L);
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h, Math.ceil(cy + r));
    let py = y0;
    const step = () => {
      const tEnd = performance.now() + 10;
      for (; py < y1 && performance.now() < tEnd; py++) {
        const ny = (cy - py - .5) / r; if (Math.abs(ny) > 1) continue;
        const half = Math.sqrt(1 - ny * ny) * r, xa = Math.max(0, Math.floor(cx - half)), xb = Math.min(w, Math.ceil(cx + half));
        for (let px = xa; px < xb; px++) {
          const nx = (px + .5 - cx) / r, d = nx * nx + ny * ny; if (d > 1) continue;
          const nz = Math.sqrt(1 - d), yy = ny * cl + nz * sl, zz = -ny * sl + nz * cl;
          const lat = Math.asin(clamp(yy, -1, 1)), lon = Math.atan2(nx, zz) + lon0;
          const u = ((lon / (2 * Math.PI) + .5) % 1 + 1) % 1, v = .5 - lat / Math.PI;
          const ti = ((Math.min(TH - 1, (v * TH) | 0)) * TW + ((u * TW) | 0)) * 4;
          let rr = D[ti], gg = D[ti + 1], bb = D[ti + 2];
          if (C) { const k = C[ti] / 255 * .9; rr += (255 - rr) * k; gg += (255 - gg) * k; bb += (255 - bb) * k; }
          const lit = (nx * L[0] + ny * L[1] + nz * L[2]) / Ln, sh = clamp((lit + .12) / .5, 0, 1) * .97 + .03, rim = Math.pow(1 - nz, 3);
          const i = (py * w + px) * 4, edge = clamp((1 - Math.sqrt(d)) * r, 0, 1);
          o[i] = clamp(rr * sh + 70 * rim * sh, 0, 255); o[i + 1] = clamp(gg * sh + 140 * rim * sh, 0, 255); o[i + 2] = clamp(bb * sh + 255 * rim * sh, 0, 255); o[i + 3] = 255 * edge;
        }
      }
      if (py < y1) setTimeout(step, 0); else { g.putImageData(im, 0, 0); done(c); }
    };
    setTimeout(step, 0);
  }

  async function run(host, o) {
    o = o || {};
    host.innerHTML = `<div class="lx"><canvas></canvas><div class="lx-hud" id="lxhud"></div><div class="lx-count" id="lxc"></div><div class="lx-txt"></div><div class="lx-sub"></div><button class="btn small lx-skip" type="button">Überspringen ⏭</button></div>`;
    const cv = host.querySelector("canvas"), x = cv.getContext("2d"), txt = host.querySelector(".lx-txt"), sub = host.querySelector(".lx-sub"), cnt = host.querySelector("#lxc"), hud = host.querySelector("#lxhud");
    let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    size(); addEventListener("resize", size);
    const [rk, st, day, clouds] = await Promise.all([svgImg(rocketSvg(o.avatar, o.outfit)), svgImg(stationSvg()), loadImg("tex/2k_earth_daymap.jpg"), loadImg("tex/2k_earth_clouds.jpg")]);
    let done = false, gLimb = null, gFull = null, band2 = null, band3 = null, bandW = 0, bandH = 0;
    const finish = () => { if (done) return; done = true; removeEventListener("resize", size); o.onDone && o.onDone(); };
    host.querySelector(".lx-skip").onclick = finish;
    // Erdkugeln im Hintergrund berechnen, während der Countdown läuft
    const L2 = () => { const er = W * 2.6; return [W * .5, H + er - H * .30, er]; }, L3 = () => { const er = W * 2.2; return [W * .6, H + er - H * .26, er]; };
    if (day) setTimeout(() => { try {
      bandW = W; bandH = H;
      sphereJob(day, clouds, W, H, ...L2(), -1.05, .35, c => { band2 = c;
        sphereJob(day, clouds, W, H, ...L3(), -1.05, .55, c2 => { band3 = c2;
          sphereJob(day, clouds, 1200, 1200, 600, 600, 600, .35, .25, c3 => { gFull = c3; }); }); });
    } catch (e) { } }, 400);

    const R = Math.random, smoke = [], vapor = [], puffs = [];
    const clouds2 = Array.from({ length: 34 }, () => ({ x: (R() - .5) * 5200, y: -5200 - R() * 4600, w: 400 + R() * 900, a: .55 + R() * .35 }));
    const stars = Array.from({ length: 260 }, () => [R(), R(), R()]);
    const ridge = (n, seed) => Array.from({ length: n }, (_, i) => [i / (n - 1), .3 + .7 * Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * .6 + seed * 2))]);
    const alps = ridge(36, 1), hills = ridge(28, 4);
    let t0 = performance.now(), last = t0;
    const said = {};
    const say = (k, a, b) => { if (said[k]) return; said[k] = 1; txt.textContent = a; sub.textContent = b || ""; txt.classList.remove("on"); void txt.offsetWidth; txt.classList.add("on"); };
    const hudLine = (k, s) => { if (said["h" + k]) return; said["h" + k] = 1; const d = document.createElement("div"); d.textContent = s; hud.appendChild(d); while (hud.children.length > 5) hud.firstChild.remove(); };
    const snd = n => o.sound && o.sound(n), once = (k, f) => { if (!said["o_" + k]) { said["o_" + k] = 1; f(); } };

    /* Zeitplan (Sekunden) */
    const T_CD = 5.2, T_IGN = 11.6, T_LIFT = 13.2, T_SPACE = 21, T_MECO = 22, T_SEP = 22.4, T_S2 = 23.1, T_TWR = 23.9, T_CAP = 25.6, T_DOCK = 27, T_CONTACT = 31.6, T_ZOOM = 33, T_END = 38.2;
    const altAt = t => { const d = Math.max(0, t - T_LIFT); return 55 * d * d + 34 * d * d * d; };

    /* ---- Raketenteile zeichnen (Achse nach oben = -y lokal). off = Verschiebung entlang der Achse je Teil ---- */
    function drawRocket(cx, cy, s, ang, show, off, flames) {
      // cx, cy = Fuss der Rakete am Bildschirm (vor Drehung); s = Pixel pro SVG-Einheit
      x.save(); x.translate(cx, cy); x.rotate(ang);
      const part = (k, dy, rot) => { const [a, b] = PART[k]; x.save(); x.translate(0, -1000 * s + a * s + (dy || 0) * s); if (rot) { const mid = (b - a) / 2 * s; x.translate(0, mid); x.rotate(rot); x.translate(0, -mid); } x.drawImage(rk, 0, a * 4, 800, (b - a) * 4, -100 * s, 0, 200 * s, (b - a) * s); x.restore(); };
      // Flammen zuerst (hinter der Rakete)
      flames.forEach(f => flame(0, (-1000 + f.y) * s + (f.dy || 0) * s, f.w * s, f.len * s, f.blue, f.vac));
      if (show.stage1) part("stage1", off.stage1, off.r1);
      if (show.stage2) part("stage2", off.stage2, off.r2);
      if (show.capsule) part("capsule", off.capsule);
      if (show.tower) part("tower", off.tower, off.rt);
      x.restore();
    }
    function flame(fx, fy, fw, len, blue, vac) {
      const L = len * (0.92 + R() * .16), g = x.createLinearGradient(0, fy, 0, fy + L);
      if (blue) { g.addColorStop(0, "rgba(224,242,254,1)"); g.addColorStop(.15, "rgba(147,197,253,.9)"); g.addColorStop(.6, "rgba(59,130,246,.35)"); g.addColorStop(1, "rgba(59,130,246,0)"); }
      else { g.addColorStop(0, "rgba(255,255,235,1)"); g.addColorStop(.12, "rgba(255,226,140,.98)"); g.addColorStop(.45, "rgba(255,140,50,.7)"); g.addColorStop(1, "rgba(255,80,20,0)"); }
      const spread = vac ? 2.4 : 1.35;
      x.fillStyle = g; x.beginPath(); x.moveTo(fx - fw, fy); x.quadraticCurveTo(fx - fw * spread, fy + L * .45, fx, fy + L); x.quadraticCurveTo(fx + fw * spread, fy + L * .45, fx + fw, fy); x.fill();
      if (!vac) { x.fillStyle = "rgba(255,255,255,.8)"; for (let k = 1; k < 5; k++) { const yy = fy + L * k * .13, d = fw * .32 * (1 - k * .15); x.beginPath(); x.moveTo(fx, yy - d); x.lineTo(fx + d * .6, yy); x.lineTo(fx, yy + d); x.lineTo(fx - d * .6, yy); x.fill(); } }
      const lg = x.createRadialGradient(fx, fy + L * .15, 0, fx, fy + L * .15, L); lg.addColorStop(0, blue ? "rgba(147,197,253,.35)" : "rgba(255,170,60,.45)"); lg.addColorStop(1, "rgba(255,140,40,0)");
      x.fillStyle = lg; x.fillRect(fx - L, fy - L * .7, L * 2, L * 2);
    }
    const drawStars = (a, drift) => { x.fillStyle = "#fff"; for (const s of stars) { x.globalAlpha = a * (.25 + s[2] * .75); x.fillRect(s[0] * W, ((s[1] * H + drift) % H + H) % H, s[2] > .9 ? 2 : 1.3, s[2] > .9 ? 2 : 1.3); } x.globalAlpha = 1; };
    const drawLimb = (glob, cx, cy, r, band) => {
      const ag = x.createRadialGradient(cx, cy, r * .985, cx, cy, r * 1.05); ag.addColorStop(0, "rgba(96,165,250,.95)"); ag.addColorStop(.35, "rgba(125,211,252,.5)"); ag.addColorStop(1, "rgba(125,211,252,0)");
      x.fillStyle = ag; x.beginPath(); x.arc(cx, cy, r * 1.05, 0, Math.PI * 2); x.fill();
      if (band) x.drawImage(band, 0, 0, W, H);
      else if (glob) x.drawImage(glob, cx - r, cy - r, r * 2, r * 2);
      else { const eg = x.createLinearGradient(0, cy - r, 0, cy - r + H * .4); eg.addColorStop(0, "#3B82F6"); eg.addColorStop(1, "#0B2A5B"); x.fillStyle = eg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
    };
    const sun = (sx, sy, k) => { const g = x.createRadialGradient(sx, sy, 0, sx, sy, 220 * k); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.08, "rgba(255,248,220,.95)"); g.addColorStop(.3, "rgba(255,220,150,.25)"); g.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g; x.fillRect(sx - 240 * k, sy - 240 * k, 480 * k, 480 * k); };

    function frame(now) {
      if (done) return;
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
      if (t > T_END) return finish();
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = Math.min(W / 700, H / 1450);

      /* ====================== Szene 1: Startrampe bis hoch in den Himmel ====================== */
      if (t < T_SPACE) {
        const alt = altAt(t);
        // Kamera: weit → Fenster → zurück → Countdown-Totale → Rakete verfolgen
        const zWin = ease(seg(t, 2.2, 3.4)) * (1 - ease(seg(t, 4.6, 6.2)));
        let scale = lerp(base * lerp(.72, .82, seg(t, 0, 2.2)), base * 8.5, zWin);
        if (t > 6.2) scale = base * lerp(.82, .95, seg(t, 6.2, T_LIFT));
        if (t > T_LIFT) scale = base * lerp(.95, .55, ease(seg(alt, 0, 9000)));
        let focus = lerp(-520, -842, zWin);
        if (t > T_LIFT) focus = -520 - Math.max(0, alt - 250);
        const shake = (t > T_IGN ? 1 : 0) * (t < T_LIFT + 3 ? 6 * (1 - seg(t, T_LIFT, T_LIFT + 3)) : 0) + (t > 16.3 && t < 17.6 ? 4 : 0);
        const ox = (R() - .5) * shake, oy = (R() - .5) * shake;
        const toS = (wx, wy) => [W / 2 + wx * scale + ox, H * .55 + (wy - focus) * scale + oy];
        const h = clamp(alt / 16000, 0, 1);
        // Himmel (Morgendämmerung → Weltall)
        const g = x.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, mix("#1B2A5C", "#000003", h)); g.addColorStop(.5, mix("#6D5A8F", "#02040E", h)); g.addColorStop(.8, mix("#F09A6B", "#050A20", h)); g.addColorStop(1, mix("#FFD6A0", "#081030", h));
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        drawStars(clamp((alt - 5000) / 7000, 0, 1) * .9 + .1 * (1 - h) * .3, alt * .01);
        const [, gy] = toS(0, 0);
        // Sonne geht auf (links)
        if (gy < H * 2.5) { const [sx, sy] = toS(-2600, -60); sun(sx, sy, 1.2); }
        // Alpen-Silhouette in der Ferne
        if (gy < H + 600) {
          const hz = gy - 70 * scale * 3;
          x.fillStyle = "#3B3F6B"; x.beginPath(); x.moveTo(0, hz); alps.forEach(([u, v]) => x.lineTo(u * W, hz - v * 120 * Math.max(.4, scale / base))); x.lineTo(W, gy + 2000); x.lineTo(0, gy + 2000); x.fill();
          x.fillStyle = "rgba(255,240,230,.55)"; alps.forEach(([u, v], i) => { if (v > .75 && i % 2) { const px = u * W, py = hz - v * 120 * Math.max(.4, scale / base); x.beginPath(); x.moveTo(px, py); x.lineTo(px - 12, py + 14); x.lineTo(px + 12, py + 14); x.fill(); } });
          x.fillStyle = "#262A4A"; x.beginPath(); x.moveTo(0, gy - 30 * scale); hills.forEach(([u, v]) => x.lineTo(u * W, gy - (20 + v * 60) * scale * 2)); x.lineTo(W, gy + 2000); x.lineTo(0, gy + 2000); x.fill();
          x.fillStyle = "#1C2036"; x.fillRect(0, gy, W, H + 3000);
          // Startplatz: Beton, Flammengraben, Blitzableiter, Flutlicht
          const [p0] = toS(-480, 0), [p1] = toS(480, 0); x.fillStyle = "#5B5E6B"; x.fillRect(p0, gy - 4 * scale, p1 - p0, 34 * scale); x.fillStyle = "#2B2D36"; const [f0] = toS(-110, 0), [f1] = toS(110, 0); x.fillRect(f0, gy, f1 - f0, 40 * scale);
          [[-880, 900], [880, 900], [-1500, 520], [1500, 520]].forEach(([wx, hh]) => { const [a, b] = toS(wx, 0), [, c] = toS(wx, -hh); x.strokeStyle = "#4B5563"; x.lineWidth = Math.max(1, 5 * scale); x.beginPath(); x.moveTo(a, b); x.lineTo(a, c); x.stroke(); x.fillStyle = "#FDE68A"; x.beginPath(); x.arc(a, c, Math.max(2, 9 * scale), 0, Math.PI * 2); x.fill(); const lg = x.createRadialGradient(a, c, 0, a, c, 160 * scale); lg.addColorStop(0, "rgba(253,230,138,.35)"); lg.addColorStop(1, "rgba(253,230,138,0)"); x.fillStyle = lg; x.fillRect(a - 160 * scale, c - 160 * scale, 320 * scale, 320 * scale); });
          // Startturm mit Gitter
          const [tx0, ty0] = toS(-250, -1040), [tx1] = toS(-150, 0);
          x.strokeStyle = "#8B1E1E"; x.lineWidth = Math.max(1, 6 * scale); x.strokeRect(tx0, ty0, tx1 - tx0, gy - ty0);
          x.lineWidth = Math.max(.6, 2.6 * scale); x.beginPath();
          for (let yy = 0; yy < 22; yy++) { const y0 = -yy * 47, y1 = -(yy + 1) * 47; let [a1, b1] = toS(-250, y0), [a2, b2] = toS(-150, y1); x.moveTo(a1, b1); x.lineTo(a2, b2); [a1, b1] = toS(-150, y0); [a2, b2] = toS(-250, y1); x.moveTo(a1, b1); x.lineTo(a2, b2); }
          x.stroke();
          // Zugangsarme schwenken bei T–6 weg
          const arm = ease(seg(t, T_CD + 3, T_CD + 4.6));
          [[-842 + 30, 0], [-560, .25]].forEach(([ay, d]) => { const k = clamp(arm * 1.3 - d, 0, 1), ang = k * 1.25, len = 100; const [a0, b0] = toS(-150, ay); x.strokeStyle = "#A1A1AA"; x.lineWidth = Math.max(1, 16 * scale); x.beginPath(); x.moveTo(a0, b0); x.lineTo(a0 + Math.cos(ang) * len * scale, b0 - Math.sin(ang) * len * scale); x.stroke(); });
          const [lx, ly] = toS(-200, -1060); x.fillStyle = t % 1 < .5 ? "#EF4444" : "#7F1D1D"; x.beginPath(); x.arc(lx, ly, Math.max(2, 8 * scale), 0, Math.PI * 2); x.fill();
        }
        // Wolkendecke
        for (const c of clouds2) { const [cx, cy] = toS(c.x, c.y); if (cy < -300 || cy > H + 300) continue; const w = c.w * scale * 1.3, cg = x.createRadialGradient(cx, cy, 0, cx, cy, w); cg.addColorStop(0, `rgba(255,244,236,${c.a})`); cg.addColorStop(1, "rgba(255,244,236,0)"); x.fillStyle = cg; x.beginPath(); x.ellipse(cx, cy, w, w * .26, 0, 0, Math.PI * 2); x.fill(); }
        // Dampf (tiefkalter Treibstoff verdampft) bis zum Start
        if (t < T_LIFT + .5 && vapor.length < 160) for (let i = 0; i < 2; i++) { const side = R() < .5 ? -1 : 1; vapor.push({ x: side * 44, y: -480 - R() * 380, vx: side * (10 + R() * 30), vy: 35 + R() * 25, r: 8 + R() * 10, life: 0 }); }
        for (let i = vapor.length - 1; i >= 0; i--) { const p = vapor[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 14 * dt; if (p.life > 3) vapor.splice(i, 1); }
        for (const p of vapor) { const [cx, cy] = toS(p.x, p.y - alt); const r = p.r * scale, a = .35 * (1 - p.life / 3); const vg = x.createRadialGradient(cx, cy, 0, cx, cy, r); vg.addColorStop(0, `rgba(240,246,255,${a})`); vg.addColorStop(1, "rgba(240,246,255,0)"); x.fillStyle = vg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
        // Rauch der Triebwerke
        const engine = t > T_IGN;
        if (engine && alt < 2400 && smoke.length < 650) for (let i = 0; i < 9; i++) { const side = R() < .5 ? -1 : 1, low = alt < 60; smoke.push({ x: side * (30 + R() * 70), y: -alt + 20, vx: side * (low ? 260 + R() * 620 : 40 + R() * 120), vy: low ? -30 - R() * 50 : 120 + R() * 80, r: 30 + R() * 34, life: 0, hot: 1 }); }
        for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .983; p.vy -= 8 * dt; p.r += 80 * dt; if (p.life > 8) smoke.splice(i, 1); }
        for (const p of smoke) { const [cx, cy] = toS(p.x, p.y); const r = p.r * scale; if (cy - r > H || cy + r < 0) continue; const a = .8 * (1 - p.life / 8), hot = clamp(1 - p.life / 1, 0, 1); const sg = x.createRadialGradient(cx, cy, 0, cx, cy, r); sg.addColorStop(0, hot > .2 ? `rgba(255,${200 - hot * 60},${140 - hot * 90},${a})` : `rgba(${lerp(245, 200, h)},${lerp(238, 205, h)},${lerp(232, 215, h)},${a})`); sg.addColorStop(1, "rgba(230,230,235,0)"); x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
        // Rakete
        if (rk) {
          const [cx, cy] = toS(0, -alt);
          const fl = engine ? [{ y: 1000, w: 34 * (t < T_LIFT ? seg(t, T_IGN, T_IGN + .6) : 1) + (alt > 6000 ? 10 : 0), len: (t < T_LIFT ? 260 : 380) + clamp(alt / 30, 0, 520), blue: false, vac: alt > 9000 }] : [];
          drawRocket(cx, cy, scale, 0, { stage1: 1, stage2: 1, capsule: 1, tower: 1 }, {}, fl);
          // Kondensationswolke beim Überschallflug
          if (t > 16.3 && t < 17.8) { const k = Math.sin(seg(t, 16.3, 17.8) * Math.PI), [vx, vy] = toS(0, -alt - 560); x.fillStyle = `rgba(255,255,255,${.55 * k})`; x.beginPath(); x.ellipse(vx, vy, 150 * scale * (1 + k * .4), 60 * scale, 0, 0, Math.PI * 2); x.fill(); }
          // Glut-Licht am Boden
          if (engine && alt < 500) { const [gx, gy2] = toS(0, 0), lg = x.createRadialGradient(gx, gy2, 0, gx, gy2, 700 * scale); lg.addColorStop(0, "rgba(255,170,60,.45)"); lg.addColorStop(1, "rgba(255,140,40,0)"); x.fillStyle = lg; x.fillRect(gx - 700 * scale, gy2 - 700 * scale, 1400 * scale, 1400 * scale); }
        }
        if (zWin > .9 && t < 4.6) { x.fillStyle = "rgba(0,0,0,.4)"; x.fillRect(0, H - 74, W, 74); x.fillStyle = "#fff"; x.font = "700 21px Atkinson Hyperlegible, sans-serif"; x.textAlign = "center"; x.fillText("Das bist du – in der Kapsel ganz oben!", W / 2, H - 30); x.textAlign = "left"; }
        // Texte, Countdown, Geräusche
        if (t < 2.2) say("pad", "ASTROLAB", "Startrampe · Mission ins All"); else if (t < T_CD) once("padclr", () => { txt.textContent = ""; sub.textContent = ""; });
        if (t >= T_CD && t < T_LIFT) { const n = 10 - Math.floor((t - T_CD) / ((T_LIFT - T_CD) / 10)); if (n >= 0 && n <= 10 && !said["c" + n]) { said["c" + n] = 1; cnt.textContent = n > 0 ? "T – " + n : "T – 0"; cnt.classList.remove("on"); void cnt.offsetWidth; cnt.classList.add("on"); if (n > 0) snd("beep"); } txt.textContent = ""; sub.textContent = ""; }
        if (t > T_CD + .2) hudLine(1, "✓ Treibstoff geladen");
        if (t > T_CD + 1.6) hudLine(2, "✓ Kapsel geschlossen");
        if (t > T_CD + 3.2) hudLine(3, "✓ Zugangsarme zurück");
        if (t > T_IGN) { hudLine(4, "✓ Triebwerke gezündet"); once("ign", () => { snd("launch"); }); }
        if (t > T_LIFT) { cnt.textContent = ""; hudLine(5, "✓ Abgehoben"); once("lift", () => { snd("go"); say("lift", "Abheben!", "Die Rakete steigt in den Himmel"); }); }
        if (t > 16.3) once("mach", () => say("mach", "Schneller als der Schall!", "Die Luft wird dünner, der Himmel dunkler"));
        if (t > 19.4) { const k = seg(t, 19.4, T_SPACE); x.fillStyle = `rgba(0,0,0,${k})`; x.fillRect(0, 0, W, H); }
      }

      /* ====================== Szene 2: im All – Stufen trennen sich ====================== */
      else if (t < T_DOCK) {
        hud.innerHTML = "";
        x.fillStyle = "#000004"; x.fillRect(0, 0, W, H); drawStars(.95, t * 4);
        const [ecx, ecy, er] = L2();
        drawLimb(null, ecx, ecy, er, band2);
        sun(W * .08, H * .12, 1);
        const s = Math.min(W, H) / 1250, ang = .95, cx = W * .42, cy = H * .72;      // Rakete fliegt schräg nach rechts oben
        const dt1 = Math.max(0, t - T_SEP), dt2 = Math.max(0, t - T_TWR), dt3 = Math.max(0, t - T_CAP);
        const off = { stage1: 60 * dt1 * dt1 + 40 * dt1, r1: dt1 * .35, tower: -(160 * dt2 * dt2 + 80 * dt2), rt: -dt2 * .5, stage2: 50 * dt3 * dt3 + 30 * dt3, r2: dt3 * .2, capsule: 0 };
        const show = { stage1: t < T_SEP + 5, stage2: true, capsule: true, tower: t < T_TWR + 3 };
        const fl = [];
        if (t < T_MECO) fl.push({ y: 1000, w: 40, len: 900, vac: true });
        if (t > T_S2 && t < T_CAP - .3) fl.push({ y: 470, dy: 0, w: 22, len: 520 * seg(t, T_S2, T_S2 + .4), blue: true, vac: true });
        
        drawRocket(cx, cy, s, ang, show, off, fl);
        // kleine Trenn-Raketen (Puffs)
        const puff = (k, px, py, n) => { once(k, () => { for (let i = 0; i < n; i++) puffs.push({ x: px, y: py, vx: (R() - .5) * 260, vy: (R() - .5) * 260, life: 0 }); }); };
        const along = d => [cx + Math.sin(ang) * d * s, cy - Math.cos(ang) * d * s];
        if (t > T_SEP) { const [px, py] = along(1000 - 470); puff("p1", px, py, 14); }
        if (t > T_TWR) { const [px, py] = along(1000 - 80); puff("p2", px, py, 8); }
        if (t > T_CAP) { const [px, py] = along(1000 - 262); puff("p3", px, py, 10); }
        for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life > 1.4) { puffs.splice(i, 1); continue; } const pr = 3 + p.life * 16, pg = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, pr); pg.addColorStop(0, `rgba(235,240,250,${.45 * (1 - p.life / 1.4)})`); pg.addColorStop(1, "rgba(235,240,250,0)"); x.fillStyle = pg; x.beginPath(); x.arc(p.x, p.y, pr, 0, Math.PI * 2); x.fill(); }
        // Turm-Triebwerke
        if (t > T_TWR && t < T_TWR + 1.2) { const [px, py] = along(1000 + (-off.tower) - 40); x.fillStyle = "rgba(255,190,90,.9)"; x.beginPath(); x.arc(px, py, 10 + R() * 6, 0, Math.PI * 2); x.fill(); }
        if (t < T_MECO) once("s2a", () => say("orbit1", "Fast im All!", "Die erste Stufe arbeitet mit voller Kraft"));
        if (t > T_MECO) once("meco", () => { snd("blip"); say("meco", "Brennschluss", "Der Treibstoff der ersten Stufe ist leer"); });
        if (t > T_SEP) once("sep", () => { snd("thrust"); say("sep", "Stufentrennung", "Die erste Stufe fällt zurück zur Erde"); });
        if (t > T_TWR) once("twr", () => { snd("blip"); say("twr", "Rettungsturm ab", "Er wird nicht mehr gebraucht"); });
        if (t > T_CAP) once("cap", () => { snd("thrust"); say("cap", "Kapsel trennt sich ab", "Jetzt fliegst du allein weiter"); });
        if (t < T_SPACE + .6) { x.fillStyle = `rgba(0,0,0,${1 - seg(t, T_SPACE, T_SPACE + .6)})`; x.fillRect(0, 0, W, H); }
        if (t > T_DOCK - .5) { x.fillStyle = `rgba(0,0,0,${seg(t, T_DOCK - .5, T_DOCK)})`; x.fillRect(0, 0, W, H); }
      }

      /* ====================== Szene 3: Anflug und Andocken an der Raumstation ====================== */
      else if (t < T_ZOOM) {
        x.fillStyle = "#000004"; x.fillRect(0, 0, W, H); drawStars(.95, 0);
        { const [a, b, c] = L3(); drawLimb(null, a, b, c, band3); }
        sun(W * .9, H * .1, .9);
        const sw = Math.min(W * .62, H * 1.05), sh = sw * .52, sx = W * .6 - sw / 2 + Math.sin(t * .3) * 4, sy = H * .47 - sh / 2;
        if (st) x.drawImage(st, sx, sy, sw, sh);
        // Andockstutzen in Bild-Koordinaten (Station: 100/1000, 237/520)
        const px = sx + sw * .1, py = sy + sh * (237 / 520);
        const s = sw / 1000 * 1.25, capLen = 160 * s;                       // Kapsel liegt waagrecht, Nase zeigt nach rechts
        const k = ease(seg(t, T_DOCK, T_CONTACT)), capNoseX = lerp(-capLen * .2, px, k), cy = py + (1 - k) * 40;
        if (rk) { x.save(); x.translate(capNoseX, cy); x.rotate(Math.PI / 2); x.drawImage(rk, 0, PART.capsule[0] * 4, 800, (PART.capsule[1] - PART.capsule[0]) * 4, -100 * s, 0, 200 * s, (PART.capsule[1] - PART.capsule[0]) * s); x.restore(); }
        // Steuerdüsen-Stösse beim Bremsen
        if (t > T_CONTACT - 2 && t < T_CONTACT && R() < .5) { x.fillStyle = "rgba(235,240,250,.75)"; x.beginPath(); x.arc(capNoseX - capLen * .25, cy - 52 * s * (R() < .5 ? 1 : -1), 3 + R() * 6, 0, Math.PI * 2); x.fill(); }
        if (t > T_CONTACT) { const kk = seg(t, T_CONTACT, T_CONTACT + .8), rg = x.createRadialGradient(px, py, 0, px, py, 60 * kk + 10); rg.addColorStop(0, `rgba(94,234,212,${.8 * (1 - kk)})`); rg.addColorStop(1, "rgba(94,234,212,0)"); x.fillStyle = rg; x.beginPath(); x.arc(px, py, 70, 0, Math.PI * 2); x.fill(); }
        once("app", () => { say("app", "Anflug auf die Raumstation", "Das wird dein Zuhause im All"); snd("radio"); });
        if (t > T_CONTACT - 2.2) once("dock1", () => say("dock1", "Andocken …", "Ganz langsam und vorsichtig"));
        if (t > T_CONTACT) once("dock2", () => { snd("chime"); say("dock2", "Angedockt! ✓", "Willkommen auf deiner Raumstation"); });
        if (t < T_DOCK + .5) { x.fillStyle = `rgba(0,0,0,${1 - seg(t, T_DOCK, T_DOCK + .5)})`; x.fillRect(0, 0, W, H); }
      }

      /* ====================== Szene 4: Rauszoomen bis zur ganzen Erde ====================== */
      else {
        const k = ease(seg(t, T_ZOOM, T_END - 1.2));
        x.fillStyle = "#000004"; x.fillRect(0, 0, W, H); drawStars(.95, 0);
        // Erde: beginnt genau wie beim Andocken (Horizont) und wird zur ganzen Kugel
        const [a3, b3, c3] = L3(), rFull = Math.min(W, H) * .3, r = Math.exp(lerp(Math.log(c3), Math.log(rFull), k)), ecx = lerp(a3, W * .5, k), ecy = lerp(b3 - c3, H * .52 - rFull, k) + r;   // Oberkante gleitet sanft
        drawLimb(gFull, ecx, ecy, r);
        if (band3) { const f = r / c3, al = gFull ? clamp((f - .82) / .18, 0, 1) : 1; if (al > 0) { x.save(); x.beginPath(); x.arc(ecx, ecy, r, 0, Math.PI * 2); x.clip(); x.globalAlpha = al; x.drawImage(band3, ecx - a3 * f, ecy - b3 * f, W * f, H * f); x.restore(); } }
        // Station mit Kapsel wird schnell klein
        const ss = lerp(Math.min(W * .62, H * 1.05), 3, Math.pow(k, .5)), sx = lerp(W * .6, ecx + rFull * .9, k), sy = lerp(H * .47, ecy - rFull * 1.05, k);
        if (st && ss > 6) { x.globalAlpha = clamp(ss / 60, 0, 1); x.drawImage(st, sx - ss / 2, sy - ss * .26, ss, ss * .52); x.globalAlpha = 1; }
        if (ss <= 60) { x.fillStyle = t % .8 < .4 ? "#FDE68A" : "#FFFFFF"; x.beginPath(); x.arc(sx, sy, 2.4, 0, Math.PI * 2); x.fill(); x.strokeStyle = "rgba(94,234,212,.7)"; x.lineWidth = 1.5; x.beginPath(); x.arc(sx, sy, 10 + Math.sin(t * 5) * 2, 0, Math.PI * 2); x.stroke(); }
        sun(W * .06, H * .1, .8);
        once("zoom", () => { say("zoom", "Willkommen im All!", "Deine Raumstation kreist um die Erde – jetzt entdeckst du das Sonnensystem"); snd("radio"); });
        if (t > T_END - 1) { x.fillStyle = `rgba(2,4,14,${seg(t, T_END - 1, T_END)})`; x.fillRect(0, 0, W, H); }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  window.AL_LAUNCH = { run, rocketSvg };
})();
