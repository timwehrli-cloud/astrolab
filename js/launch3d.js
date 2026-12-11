/* =====================================================================
   Astrolab · Startsequenz in echtem 3D (three.js)
   AL_LAUNCH3D.run(host, { avatar, outfit, sound, onDone })
   Gleicher Ablauf wie die gezeichnete Version (launch.js):
   Startrampe → Countdown → Abheben → durch die Wolken ins All →
   Stufentrennung → Anflug und Andocken an der Raumstation → Rauszoomen bis zur ganzen Erde.
   Ohne WebGL (oder bei einem Fehler) läuft automatisch die gezeichnete Version.
   ===================================================================== */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), ease = t => t * t * (3 - 2 * t);
  const svgImg = s => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); });
  const strip = s => s.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

  /* Zeitplan in Sekunden (wie in der gezeichneten Version) */
  /* Im All bekommt jeder Schritt der Stufentrennung genug Zeit zum Lesen und Zuschauen */
  const T_CD = 5.2, T_IGN = 11.6, T_LIFT = 13.2, T_SPACE = 21, T_MECO = 23, T_SEP = 24.2, T_S2 = 26.2, T_TWR = 28, T_CAP = 30.6, T_DOCK = 33.4, T_CONTACT = 38, T_ZOOM = 39.4, T_END = 44.6;
  /* Höhe der Rakete in Metern (Rakete ist 50 m hoch) */
  const altAt = t => { const d = Math.max(0, t - T_LIFT); return (55 * d * d + 34 * d * d * d) * .05; };
  const SVGU = .05;                         // 1 Einheit der Raketen-Zeichnung = 5 cm
  const Y = sy => (1000 - sy) * SVGU;       // Höhe über dem Raketenfuss aus der Zeichnung

  /* ---------- Texturen ---------- */
  function softTex(T) {
    const [c, g] = canvas(128, 128), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.45, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  }
  function cloudTex(T) {
    const [c, g] = canvas(256, 128);
    for (let i = 0; i < 26; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 18 + Math.random() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
    return new T.CanvasTexture(c);
  }
  /* Flammen-Verlauf: unten im Bild (= Düse) hell, nach oben durchsichtig */
  function flameTex(T, blue) {
    const [c, g] = canvas(32, 256), gr = g.createLinearGradient(0, 256, 0, 0);
    if (blue) { gr.addColorStop(0, "rgba(235,248,255,1)"); gr.addColorStop(.18, "rgba(147,197,253,.9)"); gr.addColorStop(.6, "rgba(59,130,246,.35)"); gr.addColorStop(1, "rgba(59,130,246,0)"); }
    else { gr.addColorStop(0, "rgba(255,255,235,1)"); gr.addColorStop(.12, "rgba(255,226,140,.98)"); gr.addColorStop(.45, "rgba(255,140,50,.7)"); gr.addColorStop(1, "rgba(255,80,20,0)"); }
    g.fillStyle = gr; g.fillRect(0, 0, 32, 256); return new T.CanvasTexture(c);
  }
  /* Hülle der ersten Stufe: weiss, Paneelfugen, schwarze Bänder, Reif, Schriftzug ASTROLAB */
  function stage1Tex(T) {
    const W = 1024, H = 2048, k = H / 480, [c, g] = canvas(W, H), y = sy => (sy - 470) * k;
    g.fillStyle = "#F4F6FB"; g.fillRect(0, 0, W, H);
    const fr = g.createLinearGradient(0, y(500), 0, y(860)); fr.addColorStop(0, "rgba(224,242,254,0)"); fr.addColorStop(.5, "rgba(224,242,254,.45)"); fr.addColorStop(1, "rgba(224,242,254,0)");
    g.fillStyle = fr; g.fillRect(0, y(500), W, y(860) - y(500));
    g.strokeStyle = "rgba(100,116,139,.45)"; g.lineWidth = 3; [520, 600, 680, 760, 840].forEach(v => { g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); });
    for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * W / 8, y(486)); g.lineTo(i * W / 8, y(880)); g.stroke(); }
    g.fillStyle = "#0F172A"; g.fillRect(0, y(470), W, y(486) - y(470)); g.fillRect(0, y(880), W, H - y(880));
    g.save(); g.translate(W / 2 + 6, y(515)); g.rotate(Math.PI / 2); g.fillStyle = "#0F172A"; g.font = "900 150px 'Arial Black', Arial, sans-serif"; g.textBaseline = "middle";
    if ("letterSpacing" in g) g.letterSpacing = "30px"; g.fillText("ASTROLAB", 0, 0); g.restore();
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  /* Zweite Stufe: Logo, Schweizer Fahne, schwarzes Band */
  function stage2Tex(T, logo) {
    const W = 1024, H = 888, k = H / 208, [c, g] = canvas(W, H), y = sy => (sy - 262) * k;
    g.fillStyle = "#F4F6FB"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(100,116,139,.45)"; g.lineWidth = 3; [300, 360, 420].forEach(v => { g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); });
    if (logo) g.drawImage(logo, W / 2 - 150, y(282), 300, 300);
    g.fillStyle = "#DC2626"; g.fillRect(W / 2 - 34, y(365), 68, 68); g.fillStyle = "#fff"; g.fillRect(W / 2 - 7, y(365) + 13, 14, 42); g.fillRect(W / 2 - 21, y(365) + 27, 42, 14);
    g.fillStyle = "#0F172A"; g.fillRect(0, y(440), W, H - y(440));
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  /* Kapselfenster: die eigene Figur hinter Glas */
  async function faceTex(T, avatar, outfit) {
    const [c, g] = canvas(256, 256);
    g.fillStyle = "#0B1220"; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    try {
      const A = window.AL_ASTRO, inner = strip(A.svg(avatar || { model: "m", skin: 1 }, outfit || {}, { noPet: true }));
      const im = await svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="58 22 84 84" width="256" height="256"><rect x="58" y="22" width="84" height="84" fill="#1E293B"/><rect x="58" y="84" width="84" height="22" fill="#334155"/>${inner}</svg>`);
      if (im) { g.save(); g.beginPath(); g.arc(128, 128, 122, 0, 7); g.clip(); g.drawImage(im, 0, 0, 256, 256); g.restore(); }
    } catch (e) { }
    const gl = g.createRadialGradient(90, 80, 0, 128, 128, 140); gl.addColorStop(0, "rgba(255,255,255,.35)"); gl.addColorStop(.5, "rgba(147,197,253,.06)"); gl.addColorStop(1, "rgba(30,64,175,.25)");
    g.fillStyle = gl; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }

  /* ---------- Rakete (50 m) aus vier Teilen, jedes dreht sich um seine eigene Mitte ---------- */
  function buildRocket(T, tex) {
    const M = o => new T.MeshStandardMaterial(Object.assign({ roughness: .5, metalness: .15 }, o));
    const mat = { white: M({ color: 0xf4f6fb }), dark: M({ color: 0x1f2937, roughness: .6 }), gold: M({ color: 0xc9a227, metalness: .8, roughness: .3 }),
      red: M({ color: 0xb91c1c }), noz: M({ color: 0x8a5a1c, metalness: .7, roughness: .35 }), shield: M({ color: 0x3f2a1d }), metal: M({ color: 0x9aa4b2, metalness: .6, roughness: .35 }),
      s1: M({ map: tex.s1 }), s2: M({ map: tex.s2 }), face: new T.MeshBasicMaterial({ map: tex.face }) };
    const r = 2.1, rocket = new T.Group(), parts = {};
    const part = (name, y0, y1) => { const g = new T.Group(); g.position.y = (y0 + y1) / 2; g.userData = { c: (y0 + y1) / 2 }; rocket.add(g); parts[name] = g; return g; };
    const add = (par, geo, m, x, y, z, rx, ry, rz) => { const me = new T.Mesh(geo, mat[m]); me.position.set(x || 0, (y || 0) - par.userData.c, z || 0); me.rotation.set(rx || 0, ry || 0, rz || 0); par.add(me); return me; };
    /* Erste Stufe */
    const s1 = part("stage1", 0, Y(470));
    add(s1, new T.CylinderGeometry(r, r, Y(470) - Y(950), 48, 1, true), "s1", 0, (Y(470) + Y(950)) / 2, 0, 0, Math.PI);
    add(s1, new T.CylinderGeometry(r * .97, r * .97, .6, 40), "dark", 0, Y(956));
    add(s1, new T.CylinderGeometry(1.9, 1.9, .6, 40), "dark", 0, 2.2);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .5; add(s1, new T.CylinderGeometry(.34, .62, 1.85, 24, 1, true), "noz", Math.cos(a) * .95, .95, Math.sin(a) * .95); }
    add(s1, new T.CylinderGeometry(.3, .55, 1.6, 24, 1, true), "noz", 0, 1.05, 0);
    const fin = new T.Shape(); fin.moveTo(0, Y(840)); fin.lineTo(.8, Y(950) - .2); fin.lineTo(0, Y(950) - .2); fin.closePath();
    const finG = new T.ExtrudeGeometry(fin, { depth: .14, bevelEnabled: false }); finG.translate(0, 0, -.07);
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(finG, mat.dark), a = i * Math.PI / 2 + Math.PI / 4; m.position.set(Math.cos(a) * (r - .02), -s1.userData.c, Math.sin(a) * (r - .02)); m.rotation.y = -a; s1.add(m); }
    /* Zweite Stufe (mit eigener Düse, die erst nach der Trennung zu sehen ist) */
    const s2 = part("stage2", Y(470), Y(262));
    add(s2, new T.CylinderGeometry(r, r, Y(262) - Y(470), 48, 1, true), "s2", 0, (Y(262) + Y(470)) / 2, 0, 0, Math.PI);
    add(s2, new T.CylinderGeometry(r * .97, r * .97, .2, 40), "dark", 0, Y(470) + .1);
    add(s2, new T.CylinderGeometry(.42, .95, 1.8, 24, 1, true), "noz", 0, Y(470) - .9);
    /* Kapsel mit Servicemodul */
    const cp = part("capsule", Y(262), Y(102));
    add(cp, new T.CylinderGeometry(r, r, Y(211) - Y(262), 48), "white", 0, (Y(211) + Y(262)) / 2);
    add(cp, new T.CylinderGeometry(r + .02, r + .02, Y(226) - Y(246), 48, 1, true), "gold", 0, (Y(226) + Y(246)) / 2);
    add(cp, new T.CylinderGeometry(r + .08, r + .08, Y(204) - Y(211), 48), "shield", 0, (Y(204) + Y(211)) / 2);
    const coneH = Y(102) - Y(204), cone = add(cp, new T.CylinderGeometry(.9, r, coneH, 48), "white", 0, (Y(102) + Y(204)) / 2);
    add(cp, new T.CylinderGeometry(.93, .93, .25, 32), "dark", 0, Y(102) + .1);
    // Fenster auf der Kegelfläche (Richtung +z), leicht geneigt wie die Wand
    const wy = Y(158), tilt = Math.atan((r - .9) / coneH), wr = r - (wy - Y(204)) / coneH * (r - .9);
    const win = new T.Group(); win.position.set(0, wy - cp.userData.c, wr + .03); win.rotation.x = -tilt; cp.add(win);
    const face = new T.Mesh(new T.CircleGeometry(.62, 40), mat.face); win.add(face);
    const ring = new T.Mesh(new T.TorusGeometry(.66, .08, 10, 40), mat.metal); win.add(ring);
    parts.window = win;
    /* Rettungsturm */
    const tw = part("tower", Y(102), Y(0));
    add(tw, new T.CylinderGeometry(.05, .05, Y(2) - Y(24), 8), "metal", 0, (Y(2) + Y(24)) / 2);
    add(tw, new T.CylinderGeometry(.25, .4, Y(24) - Y(34), 20), "red", 0, (Y(24) + Y(34)) / 2);
    add(tw, new T.CylinderGeometry(.45, .45, Y(34) - Y(72), 20), "dark", 0, (Y(34) + Y(72)) / 2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, a1 = new T.Vector3(Math.cos(a) * .4, Y(72), Math.sin(a) * .4), b1 = new T.Vector3(Math.cos(a) * .95, Y(102), Math.sin(a) * .95), v = b1.clone().sub(a1);
      const m = new T.Mesh(new T.CylinderGeometry(.06, .06, v.length(), 6), mat.metal); m.position.copy(a1).add(b1).multiplyScalar(.5); m.position.y -= tw.userData.c; m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); tw.add(m); }
    for (const s of [-1, 1]) add(tw, new T.CylinderGeometry(.1, .1, .5, 8), "dark", s * .5, Y(52), 0, 0, 0, s * .9);
    /* Flammen */
    const fl = (blue, rad, len) => { const g = new T.Group();
      const mk = (rr, op, t) => { const m = new T.Mesh(new T.ConeGeometry(rr, 1, 32, 1, true), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, opacity: op, fog: false }));
        m.geometry.rotateX(Math.PI); m.geometry.translate(0, -.5, 0); return m; };   /* breites Ende (Düse) oben bei 0, Spitze zeigt nach unten */
      const t = flameTex(T, blue); g.add(mk(rad, .95, t)); const core = mk(rad * .45, 1, flameTex(T, true)); core.scale.y = .4; g.add(core); g.userData = { rad, len }; g.visible = false; return g; };
    const f1 = fl(false, 1.6, 20); f1.position.y = -s1.userData.c + .1; s1.add(f1);
    const f2 = fl(true, .9, 12); f2.position.y = Y(470) - s2.userData.c - 1.8; s2.add(f2);   /* direkt unter der Düse der zweiten Stufe */
    const glow = window.AL_ST3D.glowSprite(T, "rgba(255,170,60,.9)", 14); glow.position.y = -s1.userData.c - 1; glow.visible = false; s1.add(glow);
    return { rocket, parts, f1, f2, glow, mat };
  }
  /* Flamme einstellen: Länge, Breite (Vakuum = breiter) */
  function setFlame(f, on, len, wide) {
    f.visible = !!on; if (!on) return;
    const fl = .92 + Math.random() * .16, w = (wide ? 1.9 : 1) * (.95 + Math.random() * .1);
    f.children[0].scale.set(w, len * fl, w); f.children[1].scale.set(1, len * .35 * fl, 1);
  }

  /* ---------- Partikel (Rauch, Dampf, Düsenstösse): ein einziger Zeichenaufruf ---------- */
  function Particles(T, max, tex, additive) {
    const pos = new Float32Array(max * 3), size = new Float32Array(max), alpha = new Float32Array(max), col = new Float32Array(max * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("size", new T.BufferAttribute(size, 1));
    geo.setAttribute("alpha", new T.BufferAttribute(alpha, 1)); geo.setAttribute("color", new T.BufferAttribute(col, 3));
    const mat = new T.ShaderMaterial({ uniforms: { map: { value: tex }, scale: { value: 600 } }, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: "attribute float size; attribute float alpha; attribute vec3 color; varying float vA; varying vec3 vC; uniform float scale; void main(){ vA = alpha; vC = color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = min(900.0, size*scale/max(0.5,-mv.z)); gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform sampler2D map; varying float vA; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a*vA); }" });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false;
    const P = [];
    return {
      obj: pts, list: P,
      add(p) { if (P.length < max) P.push(Object.assign({ life: 0, max: 3, r: 2, gr: 2, vx: 0, vy: 0, vz: 0, a: .6, c: [1, 1, 1], drag: 1 }, p)); },
      step(dt, fn) {
        for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life += dt; if (p.life > p.max) { P.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const d = Math.pow(p.drag, dt * 60); p.vx *= d; p.vy *= d; p.vz *= d; p.r += p.gr * dt; if (fn) fn(p, dt); }
        for (let i = 0; i < max; i++) { const p = P[i];
          if (!p) { alpha[i] = 0; size[i] = 0; continue; }
          pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; size[i] = p.r; const c = p.cf ? p.cf(p) : p.c; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
          alpha[i] = p.a * (1 - p.life / p.max) * Math.min(1, p.life * 6); }
        ["position", "size", "alpha", "color"].forEach(k => geo.attributes[k].needsUpdate = true);
      },
      setScale(h) { mat.uniforms.scale.value = h; }
    };
  }

  /* Himmel: Verlauf von der Morgendämmerung bis zum schwarzen All, mit Sonne */
  function skyDome(T) {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { c0: { value: new T.Color() }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, c3: { value: new T.Color() }, sun: { value: new T.Vector3(-.8, .06, -.6).normalize() }, sk: { value: 1 } },
      vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 sun; uniform float sk; varying vec3 vD;
        void main(){ float h = vD.y; vec3 c = h < 0.0 ? c3 : h < 0.12 ? mix(c3, c2, h / 0.12) : h < 0.42 ? mix(c2, c1, (h - 0.12) / 0.3) : mix(c1, c0, clamp((h - 0.42) / 0.58, 0.0, 1.0));
          float s = max(dot(normalize(vD), normalize(sun)), 0.0); c += vec3(1.0, 0.85, 0.6) * (pow(s, 600.0) * 2.0 + pow(s, 12.0) * 0.35 * sk);
          gl_FragColor = vec4(c, 1.0); }` });
    return new T.Mesh(new T.SphereGeometry(9000, 32, 16), m);
  }

  async function run(host, o) {
    o = o || {};
    const fallback = () => window.AL_LAUNCH.run(host, o);
    const ST = window.AL_ST3D;
    if (!ST || !ST.webglOk()) return fallback();
    try { await ST.loadLibs(); } catch (e) { return fallback(); }
    const T = window.THREE;
    host.innerHTML = `<div class="lx"><div class="lx-hud" id="lxhud"></div><div class="lx-count" id="lxc"></div><div class="lx-txt"></div><div class="lx-sub"></div><div class="lx-cap"></div><div class="lx-fade"></div><button class="btn small lx-skip" type="button">Überspringen ⏭</button></div>`;
    const box = host.querySelector(".lx"), txt = box.querySelector(".lx-txt"), sub = box.querySelector(".lx-sub"), cnt = box.querySelector("#lxc"), hud = box.querySelector("#lxhud"), capEl = box.querySelector(".lx-cap"), fadeEl = box.querySelector(".lx-fade");
    let R;
    try { R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); } catch (e) { return fallback(); }
    R.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding;
    box.insertBefore(R.domElement, box.firstChild);
    let done = false, raf = 0;
    const cam = new T.PerspectiveCamera(45, 1, .5, 20000);
    const fit = () => { const w = box.clientWidth || innerWidth, h = box.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    addEventListener("resize", fit); fit();
    const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener("resize", fit);
      try { [A, B].forEach(sc => sc.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) (Array.isArray(x.material) ? x.material : [x.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); })); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); } catch (e) { }
      o.onDone && o.onDone(); };
    box.querySelector(".lx-skip").onclick = finish;

    /* Texturen der Rakete vorbereiten */
    let logo = null; try { if (window.AL_LOGO) logo = await svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="512" height="512">${strip(window.AL_LOGO.mark({ still: true }))}</svg>`); } catch (e) { }
    const tex = { s1: stage1Tex(T), s2: stage2Tex(T, logo), face: await faceTex(T, o.avatar, o.outfit) };
    [tex.s1, tex.s2].forEach(t => t.encoding = T.sRGBEncoding);
    const RK = buildRocket(T, tex), rocket = RK.rocket, P = RK.parts;
    const soft = softTex(T);

    /* ================= Szene A: Startplatz bei Sonnenaufgang ================= */
    const A = new T.Scene();
    A.fog = new T.Fog(0xb08a8f, 900, 11000);
    const sky = skyDome(T); sky.renderOrder = -1; A.add(sky);
    const sunA = new T.DirectionalLight(0xffd2a0, 1.5); sunA.position.set(-800, 120, -500); A.add(sunA);
    const hemi = new T.HemisphereLight(0x8a86c8, 0x2a2338, .75); A.add(hemi);
    const fillA = new T.DirectionalLight(0x9fb4ff, .35); fillA.position.set(300, 200, 600); A.add(fillA);
    const fire = new T.PointLight(0xff9a40, 0, 260, 1.6); fire.position.set(0, 4, 0); A.add(fire);
    const starsA = (() => { const n = 1500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random(), t = Math.random() * 6.283, rr = 8000; p[i * 3] = rr * Math.sqrt(1 - u * u) * Math.cos(t); p[i * 3 + 1] = rr * u; p[i * 3 + 2] = rr * Math.sqrt(1 - u * u) * Math.sin(t); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); return new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); })();
    A.add(starsA);
    const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
    const MA = o2 => new T.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0 }, o2));
    const ground = new T.Mesh(new T.PlaneGeometry(30000, 30000), MA({ color: 0x2a2c40 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; A.add(ground);
    /* Startplatz: Beton, Flammengraben, Halteklammern */
    A.add(at(new T.Mesh(new T.BoxGeometry(70, 1, 50), MA({ color: 0x6b6e7b })), 0, -.5, 0));
    A.add(at(new T.Mesh(new T.BoxGeometry(9, .3, 34), MA({ color: 0x15161d })), 0, .02, 6));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, m = new T.Mesh(new T.BoxGeometry(.8, 1.6, .8), MA({ color: 0x4b5563, metalness: .4 })); m.position.set(Math.cos(a) * 2.7, .8, Math.sin(a) * 2.7); A.add(m); }
    /* Startturm: Gitter als ein einziges Objekt (viele Streben) */
    const TX = -9.2, TW2 = 2.6, TH = 54;
    const struts = [];
    const strut = (a, b, th) => struts.push([a, b, th || .28]);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [TX - TW2 + x * TW2 - 0, z * TW2]);
    corners.forEach(([x, z]) => strut(new T.Vector3(x, 0, z), new T.Vector3(x, TH, z), .5));
    for (let yy = 0; yy < TH - .1; yy += 2.7) for (let f = 0; f < 4; f++) { const [x0, z0] = corners[f], [x1, z1] = corners[(f + 1) % 4]; strut(new T.Vector3(x0, yy, z0), new T.Vector3(x1, yy + 2.7, z1)); strut(new T.Vector3(x1, yy, z1), new T.Vector3(x0, yy + 2.7, z0)); strut(new T.Vector3(x0, yy, z0), new T.Vector3(x1, yy, z1), .22); }
    { const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), MA({ color: 0x9b2323, roughness: .6, metalness: .3 }), struts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      struts.forEach(([a, b, th], i) => { const v = b.clone().sub(a), L = v.length(); q.setFromUnitVectors(up, v.normalize()); m4.compose(a.clone().add(b).multiplyScalar(.5), q, new T.Vector3(th, L, th)); im.setMatrixAt(i, m4); }); A.add(im); }
    A.add(at(new T.Mesh(new T.BoxGeometry(TW2 * 2 + 1, .6, TW2 * 2 + 1), MA({ color: 0x7f1d1d })), TX - TW2, TH, 0));
    const topLight = new T.Mesh(new T.SphereGeometry(.45, 12, 8), new T.MeshBasicMaterial({ color: 0xff4040 })); topLight.position.set(TX - TW2, TH + 1, 0); A.add(topLight);
    const topGlow = ST.glowSprite(T, "rgba(255,60,60,.9)", 6); topGlow.position.copy(topLight.position); A.add(topGlow);
    /* Zugangsarme (schwenken bei T–6 weg) */
    const arms = [[Y(812), 0], [Y(560), .25]].map(([ay, d]) => { const p = new T.Group(); p.position.set(TX, ay, 0); A.add(p);
      const L = -TX - 2.15; const b = new T.Mesh(new T.BoxGeometry(L, 1.3, 1.6), MA({ color: 0xa1a1aa, metalness: .4, roughness: .5 })); b.position.x = L / 2; p.add(b);
      if (d === 0) { const w = new T.Mesh(new T.BoxGeometry(1.4, 2.4, 2.4), MA({ color: 0xe5e7eb })); w.position.set(L - .6, .4, 0); p.add(w); }
      return { p, d }; });
    /* Blitzableiter und Flutlichtmasten */
    [[-44, 45, -20], [44, 45, -20], [-75, 26, 25], [75, 26, 25]].forEach(([x, h, z]) => { const m = new T.Mesh(new T.CylinderGeometry(.35, .6, h, 8), MA({ color: 0x4b5563 })); m.position.set(x, h / 2, z); A.add(m);
      const l = ST.glowSprite(T, "rgba(253,230,138,.95)", 9); l.position.set(x, h + .5, z); A.add(l); });
    /* Berge in der Ferne (Alpen) und Hügel */
    { const rnd = (() => { let s = 11; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
      const mtn = MA({ color: 0x3b3f6b, flatShading: true }), snow = MA({ color: 0xf2ece6, flatShading: true }), hill = MA({ color: 0x262a4a, flatShading: true });
      for (let i = 0; i < 46; i++) { const a = -2.6 + i / 46 * 5.2 + (rnd() - .5) * .08, d = 6500 + rnd() * 2500, h = 800 + rnd() * 1400, r0 = 900 + rnd() * 700;
        const m = new T.Mesh(new T.ConeGeometry(r0, h, 6), mtn); m.position.set(Math.sin(a) * d, h / 2 - 10, -Math.cos(a) * d); m.rotation.y = rnd() * 3; A.add(m);
        if (h > 1300) { const c = new T.Mesh(new T.ConeGeometry(r0 * .3, h * .27, 6), snow); c.position.set(m.position.x, h - h * .135 - 6, m.position.z); c.rotation.y = m.rotation.y; A.add(c); } }   /* Kappe etwas breiter und höher als der Berg: sonst liegen die Flächen aufeinander und flackern */
      for (let i = 0; i < 30; i++) { const a = rnd() * 6.283, d = 900 + rnd() * 900, h = 40 + rnd() * 120, r0 = 250 + rnd() * 300;
        const m = new T.Mesh(new T.ConeGeometry(r0, h, 7), hill); m.position.set(Math.sin(a) * d, h / 2 - 5, -Math.cos(a) * d); A.add(m); } }
    /* Wolkendecke */
    const cTex = cloudTex(T), cloudsA = [];
    for (let i = 0; i < 46; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: cTex, transparent: true, depthWrite: false, opacity: .3 + Math.random() * .3, color: 0xfff4ec, fog: false }));
      const w = 90 + Math.random() * 160; s.scale.set(w, w * .5, 1); const a = Math.random() * 6.283, d = 70 + Math.random() * 260; s.position.set(Math.cos(a) * d, 260 + Math.random() * 260, Math.sin(a) * d); if (Math.hypot(s.position.x - 26, s.position.z - 62) < 70) s.position.z -= 150; A.add(s); cloudsA.push(s); }
    /* Dampfkegel beim Überschallflug: liegt eng am oberen Teil der Rakete (vorne schmal)
       und weitet sich nach hinten, also nach unten. Vorne dicht, hinten löst er sich auf. */
    const vaporTex = (() => { const [c, g] = canvas(64, 256), gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(.12, "rgba(255,255,255,.7)"); gr.addColorStop(.55, "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256); return new T.CanvasTexture(c); })();
    const MACH_TOP = Y(250), MACH_H = 12;
    const machGeo = new T.CylinderGeometry(2.35, 7, MACH_H, 48, 1, true); machGeo.translate(0, -MACH_H / 2, 0);   /* Ursprung = vorderer, schmaler Rand */
    const machRing = new T.Mesh(machGeo, new T.MeshBasicMaterial({ map: vaporTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false })); A.add(machRing);
    const smoke = Particles(T, 520, soft, false); A.add(smoke.obj);
    A.add(rocket); rocket.position.y = 1.6;

    /* ================= Szene B: im All (Stufen, Station, Erde) ================= */
    const B = new T.Scene(); B.background = new T.Color(0x000004);
    const sunDir = new T.Vector3(-.55, .45, .7).normalize();
    const sunB = new T.DirectionalLight(0xfff4e0, 1.7); sunB.position.copy(sunDir).multiplyScalar(500); B.add(sunB);
    B.add(new T.HemisphereLight(0x8fb4ff, 0x0b1430, .35));
    const eLight = new T.DirectionalLight(0x6aa8ff, .3); eLight.position.set(0, -1, 0); B.add(eLight);
    { const n = 2600, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, rr = 15000; p[i * 3] = rr * Math.sqrt(1 - u * u) * Math.cos(t); p[i * 3 + 1] = rr * u; p[i * 3 + 2] = rr * Math.sqrt(1 - u * u) * Math.sin(t); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); var starsB = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false })); B.add(starsB); }
    const sunS = ST.glowSprite(T, "rgba(255,240,200,.9)", 2600); sunS.position.copy(sunDir).multiplyScalar(14000); B.add(sunS);
    const RE = 6000, { earthG, earth, clouds } = ST.buildEarth(T, RE, sunDir, 1.012); B.add(earthG);
    earth.rotation.set(.12, 4.75, .1); clouds.rotation.copy(earth.rotation);
    const EC = new T.Vector3(0, -RE - 420, 0); earthG.position.copy(EC);
    const stB = ST.buildStation(T, [], { noCapsule: true }); const station = stB.station; station.visible = false; B.add(station);
    const SP = new T.Vector3(160, -40, -300); station.position.copy(SP); station.rotation.y = -.25;
    const portLocal = new T.Vector3(0, stB.TY + 3, 0);
    const puffs = Particles(T, 200, soft, false); B.add(puffs.obj);
    const dockGlow = ST.glowSprite(T, "rgba(94,234,212,.9)", 10); dockGlow.visible = false; B.add(dockGlow);
    const marker = new T.Sprite(new T.SpriteMaterial({ map: soft, color: 0xfde68a, sizeAttenuation: false, depthTest: false, transparent: true })); marker.scale.set(.03, .03, 1); marker.visible = false; B.add(marker);
    const markRing = new T.Sprite(new T.SpriteMaterial({ map: (() => { const [c, g] = canvas(64, 64); g.strokeStyle = "rgba(94,234,212,.9)"; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); return new T.CanvasTexture(c); })(), sizeAttenuation: false, depthTest: false, transparent: true }));
    markRing.scale.set(.06, .06, 1); markRing.visible = false; B.add(markRing);

    /* ---------- Texte, HUD, Geräusche ---------- */
    const said = {};
    const say = (k, a, b) => { if (said[k]) return; said[k] = 1; txt.textContent = a; sub.textContent = b || ""; txt.classList.remove("on"); void txt.offsetWidth; txt.classList.add("on"); };
    const hudLine = (k, s) => { if (said["h" + k]) return; said["h" + k] = 1; const d = document.createElement("div"); d.textContent = s; hud.appendChild(d); while (hud.children.length > 5) hud.firstChild.remove(); };
    const snd = n => o.sound && o.sound(n), once = (k, f) => { if (!said["o_" + k]) { said["o_" + k] = 1; f(); } };
    const fade = a => { fadeEl.style.opacity = a.toFixed(3); };

    const v3 = (x, y, z) => new T.Vector3(x, y, z), look = new T.Vector3(), camP = new T.Vector3(), tmp = new T.Vector3();
    const Rnd = Math.random;
    let t0 = performance.now(), last = t0, scene = A;
    function dockSetup() { if (said.dockSetup) return; said.dockSetup = 1; station.visible = true; P.stage1.visible = P.stage2.visible = P.tower.visible = false; P.capsule.position.set(0, P.capsule.userData.c, 0); P.capsule.rotation.set(0, 0, 0); setFlame(RK.f1, false); setFlame(RK.f2, false); RK.glow.visible = false; puffs.list.length = 0; hud.innerHTML = ""; capEl.style.opacity = 0; if (rocket.parent !== B) B.add(rocket); scene = B; }

    function frame(now) {
      if (done) return;
      raf = requestAnimationFrame(frame);
      const t = window.__lxT != null ? window.__lxT : (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;   /* __lxT: nur zum Testen */
      if (t > T_END) return finish();
      smoke.setScale(R.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)));
      puffs.setScale(R.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)));

      /* ====================== Szene 1: Startrampe bis hoch in den Himmel ====================== */
      if (t < T_SPACE) {
        scene = A;
        const alt = altAt(t), ry = 1.6 + alt; rocket.position.y = ry;
        const h = clamp(alt / 800, 0, 1);
        // Himmel und Dunst werden mit der Höhe dunkler
        const mixC = (a, b) => new T.Color(a).lerp(new T.Color(b), h);
        const U = sky.material.uniforms; U.c0.value.copy(mixC(0x1b2a5c, 0x000003)); U.c1.value.copy(mixC(0x6d5a8f, 0x02040e)); U.c2.value.copy(mixC(0xf09a6b, 0x050a20)); U.c3.value.copy(mixC(0xffd6a0, 0x081030)); U.sk.value = 1 - h;
        A.fog.color.copy(mixC(0xb08a8f, 0x050a20)); A.fog.far = 11000 + h * 20000;
        starsA.material.opacity = clamp((alt - 250) / 350, 0, 1) * .9;
        hemi.intensity = .75 * (1 - h * .6); sunA.intensity = 1.5;
        // Kamera
        const zWin = ease(seg(t, 2.2, 3.4)) * (1 - ease(seg(t, 4.6, 6.2)));
        const wide = v3(lerp(44, 38, seg(t, 0, 6)), lerp(14, 18, seg(t, 0, 6)), lerp(98, 88, seg(t, 0, 6))), wideL = v3(-3, 26, 0);
        const winP = v3(1.2, Y(158) + 1.6 + .2, 7.5), winL = v3(0, Y(158) + 1.6, 0);
        if (t < T_LIFT) {
          camP.copy(wide).lerp(winP, zWin); look.copy(wideL).lerp(winL, zWin);
          if (t > 6.2) { const k = seg(t, 6.2, T_LIFT); camP.set(lerp(38, 30, k), lerp(18, 8, k), lerp(88, 70, k)); look.set(-2, lerp(26, 24, k), 0); }
        } else {
          // Kamera bleibt erst am Boden und schaut nach oben, dann fliegt sie mit
          const k = ease(seg(alt, 20, 260));
          const ground = v3(30, 8, 70), follow = v3(26, ry - 8, 62);
          camP.copy(ground).lerp(follow, k);
          look.set(0, ry + 22, 0);
        }
        const shake = (t > T_IGN ? 1 : 0) * (t < T_LIFT + 3 ? .5 * (1 - seg(t, T_LIFT, T_LIFT + 3)) : 0) + (t > 16.3 && t < 17.6 ? .3 : 0);
        cam.position.copy(camP).add(v3((Rnd() - .5) * shake, (Rnd() - .5) * shake, 0)); cam.near = 1.5; cam.far = 20000; cam.updateProjectionMatrix(); cam.lookAt(look);
        sky.position.copy(cam.position); starsA.position.copy(cam.position);
        topGlow.visible = t % 1 < .5;
        // Zugangsarme
        const arm = ease(seg(t, T_CD + 3, T_CD + 4.6));
        arms.forEach(a => { const kk = clamp(arm * 1.3 - a.d, 0, 1); a.p.rotation.y = kk * 1.25; });
        // Triebwerke, Flamme, Licht
        const engine = t > T_IGN;
        const fLen = (t < T_LIFT ? lerp(6, 14, seg(t, T_IGN, T_IGN + .6)) : 18) + clamp(alt / 25, 0, 30);
        setFlame(RK.f1, engine, fLen, alt > 450); RK.glow.visible = engine; RK.glow.scale.setScalar(engine ? 12 + Rnd() * 4 : 0);
        fire.intensity = engine ? (alt < 120 ? 3.2 : 3.2 * clamp(1 - (alt - 120) / 200, 0, 1)) * (.85 + Rnd() * .3) : 0;
        // Dampf aus dem kalten Treibstoff bis zum Start
        if (t < T_LIFT + .3) for (let i = 0; i < 2; i++) { const s = Rnd() < .5 ? -1 : 1, a = Rnd() * 6.283; smoke.add({ x: Math.cos(a) * 2.2, y: ry + 6 + Rnd() * 18, z: Math.sin(a) * 2.2, vx: Math.cos(a) * (.5 + Rnd() * 1.5), vy: -1.2 - Rnd(), vz: Math.sin(a) * (.5 + Rnd() * 1.5), r: .8, gr: 1.2, max: 2.6, a: .32, c: [.94, .96, 1] }); }
        // Rauch: am Boden seitlich aus dem Flammengraben, später als Spur
        if (engine && alt < 140) for (let i = 0; i < 7; i++) { const s = Rnd() < .5 ? -1 : 1, low = alt < 8;
          smoke.add({ x: (Rnd() - .5) * 4, y: 1 + Rnd() * 2, z: low ? s * (4 + Rnd() * 3) : (Rnd() - .5) * 4, vx: (Rnd() - .5) * 10, vy: 1 + Rnd() * 3, vz: low ? s * (16 + Rnd() * 34) : (Rnd() - .5) * 10, r: 3 + Rnd() * 3, gr: 5, max: 7, a: .75, drag: .985,
            hot: 1, cf: p => { const k = clamp(1 - p.life / 1.1, 0, 1); return [lerp(.82, 1, k), lerp(.8, .78, k), lerp(.84, .45, k)]; } }); }
        if (engine && alt >= 8 && alt < 700) for (let i = 0; i < 3; i++) smoke.add({ x: (Rnd() - .5) * 1.4, y: ry - 6 - Rnd() * 6, z: (Rnd() - .5) * 1.4, vx: (Rnd() - .5) * 2, vy: -4, vz: (Rnd() - .5) * 2, r: 2.4, gr: 3.2, max: 6, a: .55, c: [.88, .87, .9], drag: .99 });
        smoke.step(dt);
        // Überschallknall: Dampfkragen um die Rakete
        const mk = t > 16.3 && t < 17.8 ? Math.sin(seg(t, 16.3, 17.8) * Math.PI) : 0;
        machRing.visible = mk > 0; machRing.material.opacity = .95 * mk * (.9 + Rnd() * .1); machRing.position.set(0, ry + MACH_TOP, 0); machRing.scale.set(1 + mk * .25, .7 + mk * .5, 1 + mk * .25);
        // Bildunterschrift beim Fenster
        capEl.textContent = zWin > .9 && t < 4.6 ? "Das bist du – in der Kapsel ganz oben!" : ""; capEl.style.opacity = zWin > .9 && t < 4.6 ? 1 : 0;
        // Texte, Countdown, Geräusche
        if (t < 2.2) say("pad", "ASTROLAB", "Startrampe · Mission ins All"); else if (t < T_CD) once("padclr", () => { txt.textContent = ""; sub.textContent = ""; });
        if (t >= T_CD && t < T_LIFT) { const n = 10 - Math.floor((t - T_CD) / ((T_LIFT - T_CD) / 10)); if (n >= 0 && n <= 10 && !said["c" + n]) { said["c" + n] = 1; cnt.textContent = n > 0 ? "T – " + n : "T – 0"; cnt.classList.remove("on"); void cnt.offsetWidth; cnt.classList.add("on"); if (n > 0) snd("beep"); } txt.textContent = ""; sub.textContent = ""; }
        if (t > T_CD + .2) hudLine(1, "✓ Treibstoff geladen");
        if (t > T_CD + 1.6) hudLine(2, "✓ Kapsel geschlossen");
        if (t > T_CD + 3.2) hudLine(3, "✓ Zugangsarme zurück");
        if (t > T_IGN) { hudLine(4, "✓ Triebwerke gezündet"); once("ign", () => snd("launch")); }
        if (t > T_LIFT) { cnt.textContent = ""; hudLine(5, "✓ Abgehoben"); once("lift", () => { snd("go"); say("lift", "Abheben!", "Die Rakete steigt in den Himmel"); }); }
        if (t > 16.3) once("mach", () => say("mach", "Schneller als der Schall!", "Die Luft wird dünner, der Himmel dunkler"));
        fade(t > 19.4 ? seg(t, 19.4, T_SPACE) : 0);
      }

      /* ====================== Szene 2: im All – Stufen trennen sich ====================== */
      else if (t < T_DOCK) {
        if (scene !== B) { scene = B; hud.innerHTML = ""; capEl.style.opacity = 0; B.add(rocket); RK.glow.visible = false; setFlame(RK.f1, false); }
        rocket.position.set(0, 0, 0); rocket.rotation.set(0, 0, -1.15);
        const dt1 = Math.max(0, t - T_SEP), dt2 = Math.max(0, t - T_TWR), dt3 = Math.max(0, t - T_CAP);
        const c = n => P[n].userData.c;
        P.stage1.position.set(dt1 * .5, c("stage1") - (1.6 * dt1 * dt1 + 2.2 * dt1), 0); P.stage1.rotation.set(dt1 * .06, 0, dt1 * .14); P.stage1.visible = t < T_SEP + 7;
        P.tower.position.set(0, c("tower") + (3 * dt2 * dt2 + 2.5 * dt2), 0); P.tower.rotation.set(0, 0, -dt2 * .25); P.tower.visible = t < T_TWR + 4;
        P.stage2.position.set(0, c("stage2") - (.9 * dt3 * dt3 + 1.1 * dt3), 0); P.stage2.rotation.set(0, 0, dt3 * .1);
        P.capsule.position.set(0, c("capsule"), 0);
        setFlame(RK.f1, t < T_MECO, 30, true);
        setFlame(RK.f2, t > T_S2 && t < T_CAP - .3, 14 * seg(t, T_S2, T_S2 + .4), true);
        // Kamera seitlich, folgt der Kapsel ein wenig
        const capW = P.capsule.getWorldPosition(tmp);
        cam.near = .5; cam.far = 40000; cam.updateProjectionMatrix();
        cam.position.set(capW.x * .35 + 6, capW.y * .35 + 8, 92 - seg(t, T_SPACE, T_DOCK) * 14); cam.lookAt(capW.x * .5, capW.y * .5 - 4, 0);
        earthG.rotation.z = (t - T_SPACE) * .004;
        // Trenn-Raketen (kleine Wölkchen)
        const burst = (k, part, ly, n) => once(k, () => { const w = new T.Vector3(0, ly, 0); rocket.localToWorld(w); for (let i = 0; i < n; i++) puffs.add({ x: w.x, y: w.y, z: w.z, vx: (Rnd() - .5) * 14, vy: (Rnd() - .5) * 14, vz: (Rnd() - .5) * 14, r: .6, gr: 2.4, max: 1.4, a: .5, c: [.92, .94, .98] }); });
        if (t > T_SEP) burst("p1", 0, Y(470), 16);
        if (t > T_TWR) burst("p2", 0, Y(102), 8);
        if (t > T_CAP) burst("p3", 0, Y(262), 10);
        
        puffs.step(dt);
        if (t < T_MECO) once("s2a", () => say("orbit1", "Fast im All!", "Die erste Stufe arbeitet mit voller Kraft"));
        if (t > T_MECO) once("meco", () => { snd("blip"); say("meco", "Brennschluss", "Der Treibstoff der ersten Stufe ist leer"); });
        if (t > T_SEP) once("sep", () => { snd("thrust"); say("sep", "Stufentrennung", "Die erste Stufe fällt zurück zur Erde"); });
        if (t > T_TWR) once("twr", () => { snd("blip"); say("twr", "Rettungsturm ab", "Er wird nicht mehr gebraucht"); });
        if (t > T_CAP) once("cap", () => { snd("thrust"); say("cap", "Kapsel trennt sich ab", "Jetzt fliegst du allein weiter"); });
        fade(t < T_SPACE + .6 ? 1 - seg(t, T_SPACE, T_SPACE + .6) : t > T_DOCK - .5 ? seg(t, T_DOCK - .5, T_DOCK) : 0);
      }

      /* ====================== Szene 3: Anflug und Andocken an der Raumstation ====================== */
      else if (t < T_ZOOM) {
        dockSetup();
        station.updateMatrixWorld(true);
        const port = station.localToWorld(portLocal.clone()), axis = v3(0, 1, 0).applyQuaternion(station.quaternion);
        // Kapsel steht kopfüber über dem Andockstutzen: Nase zeigt zur Station
        const k = ease(seg(t, T_DOCK, T_CONTACT)), gap = lerp(34, 0, k);
        rocket.rotation.set(0, 0, Math.PI); rocket.position.copy(port).addScaledVector(axis, gap + Y(102) - .05);
        rocket.position.x += (1 - k) * 3;
        station.position.y = SP.y + Math.sin(t * .5) * .2;
        stB.wings.forEach(w => w.rotation.x = Math.sin(t * .15) * .35);
        stB.beacons.forEach(b => { b.s.visible = Math.sin(t * 3 + b.ph) > 0; });
        const mid = port.clone().addScaledVector(axis, 16);
        const cp = v3(30, 6, 58).add(mid); cam.position.copy(cp).add(v3(-seg(t, T_DOCK, T_ZOOM) * 8, 0, 0)); cam.near = .5; cam.far = 40000; cam.updateProjectionMatrix(); cam.lookAt(mid);
        // Steuerdüsen beim Bremsen
        if (t > T_CONTACT - 2 && t < T_CONTACT && Rnd() < .5) { const w = new T.Vector3((Rnd() < .5 ? -1 : 1) * 2.2, Y(230), 0); rocket.localToWorld(w); puffs.add({ x: w.x, y: w.y, z: w.z, vx: (Rnd() - .5) * 6, vy: (Rnd() - .5) * 6, vz: (Rnd() - .5) * 6, r: .4, gr: 1.6, max: .8, a: .7, c: [.95, .96, 1] }); }
        puffs.step(dt);
        if (t > T_CONTACT) { const kk = seg(t, T_CONTACT, T_CONTACT + .8); dockGlow.visible = kk < 1; dockGlow.position.copy(port); dockGlow.scale.setScalar(4 + kk * 16); dockGlow.material.opacity = 1 - kk; }
        once("app", () => { say("app", "Anflug auf die Raumstation", "Das wird dein Zuhause im All"); snd("radio"); });
        if (t > T_CONTACT - 2.2) once("dock1", () => say("dock1", "Andocken …", "Ganz langsam und vorsichtig"));
        if (t > T_CONTACT) once("dock2", () => { snd("chime"); say("dock2", "Angedockt! ✓", "Willkommen auf deiner Raumstation"); });
        fade(t < T_DOCK + .5 ? 1 - seg(t, T_DOCK, T_DOCK + .5) : 0);
      }

      /* ====================== Szene 4: Rauszoomen bis zur ganzen Erde ====================== */
      else {
        dockSetup(); if (!said.zoomPos) { said.zoomPos = 1; rocket.rotation.set(0, 0, Math.PI); station.updateMatrixWorld(true); rocket.position.copy(station.localToWorld(portLocal.clone())).add(v3(0, Y(102) - .05, 0)); scene = B; B.add(rocket); }
        const k = ease(seg(t, T_ZOOM, T_END - 1.2));
        station.updateMatrixWorld(true);
        const port = station.localToWorld(portLocal.clone()), mid = port.clone().addScaledVector(v3(0, 1, 0).applyQuaternion(station.quaternion), 16);
        stB.beacons.forEach(b => { b.s.visible = Math.sin(t * 3 + b.ph) > 0; });
        const start = v3(30 - 8, 6, 58).add(mid), dir = start.clone().sub(mid).normalize().lerp(v3(.3, .4, .87).normalize(), k).normalize();
        const d = Math.exp(lerp(Math.log(start.distanceTo(mid)), Math.log(23000), k));
        cam.position.copy(mid).addScaledVector(dir, d);
        cam.near = Math.max(.5, d * .01); cam.far = d + RE * 3; cam.updateProjectionMatrix();
        look.copy(mid).lerp(v3(EC.x, EC.y + 1700, EC.z), ease(seg(k, .4, 1))); cam.lookAt(look);
        const far = d > 700; marker.visible = markRing.visible = far; marker.position.copy(mid); markRing.position.copy(mid);
        marker.material.color.set(t % .8 < .4 ? 0xfde68a : 0xffffff); markRing.scale.setScalar(.05 + Math.sin(t * 5) * .006);
        earthG.rotation.y = (t - T_ZOOM) * .01;
        once("zoom", () => { say("zoom", "Willkommen im All!", "Deine Raumstation kreist um die Erde – jetzt entdeckst du das Sonnensystem"); snd("radio"); });
        fade(t > T_END - 1 ? seg(t, T_END - 1, T_END) : 0);
      }
      if (scene === B) { starsB.position.copy(cam.position); sunS.position.copy(cam.position).addScaledVector(sunDir, 14000); cam.far = Math.max(cam.far, 32000 + (cam.position.length())); cam.updateProjectionMatrix(); }
      R.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);
  }
  window.AL_LAUNCH3D = { run };
})();
