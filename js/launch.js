/* =====================================================================
   Astrolab · Raketenstart (Canvas, realistisch)
   AL_LAUNCH.run(host, { avatar, outfit, sound, onDone })
   Ablauf: Blick durchs Kapselfenster → Countdown → Zündung → Abheben
           → durch die Wolken → Stufentrennung → Erdkrümmung → fertig
   ===================================================================== */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const mix = (c1, c2, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const a = p(c1), b = p(c2); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`; };

  /* ---------- Rakete als SVG (wird einmal zu einem Bild) ---------- */
  function rocketSvg(avatar, outfit) {
    const A = window.AL_ASTRO;
    const inner = A.svg(avatar, outfit || {}, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    const stripe = (y, h) => `<rect x="58" y="${y}" width="84" height="${h}" fill="#111827"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 1000" width="400" height="2000">
  <defs>
    <linearGradient id="cy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9AA3AF"/><stop offset=".18" stop-color="#F8FAFC"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset=".8" stop-color="#C7CDD6"/><stop offset="1" stop-color="#6B7280"/></linearGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A1A9B5"/><stop offset=".25" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#D1D5DB"/><stop offset="1" stop-color="#6B7280"/></linearGradient>
    <linearGradient id="dk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1F2937"/><stop offset=".3" stop-color="#4B5563"/><stop offset="1" stop-color="#111827"/></linearGradient>
    <radialGradient id="glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset=".5" stop-color="#93C5FD" stop-opacity=".08"/><stop offset="1" stop-color="#1E3A8A" stop-opacity=".35"/></radialGradient>
    <clipPath id="win"><circle cx="100" cy="158" r="21"/></clipPath>
  </defs>
  <!-- Rettungsturm -->
  <path d="M100 4 L100 30" stroke="#6B7280" stroke-width="3"/><path d="M94 30 L106 30 L109 70 L91 70Z" fill="url(#dk)"/>
  <path d="M91 70 L80 102 M109 70 L120 102 M95 70 L88 102 M105 70 L112 102" stroke="#9CA3AF" stroke-width="2.2"/>
  <!-- Kapsel -->
  <path d="M82 102 L118 102 L142 206 L58 206Z" fill="url(#cap)" stroke="#6B7280" stroke-width="1.5"/>
  <path d="M86 118 L114 118" stroke="#CBD5E1" stroke-width="1.2"/><path d="M75 150 L125 150" stroke="#E5E7EB" stroke-width="1" opacity=".6"/>
  <!-- Fenster: Kind schaut hinaus -->
  <circle cx="100" cy="158" r="26" fill="#475569" stroke="#1F2937" stroke-width="2"/>
  <circle cx="100" cy="158" r="21" fill="#0B1220"/>
  <g clip-path="url(#win)"><rect x="79" y="137" width="42" height="42" fill="#1E293B"/><rect x="79" y="168" width="42" height="11" fill="#334155"/>
    <svg x="70" y="131" width="60" height="60" viewBox="58 22 84 84">${inner}</svg></g>
  <circle cx="100" cy="158" r="21" fill="url(#glass)"/><path d="M86 148 Q90 140 99 138" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 23.5).toFixed(1)}" cy="${(158 + Math.sin(a) * 23.5).toFixed(1)}" r="1.2" fill="#CBD5E1"/>`; }).join("")}
  <rect x="58" y="200" width="84" height="10" fill="#374151"/>
  <!-- Servicemodul / Adapter -->
  <path d="M58 210 L142 210 L142 260 L58 260Z" fill="url(#cy)" stroke="#6B7280" stroke-width="1.2"/><rect x="66" y="222" width="22" height="26" fill="url(#dk)" opacity=".85"/><rect x="112" y="222" width="22" height="26" fill="url(#dk)" opacity=".85"/>
  <!-- Zweite Stufe -->
  <rect x="58" y="260" width="84" height="210" fill="url(#cy)" stroke="#6B7280" stroke-width="1.2"/>
  ${stripe(440, 30)}
  <g transform="translate(70 296)"><rect width="16" height="16" rx="2" fill="#E11D48"/><rect x="6.5" y="3" width="3" height="10" fill="#fff"/><rect x="3" y="6.5" width="10" height="3" fill="#fff"/></g>
  <!-- Erste Stufe -->
  <rect x="58" y="470" width="84" height="480" fill="url(#cy)" stroke="#6B7280" stroke-width="1.2"/>
  ${stripe(470, 14)}${stripe(900, 50)}
  <rect x="44" y="488" width="14" height="22" fill="#374151"/><rect x="142" y="488" width="14" height="22" fill="#374151"/>
  <text x="0" y="0" transform="translate(108 560) rotate(90)" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="34" letter-spacing="6" fill="#111827">ASTROLAB</text>
  <path d="M58 860 L48 948 L58 948Z M142 860 L152 948 L142 948Z" fill="#1F2937"/>
  <!-- Triebwerke -->
  <path d="M64 950 L136 950 L132 962 L68 962Z" fill="#374151"/>
  <path d="M70 962 L86 962 L90 992 L66 992Z" fill="url(#dk)"/><path d="M92 962 L108 962 L112 996 L88 996Z" fill="url(#dk)"/><path d="M114 962 L130 962 L134 992 L110 992Z" fill="url(#dk)"/>
</svg>`;
  }
  const svgImg = s => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });

  async function run(host, o) {
    o = o || {};
    host.innerHTML = `<div class="lx"><canvas></canvas><div class="lx-txt"></div><div class="lx-sub"></div><button class="btn small lx-skip" type="button">Überspringen ⏭</button></div>`;
    const cv = host.querySelector("canvas"), x = cv.getContext("2d"), txt = host.querySelector(".lx-txt"), sub = host.querySelector(".lx-sub");
    let W = 0, H = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    size(); addEventListener("resize", size);
    const rk = await svgImg(rocketSvg(o.avatar, o.outfit));
    let done = false;
    const finish = () => { if (done) return; done = true; removeEventListener("resize", size); o.onDone && o.onDone(); };
    host.querySelector(".lx-skip").onclick = finish;

    /* Welt: Rampe bei y = 0, nach oben negativ (in Rakete-Pixeln) */
    const RH = 1000, RW = 200;                 // Rakete in Weltmassen
    const smoke = [], clouds = [], R = Math.random;
    for (let i = 0; i < 26; i++) clouds.push({ x: (R() - .5) * 3000, y: -1800 - R() * 4200, w: 300 + R() * 600, a: .5 + R() * .4 });
    const stars = Array.from({ length: 220 }, () => [R(), R(), R()]);
    const hills = Array.from({ length: 40 }, (_, i) => [i / 39, .4 + R() * .6]);
    let alt = 0, vel = 0, sepY = null, sepV = 0, sepR = 0, t0 = performance.now(), last = t0, said = {};
    const say = (k, a, b) => { if (said[k]) return; said[k] = 1; txt.textContent = a; sub.textContent = b || ""; txt.classList.remove("on"); void txt.offsetWidth; txt.classList.add("on"); };
    const snd = n => o.sound && o.sound(n);

    function frame(now) {
      if (done) return;
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
      // Phasen
      const T_IGN = 4.6, T_LIFT = 6.2, T_SEP = 10.4, T_END = 13.2;
      if (t < T_IGN) { const n = 5 - Math.floor(t / .9); if (n >= 1 && !said["b" + n]) { said["b" + n] = 1; snd("beep"); } say("c" + n, n >= 1 ? String(n) : "", n === 5 ? "Countdown läuft …" : n <= 2 ? "Alle Systeme bereit" : "Kapsel geschlossen"); }
      else if (t < T_LIFT) { say("ign", "Zündung!", "Die Triebwerke laufen an"); if (!said.snd) { said.snd = 1; snd("go"); snd("launch"); } }
      else if (t < T_SEP) say("lift", "Abheben! 🚀", "Wir fliegen ins All");
      else if (t < T_END - 1) { say("sep", "Stufentrennung", "Die erste Stufe fällt zurück zur Erde"); if (!said.sep2) { said.sep2 = 1; snd("blip"); } }
      else say("orbit", "Willkommen im All!", "");
      if (t > T_END) return finish();
      // Bewegung
      if (t > T_LIFT) { const acc = t < T_SEP ? 90 + (t - T_LIFT) * 380 : 1100; vel += acc * dt; alt += vel * dt; }
      if (t > T_SEP && sepY === null) { sepY = alt; sepV = vel * .6; }
      if (sepY !== null) { sepV -= 260 * dt; sepY += sepV * dt; sepR += dt * .5; }
      // Kamera: anfangs ganz nah am Fenster, dann hinaus
      const zoomT = clamp((t - (T_IGN - 1.2)) / 2.4, 0, 1), base = Math.min(W / 700, H / 1750);
      const scale = lerp(base * 7.5, base, ease(zoomT));
      const focusY = lerp(-RH + 158, -RH * .3, ease(zoomT));      // Fenster → Raketenmitte
      const camY = -alt + focusY;                                 // Weltpunkt in Bildschirmmitte (vertikal)
      const shake = t > T_IGN && t < T_LIFT + 2.5 ? (1 - clamp((t - T_LIFT) / 2.5, 0, 1)) * 5 : 0;
      const sx = (R() - .5) * shake, sy = (R() - .5) * shake;
      const toS = (wx, wy) => [W / 2 + wx * scale + sx, H * lerp(.52, .42, ease(zoomT)) + (wy - camY) * scale + sy];
      // Himmel nach Höhe
      const h = clamp(alt / 9500, 0, 1);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, mix("#2B2A6E", "#000004", h)); g.addColorStop(.55, mix("#E07A5F", "#020516", h)); g.addColorStop(1, mix("#FFD39A", "#04081E", h));
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Sterne
      const sa = clamp((alt - 2600) / 4500, 0, 1) + .08;
      x.fillStyle = "#fff"; for (const s of stars) { x.globalAlpha = sa * (.3 + s[2] * .7); x.fillRect(s[0] * W, ((s[1] * H + alt * .02) % H), 1.4, 1.4); }
      x.globalAlpha = 1;
      // Erdkrümmung am Ende
      if (alt > 6500) {
        const e = clamp((alt - 6500) / 4500, 0, 1), r = W * 2.4, cy = H + r - H * .32 * e;
        const eg = x.createRadialGradient(W / 2, cy, r * .96, W / 2, cy, r * 1.04); eg.addColorStop(0, "rgba(37,99,235,1)"); eg.addColorStop(.48, "rgba(56,189,248,.9)"); eg.addColorStop(.52, "rgba(125,211,252,.55)"); eg.addColorStop(1, "rgba(125,211,252,0)");
        x.globalAlpha = e; x.fillStyle = eg; x.beginPath(); x.arc(W / 2, cy, r * 1.04, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#0B2A5B"; x.beginPath(); x.arc(W / 2, cy, r * .965, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
      }
      // Wolken
      for (const c of clouds) { const [cx, cy] = toS(c.x, c.y); if (cy < -200 || cy > H + 200) continue; const w = c.w * scale * 1.2; const cg = x.createRadialGradient(cx, cy, 0, cx, cy, w); cg.addColorStop(0, `rgba(255,255,255,${c.a})`); cg.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = cg; x.beginPath(); x.ellipse(cx, cy, w, w * .28, 0, 0, Math.PI * 2); x.fill(); }
      // Landschaft + Rampe
      const [, gy] = toS(0, 0);
      if (gy < H + 400) {
        x.fillStyle = "#1E2B4A"; x.beginPath(); x.moveTo(0, gy - 40 * scale * 4); hills.forEach(([u, v]) => x.lineTo(u * W, gy - (20 + v * 50) * scale * 4)); x.lineTo(W, gy + 2000); x.lineTo(0, gy + 2000); x.fill();
        x.fillStyle = "#2A3550"; x.fillRect(0, gy, W, H + 2000);
        x.fillStyle = "#4B5563"; const [px0] = toS(-420, 0), [px1] = toS(420, 0); x.fillRect(px0, gy - 6 * scale, px1 - px0, 30 * scale);
        // Startturm
        const [tx0, ty0] = toS(-240, -RH * .98), [tx1] = toS(-150, 0);
        x.strokeStyle = "#7F1D1D"; x.lineWidth = Math.max(1, 6 * scale);
        x.strokeRect(tx0, ty0, tx1 - tx0, gy - ty0);
        x.lineWidth = Math.max(.6, 3 * scale); x.beginPath();
        for (let yy = 0; yy < 20; yy++) { const [a1, b1] = toS(-240, -yy * RH * .049), [a2, b2] = toS(-150, -(yy + 1) * RH * .049); x.moveTo(a1, b1); x.lineTo(a2, b2); const [c1, d1] = toS(-150, -yy * RH * .049), [c2, d2] = toS(-240, -(yy + 1) * RH * .049); x.moveTo(c1, d1); x.lineTo(c2, d2); }
        x.stroke();
        // Zugangsarme schwenken bei der Zündung weg
        const arm = clamp((t - T_IGN + .4) / 1.2, 0, 1);
        [[-RH + 170, 0], [-RH * .55, .2]].forEach(([ay, d]) => { const k = clamp(arm - d, 0, 1); const [a0, b0] = toS(-150, ay), [a1] = toS(lerp(-100, -150, k), ay); x.strokeStyle = "#9CA3AF"; x.lineWidth = Math.max(1, 14 * scale); x.beginPath(); x.moveTo(a0, b0); x.lineTo(a1 + (1 - k) * 0, b0 - k * 30 * scale); x.stroke(); });
        const [lx, ly] = toS(-195, -RH * 1.0); x.fillStyle = t % 1 < .5 ? "#EF4444" : "#7F1D1D"; x.beginPath(); x.arc(lx, ly, Math.max(2, 8 * scale), 0, Math.PI * 2); x.fill();
      }
      // Rauch (Partikel in Weltkoordinaten)
      const engineOn = t > T_IGN - .2;
      if (engineOn && (alt < 900 || t < T_LIFT + 3)) for (let i = 0; i < 7; i++) { const side = R() < .5 ? -1 : 1; smoke.push({ x: side * (40 + R() * 60), y: -alt + 10, vx: side * (120 + R() * 380) * (alt < 50 ? 1 : .25), vy: -20 - R() * 60 + (alt > 50 ? 80 : 0), r: 30 + R() * 30, a: .7, life: 0 }); }
      for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy -= 6 * dt; p.r += 70 * dt; p.a = .75 * (1 - p.life / 7); if (p.a <= 0) smoke.splice(i, 1); }
      for (const p of smoke) { const [cx, cy] = toS(p.x, p.y); const r = p.r * scale; if (cy - r > H || cy + r < 0) continue; const glow = clamp(1 - p.life / 1.2, 0, 1) * (engineOn ? 1 : 0); const sg = x.createRadialGradient(cx, cy, 0, cx, cy, r); sg.addColorStop(0, glow > .2 ? `rgba(255,${190 - glow * 60},${120 - glow * 80},${p.a})` : `rgba(235,235,240,${p.a})`); sg.addColorStop(1, "rgba(220,220,230,0)"); x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
      // Erste Stufe nach der Trennung
      if (sepY !== null && rk) {
        const [cx, cy] = toS(0, -sepY); x.save(); x.translate(cx, cy - 475 * scale); x.rotate(sepR);
        x.drawImage(rk, 0, 470 * 2, 400, 520 * 2, -RW / 2 * scale, 0, RW * scale, 520 * scale); x.restore();
      }
      // Rakete (+ Flamme)
      if (rk) {
        const [cx, cy] = toS(0, -alt), top = cy - RH * scale;
        if (engineOn) {
          const sep = sepY !== null, len = (sep ? 260 : 520 + (t > T_LIFT ? 260 : 0)) * scale * (0.9 + R() * .25), fy = sep ? top + 470 * scale : cy - 6 * scale, fw = (sep ? 34 : 70) * scale;
          const fg = x.createLinearGradient(0, fy, 0, fy + len); fg.addColorStop(0, sep ? "rgba(191,219,254,1)" : "rgba(255,255,240,1)"); fg.addColorStop(.18, sep ? "rgba(96,165,250,.95)" : "rgba(255,214,102,.95)"); fg.addColorStop(.6, sep ? "rgba(59,130,246,.45)" : "rgba(255,120,40,.55)"); fg.addColorStop(1, "rgba(255,80,20,0)");
          x.fillStyle = fg; x.beginPath(); x.moveTo(cx - fw, fy); x.quadraticCurveTo(cx - fw * 1.4, fy + len * .4, cx, fy + len); x.quadraticCurveTo(cx + fw * 1.4, fy + len * .4, cx + fw, fy); x.fill();
          x.fillStyle = "rgba(255,255,255,.85)"; for (let k = 1; k < 5; k++) { const yy = fy + len * k * .14, d = fw * .35 * (1 - k * .15); x.beginPath(); x.moveTo(cx, yy - d); x.lineTo(cx + d * .6, yy); x.lineTo(cx, yy + d); x.lineTo(cx - d * .6, yy); x.fill(); }
          const lg = x.createRadialGradient(cx, fy + len * .2, 0, cx, fy + len * .2, len * 1.3); lg.addColorStop(0, sep ? "rgba(147,197,253,.35)" : "rgba(255,170,60,.45)"); lg.addColorStop(1, "rgba(255,140,40,0)"); x.fillStyle = lg; x.fillRect(cx - len * 1.3, fy - len, len * 2.6, len * 2.6);
        }
        const srcH = sepY !== null ? 470 * 2 : 2000, dstH = (sepY !== null ? 470 : RH) * scale;
        x.drawImage(rk, 0, 0, 400, srcH, cx - RW / 2 * scale, top, RW * scale, dstH);
        // Licht der Morgensonne von rechts
        x.globalAlpha = .12 * (1 - h); x.fillStyle = "#FDBA74"; x.fillRect(cx, top, RW / 2 * scale, dstH); x.globalAlpha = 1;
      }
      // Fenster-Hinweis zu Beginn
      if (zoomT < .05 && t > .4) { x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, H - 70, W, 70); x.fillStyle = "#fff"; x.font = "700 20px Atkinson Hyperlegible, sans-serif"; x.textAlign = "center"; x.fillText("Das bist du – in der Kapsel ganz oben!", W / 2, H - 28); x.textAlign = "left"; }
      // Abblenden am Ende
      if (t > T_END - .8) { x.fillStyle = `rgba(2,4,14,${clamp((t - (T_END - .8)) / .8, 0, 1)})`; x.fillRect(0, 0, W, H); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  window.AL_LAUNCH = { run };
})();
