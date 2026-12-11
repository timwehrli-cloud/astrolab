/* =====================================================================
   Astrolab · Raumstation in echtem 3D (three.js)
   AL_ST3D.mount(host, { mods }, onTab) → Promise<{ dispose }>
   - drehen (ziehen), zoomen (Mausrad / zwei Finger / Knöpfe)
   - Quartier, Missionskontrolle und Logbuch sind antippbar
   - gleicher Stil wie die Mondbasis: weisse Module, Goldringe, türkise Lichter
   Fällt WebGL aus, zeigt die App weiter die gezeichnete Ansicht.
   ===================================================================== */
(function () {
  let loading = null;
  const V = () => (window.AL_V || "1");
  function loadLibs() {
    if (window.THREE && window.THREE.OrbitControls) return Promise.resolve();
    if (loading) return loading;
    const add = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    loading = (window.THREE ? Promise.resolve() : add("lib/three.min.js?v=" + V())).then(() => add("lib/OrbitControls.js?v=" + V()));
    loading.catch(() => { loading = null; });
    return loading;
  }
  function webglOk() { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch (e) { return false; } }

  /* Solarzellen-Textur (blau mit feinem Raster) */
  function solarTex(T) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 128, 256); gr.addColorStop(0, "#2B3F8F"); gr.addColorStop(.5, "#4A67D6"); gr.addColorStop(1, "#1E2C6B");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 256); g.strokeStyle = "rgba(170,190,240,.55)"; g.lineWidth = 1.2;
    for (let x = 0; x <= 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    for (let y = 0; y <= 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
    g.fillStyle = "#C9A227"; g.fillRect(60, 0, 8, 256);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function glowSprite(T, col, size) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.12, col); r.addColorStop(.45, col.replace(/[\d.]+\)$/, ".25)")); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(size, size, 1); return s;
  }

  /* Baut die Station (wird auch in der 3D-Startsequenz verwendet) */
  function buildStation(T, mods, opt) {
    opt = opt || {};
    mods = mods instanceof Set ? mods : new Set(mods || []);
    /* ---------- Station ---------- */
    const M = c => new T.MeshStandardMaterial(c);
    const mat = {
      hull: M({ color: 0xc9d0da, roughness: .5, metalness: .25 }), facet: M({ color: 0xcfd6df, roughness: .45, metalness: .3, flatShading: true }),
      gold: M({ color: 0xd9a441, roughness: .3, metalness: .85 }), dark: M({ color: 0x2b3445, roughness: .55, metalness: .4 }),
      glow: M({ color: 0x14b8a6, emissive: 0x2dd4bf, emissiveIntensity: 1, roughness: .3 }), warm: M({ color: 0xfde68a, emissive: 0xfbbf24, emissiveIntensity: 1.2 }),
      red: M({ color: 0xe23b3b, emissive: 0x7f1010, emissiveIntensity: .5, roughness: .45 }), green: M({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: .6, flatShading: true }),
      purple: M({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.4 }), glass: M({ color: 0xbfe9ff, transparent: true, opacity: .3, roughness: .05, metalness: .1, depthWrite: false, side: T.DoubleSide }),
      metal: M({ color: 0x9aa4b2, roughness: .35, metalness: .7 }), rad: M({ color: 0xcbd5e1, roughness: .6, metalness: .05, side: T.DoubleSide })
    };
    const st = solarTex(T); mat.solar = M({ map: st, roughness: .35, metalness: .55, emissive: 0x0b1a44, emissiveIntensity: .6, side: T.DoubleSide }); mat.solar.map.encoding = T.sRGBEncoding;
    const station = new T.Group();
    const clickable = [];
    const add = (par, geo, m, pos, rot, tab) => { const me = new T.Mesh(geo, mat[m]); if (pos) me.position.set(pos[0], pos[1], pos[2]); if (rot) me.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(me); if (tab) { me.userData.tab = tab; clickable.push(me); } return me; };
    const cylX = (r, len, s) => new T.CylinderGeometry(r, r, len, s || 32).rotateZ(Math.PI / 2);
    const rod = (par, a, b, r, m) => { const v = new T.Vector3().subVectors(b, a), me = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 8), mat[m]); me.position.copy(a).add(b).multiplyScalar(.5); me.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); par.add(me); return me; };
    const beacons = [];
    const beacon = (par, pos, col) => { const b = add(par, new T.SphereGeometry(.28, 12, 8), col === "red" ? "red" : "glow", pos); const s = glowSprite(T, col === "red" ? "rgba(255,80,80,.9)" : "rgba(80,255,160,.9)", 3); s.position.set(pos[0], pos[1], pos[2]); par.add(s); beacons.push({ b, s, ph: Math.random() * 6 }); };
    /* Gitterträger */
    const TY = 6.2, TL2 = 66;
    { const tr = new T.Group(); tr.position.y = TY; station.add(tr);
      for (const [y, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) add(tr, cylX(.16, TL2, 8), "metal", [0, y, z]);
      for (let x = -TL2 / 2; x < TL2 / 2; x += 2.2) { rod(tr, new T.Vector3(x, -.9, .9), new T.Vector3(x + 2.2, .9, .9), .09, "metal"); rod(tr, new T.Vector3(x, -.9, -.9), new T.Vector3(x + 2.2, .9, -.9), .09, "metal"); rod(tr, new T.Vector3(x, .9, -.9), new T.Vector3(x + 2.2, .9, .9), .09, "metal"); rod(tr, new T.Vector3(x, -.9, .9), new T.Vector3(x, -.9, -.9), .07, "metal"); }
      for (const x of [-TL2 / 2, -13, 13, TL2 / 2]) add(tr, new T.BoxGeometry(1.2, 2.4, 2.4), "gold", [x, 0, 0]);
      beacon(tr, [-TL2 / 2 - .8, 0, 0], "red"); beacon(tr, [TL2 / 2 + .8, 0, 0], "green"); }
    /* Solarflügel an den Enden (drehen sich langsam zur Sonne) */
    const wings = [];
    const wing = (x, y, h, w) => { const g = new T.Group(); g.position.set(x, TY + y, 0); station.add(g); add(g, new T.CylinderGeometry(.25, .25, h + 2, 10), "metal", [0, (h / 2 + 1) * Math.sign(y), 0]);
      for (const dz of [-1, 1]) add(g, new T.BoxGeometry(w, h, .14), "solar", [0, (h / 2 + 1.6) * Math.sign(y), dz * (w / 2 + .5)], [0, Math.PI / 2, 0]);
      add(g, new T.BoxGeometry(1.4, .6, 1.4), "gold", [0, 1.2 * Math.sign(y), 0]); wings.push(g); return g; };
    for (const x of [-30, 30]) { wing(x, 1.4, 17, 7); wing(x, -1.4, 17, 7); }
    if (mods.has("solar")) for (const x of [-18, 18]) { wing(x, 1.4, 10, 5); }
    /* Kühlpaneele */
    for (const x of [-14, 14]) { const r = add(station, new T.BoxGeometry(4.5, 9, .12), "rad", [x, TY - 6, 0], [0, 0, 0]); r.rotation.y = .5; }
    /* Missionskontrolle: Kugel aus Dreiecken */
    const hub = new T.Group(); station.add(hub);
    add(hub, new T.IcosahedronGeometry(4.6, 1), "facet", [0, 0, 0], null, "missions");
    add(hub, new T.TorusGeometry(4.75, .32, 12, 64), "gold", [0, 0, 0], [Math.PI / 2, 0, 0], "missions");
    add(hub, new T.TorusGeometry(4.55, .14, 10, 64), "glow", [0, -1.4, 0], [Math.PI / 2, 0, 0], "missions");
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, w = add(hub, new T.CylinderGeometry(.55, .55, .3, 20), "glow", [Math.cos(a) * 3.85, 1.9, Math.sin(a) * 3.85], null, "missions"); w.lookAt(Math.cos(a) * 10, 1.9 + 3, Math.sin(a) * 10); w.rotateX(Math.PI / 2); }
    add(hub, new T.CylinderGeometry(.9, .9, 2.4, 20), "hull", [0, 5.2, 0]); add(hub, new T.CylinderGeometry(1, 1, .4, 20), "gold", [0, 5.2, 0]);
    add(hub, new T.CylinderGeometry(1, 1, 1.6, 20), "hull", [0, -5.2, 0], null, "missions"); add(hub, new T.CylinderGeometry(1.25, 1.25, .25, 24), "glow", [0, -6, 0], null, "missions");
    /* angedockte Kapsel oben auf dem Träger */
    { const k = new T.Group(); k.position.set(0, TY + 1, 0); station.add(k); add(k, new T.CylinderGeometry(.8, .8, 2, 16), "hull", [0, 1, 0]);
      if (opt.noCapsule) { add(k, new T.TorusGeometry(.85, .12, 10, 32), "glow", [0, 2, 0], [Math.PI / 2, 0, 0]); } else { add(k, new T.CylinderGeometry(1.1, 1.6, 2.6, 24), "hull", [0, 3.3, 0]); add(k, new T.CylinderGeometry(.4, 1.1, 1.2, 24), "hull", [0, 5.2, 0]); add(k, new T.BoxGeometry(.7, .5, .2), "glow", [0, 3.6, 1.35]); } }
    /* Wohnmodul (Quartier) und Labor (Logbuch) als liegende Zylinder */
    const capsule = (x0, x1, tab, extra) => { const g = new T.Group(); station.add(g); const len = Math.abs(x1 - x0), cx = (x0 + x1) / 2, r = 2.3;
      add(g, cylX(r, len, 40), "hull", [cx, 0, 0], null, tab); add(g, new T.SphereGeometry(r, 32, 16, 0, Math.PI), "hull", [x1, 0, 0], [0, x1 > 0 ? -Math.PI / 2 : Math.PI / 2, 0], tab);
      for (const f of [.12, .45, .78]) add(g, new T.TorusGeometry(r + .05, .22, 10, 48), "gold", [x0 + (x1 - x0) * f, 0, 0], [0, Math.PI / 2, 0], tab);
      add(g, new T.BoxGeometry(len * .82, .38, .2), "glow", [cx, .2, r - .02], null, tab); add(g, new T.BoxGeometry(len * .82, .38, .2), "glow", [cx, .2, -r + .02], null, tab);
      add(g, cylX(1.3, 1.2, 24), "metal", [x0 + Math.sign(x1 - x0) * .2, 0, 0], null, tab);
      if (extra) extra(g, cx, len, r); return g; };
    const quarters = capsule(-4.6, -17, "quarters", (g, cx) => { for (const dx of [-3, 0, 3]) { add(g, new T.CylinderGeometry(.55, .55, .3, 20), "warm", [cx + dx, -.7, 2.2], [Math.PI / 2, 0, 0], "quarters"); add(g, new T.TorusGeometry(.6, .12, 8, 24), "dark", [cx + dx, -.7, 2.32], null, "quarters"); } });
    const lab = capsule(4.6, 17, "log", (g, cx) => { add(g, new T.BoxGeometry(2.6, 1.3, .25), "glow", [cx - 2, -.8, 2.25], null, "log"); add(g, new T.BoxGeometry(1.2, 1.3, .25), "glow", [cx + 2, -.8, 2.25], null, "log"); });
    beacon(quarters, [-17.5, 2.2, 0], "red"); beacon(lab, [17.5, 2.2, 0], "green");
    /* Verbindungen zum Träger */
    for (const x of [-10, 10]) rod(station, new T.Vector3(x, 2.2, 0), new T.Vector3(x, TY - .9, 0), .45, "metal");
    /* Ausbau-Module */
    if (mods.has("garten")) { const g = new T.Group(); g.position.set(-11, -5.6, 0); station.add(g); rod(station, new T.Vector3(-11, -2.2, 0), new T.Vector3(-11, -3.9, 0), .5, "metal");
      add(g, cylX(1.8, 9, 32), "glass"); add(g, cylX(1.2, 8.6, 20), "purple").scale.set(1, .25, .25); for (let i = 0; i < 7; i++) add(g, new T.SphereGeometry(.55, 10, 8), "green", [-3.6 + i * 1.2, -.6, (i % 2 ? .5 : -.5)]);
      for (const x of [-4.5, -1.5, 1.5, 4.5]) add(g, new T.TorusGeometry(1.85, .1, 8, 32), "gold", [x, 0, 0], [0, Math.PI / 2, 0]); }
    if (mods.has("obs")) { const g = new T.Group(); g.position.set(18.6, 0, 0); station.add(g); add(g, new T.SphereGeometry(.9, 16, 12), "dark"); const tb = add(g, new T.CylinderGeometry(.75, .75, 7, 24), "hull", [2.2, 3, 0], [0, 0, -.6]);
      add(g, new T.CylinderGeometry(.85, .85, .5, 24), "gold", [4.1, 5.8, 0], [0, 0, -.6]); add(g, new T.CylinderGeometry(.7, .7, .2, 24), "glow", [4.25, 6.05, 0], [0, 0, -.6]); }
    if (mods.has("dock")) { const g = new T.Group(); g.position.set(11, -6.8, 0); station.add(g); rod(station, new T.Vector3(11, -2.2, 0), new T.Vector3(11, -4.8, 0), .5, "metal");
      add(g, cylX(1.4, 7, 24), "hull"); add(g, new T.ConeGeometry(1.4, 2.6, 24).rotateZ(-Math.PI / 2), "hull", [4.8, 0, 0]); add(g, new T.BoxGeometry(3, .2, 6), "hull", [-1, 0, 0]);
      for (const z of [-3, 3]) add(g, new T.BoxGeometry(1, .5, .3), "red", [-1, 0, z]); add(g, new T.CylinderGeometry(.9, 1.2, .8, 20).rotateZ(Math.PI / 2), "dark", [-3.8, 0, 0]);
      const fl = glowSprite(T, "rgba(255,170,60,.9)", 4); fl.position.set(-4.6, 0, 0); g.add(fl); }
    if (mods.has("antenne")) { const g = new T.Group(); g.position.set(-7, TY + 1, 0); station.add(g); add(g, new T.CylinderGeometry(.15, .15, 3, 8), "metal", [0, 1.5, 0]);
      add(g, new T.SphereGeometry(2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 4), "hull", [0, 5.2, 0], [Math.PI, 0, .5]); add(g, new T.CylinderGeometry(.06, .06, 1.6, 6), "dark", [-.3, 3.9, 0], [0, 0, .5]); beacon(g, [0, 3.2, 0], "red"); }
    return { station, clickable, beacons, wings, TY };
  }
  /* Erde mit Ozean-Glanz, Tag-Nacht-Grenze, Wolken und Lufthülle (auch für die Startsequenz) */
  function buildEarth(T, rad, sunDir, atmK) {
    const earthG = new T.Group();
    /* Erde mit eigenem Shader: Ozeane glänzen in der Sonne, weiche Tag-Nacht-Grenze, blauer Dunst am Rand */
    const TL = new T.TextureLoader(), dayT = TL.load("tex/2k_earth_daymap.jpg"); dayT.anisotropy = 8;
    const earth = new T.Mesh(new T.SphereGeometry(rad, 160, 120), new T.ShaderMaterial({
      uniforms: { map: { value: dayT }, sun: { value: sunDir.clone() } },
      vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
      fragmentShader: `uniform sampler2D map; uniform vec3 sun; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
        void main(){ vec3 col = texture2D(map, vUv).rgb; vec3 N = normalize(vN), V = normalize(cameraPosition - vP), L = normalize(sun);
          float ocean = smoothstep(0.02, 0.14, col.b - max(col.r, col.g) * 0.9);
          float d = dot(N, L), day = smoothstep(-0.12, 0.28, d);
          vec3 lit = col * (0.18 + 1.05 * max(d, 0.0));
          float spec = pow(max(dot(N, normalize(L + V)), 0.0), 70.0) * ocean * day;
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.6);
          vec3 night = col * 0.035 + vec3(0.0, 0.012, 0.035);
          vec3 c = mix(night, lit, day) + spec * vec3(1.0, 0.95, 0.82) * 0.9 + vec3(0.32, 0.58, 1.0) * fres * (0.15 + 0.85 * day) * 0.9;
          gl_FragColor = vec4(c, 1.0); }`
    }));
    earth.rotation.set(.35, 2.2, .2); earthG.add(earth);
    const cloudT = TL.load("tex/2k_earth_clouds.jpg");
    const clouds = new T.Mesh(new T.SphereGeometry(rad * 1.0065, 128, 96), new T.MeshStandardMaterial({ color: 0xffffff, alphaMap: cloudT, transparent: true, opacity: .95, depthWrite: false, roughness: 1 }));
    clouds.rotation.copy(earth.rotation); earthG.add(clouds);
    const atm = new T.Mesh(new T.SphereGeometry(rad * (atmK || 1.039), 96, 64), new T.ShaderMaterial({
      uniforms: { c: { value: new T.Color(0x4fa3ff) } }, side: T.BackSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
      vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 c; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(max(0.0, 1.0 - abs(dot(normalize(-vP), vN))), 2.0); gl_FragColor = vec4(c, f*1.25); }"
    })); earthG.add(atm);
    return { earthG, earth, clouds };
  }

  async function mount(host, o, onTab) {
    if (!webglOk()) throw new Error("kein WebGL");
    await loadLibs();
    const T = window.THREE, mods = new Set((o && o.mods) || []);
    host.innerHTML = `<div class="st3-load">Raumstation wird geladen …</div>`;
    const R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding;
    
    host.innerHTML = ""; host.appendChild(R.domElement);
    const scene = new T.Scene(); scene.background = new T.Color(0x01020a);
    const cam = new T.PerspectiveCamera(40, 1, 2, 5000); cam.position.set(-22, 16, 62);
    const ctl = new T.OrbitControls(cam, R.domElement);
    Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, minDistance: 22, maxDistance: 150, autoRotate: true, autoRotateSpeed: .35, rotateSpeed: .7, zoomSpeed: .8 });
    ctl.target.set(0, 2, 0);
    /* Licht: Sonne von oben links */
    const sunDir = new T.Vector3(-.75, .5, .45).normalize();
    const sun = new T.DirectionalLight(0xfff4e0, 1.55); sun.position.copy(sunDir).multiplyScalar(300); scene.add(sun);
    scene.add(new T.HemisphereLight(0x8fb4ff, 0x0b1430, .35));
    const earthLight = new T.DirectionalLight(0x6aa8ff, .35); earthLight.position.set(0, -1, 0); scene.add(earthLight);
    const sunS = glowSprite(T, "rgba(255,240,200,.9)", 260); sunS.position.copy(sunDir).multiplyScalar(1500); scene.add(sunS);
    /* Sterne */
    { const n = 2200, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, r = 2200; p[i * 3] = r * Math.sqrt(1 - u * u) * Math.cos(t); p[i * 3 + 1] = r * u; p[i * 3 + 2] = r * Math.sqrt(1 - u * u) * Math.sin(t); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false }))); }
    /* Erde, Wolken, Atmosphäre, Mond */
    const TL = new T.TextureLoader(), tex = f => { const t = TL.load("tex/" + f); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    const { earthG, earth, clouds } = buildEarth(T, 460, sunDir); earthG.position.set(0, -520, -120); scene.add(earthG);
    const moon = new T.Mesh(new T.SphereGeometry(16, 48, 32), new T.MeshStandardMaterial({ map: tex("2k_moon.jpg"), roughness: 1 }));
    moon.position.set(420, 260, -900); scene.add(moon);

    const { station, clickable, beacons, wings, TY } = buildStation(T, mods); scene.add(station);
    station.rotation.y = -.25;
    /* Schilder (HTML) über den Modulen */
    const TAGS = [["quarters", "🛏️ Quartier", new T.Vector3(-11, 3.6, 0)], ["missions", "🎯 Missionen", new T.Vector3(0, -7.6, 0)], ["log", "📖 Logbuch", new T.Vector3(11, 3.6, 0)]];
    /* angebaute Module bekommen ein eigenes Schild: Antippen zeigt, was das Modul kann */
    const MODTAG = { antenne: ["📡 Funkantenne", [-7, TY + 8.5, 0]], garten: ["🌱 Gewächshaus", [-11, -8.4, 0]], solar: ["🔆 Turbo", [-18, -4.5, 0]], obs: ["🔭 Observatorium", [21.5, 8.5, 0]], dock: ["🚀 Andockstation", [13, -9.6, 0]] };
    for (const k of Object.keys(MODTAG)) if (mods.has(k)) TAGS.push(["mod:" + k, MODTAG[k][0], new T.Vector3(...MODTAG[k][1])]);
    const tagEls = TAGS.map(([tab, txt]) => { const b = document.createElement("button"); b.type = "button"; b.className = "st3-tag" + (tab.startsWith("mod:") ? " mod" : ""); b.textContent = txt; b.onclick = () => onTab(tab); host.appendChild(b); return b; });
    const ui = document.createElement("div"); ui.className = "st3-ui";
    ui.innerHTML = `<button type="button" data-z="in" aria-label="Näher heran">＋</button><button type="button" data-z="out" aria-label="Weiter weg">－</button><button type="button" data-z="reset" aria-label="Zurück zur Startansicht">⟲</button>`;
    host.appendChild(ui);
    const hint = document.createElement("div"); hint.className = "st3-hint"; hint.textContent = "Ziehen = drehen · zwei Finger / Mausrad = zoomen"; host.appendChild(hint);
    const home = cam.position.clone();
    let zoomTo = null;
    ui.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (!z) return; ctl.autoRotate = false;
      if (z === "reset") { zoomTo = home.clone(); return; }
      const d = cam.position.clone().sub(ctl.target), L = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, d.length() * (z === "in" ? .72 : 1.38))); zoomTo = ctl.target.clone().add(d.setLength(L)); };
    /* Antippen von Modulen */
    const ray = new T.Raycaster(), ptr = new T.Vector2(); let down = null, idleT = 0;
    const onDown = e => { down = [e.clientX, e.clientY]; ctl.autoRotate = false; idleT = performance.now(); };
    const onUp = e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) { down = null; return; } down = null;
      const r = R.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
      const h = ray.intersectObjects(clickable, false)[0]; if (h) onTab(h.object.userData.tab); };
    const onMove = e => { if (down) return; const r = R.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
      R.domElement.style.cursor = ray.intersectObjects(clickable, false).length ? "pointer" : "grab"; };
    R.domElement.addEventListener("pointerdown", onDown); R.domElement.addEventListener("pointerup", onUp); R.domElement.addEventListener("pointermove", onMove);
    ctl.addEventListener("start", () => { ctl.autoRotate = false; idleT = performance.now(); });
    /* Grösse */
    const fit = () => { const w = host.clientWidth || 800, h = host.clientHeight || 500; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(fit); ro.observe(host); fit();
    /* Bildschleife */
    let raf = 0, alive = true; const v = new T.Vector3(), t0 = performance.now();
    function frame(now) {
      if (!alive) return; raf = requestAnimationFrame(frame); const t = (now - t0) / 1000;
      if (zoomTo) { cam.position.lerp(zoomTo, .12); if (cam.position.distanceTo(zoomTo) < .3) zoomTo = null; }
      if (!ctl.autoRotate && !down && now - idleT > 12000) ctl.autoRotate = true;
      ctl.update();
      earth.rotation.y += .00012; clouds.rotation.y += .00018;
      station.position.y = Math.sin(t * .5) * .4; wings.forEach(w => w.rotation.x = Math.sin(t * .15) * .35);
      beacons.forEach(b => { const on = (Math.sin(t * 3 + b.ph) > 0); b.s.visible = on; });
      const W = host.clientWidth, Hh = host.clientHeight;
      TAGS.forEach(([, , p], i) => { v.copy(p).applyMatrix4(station.matrixWorld).project(cam); const el = tagEls[i], vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none"; el.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px, ${((1 - v.y) / 2 * Hh).toFixed(1)}px) translate(-50%, -50%)`; });
      R.render(scene, cam);
    }
    raf = requestAnimationFrame(frame);
    return {
      dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose();
        R.domElement.removeEventListener("pointerdown", onDown); R.domElement.removeEventListener("pointerup", onUp); R.domElement.removeEventListener("pointermove", onMove);
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); if (m.alphaMap) m.alphaMap.dispose(); m.dispose(); }); } });
        R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    };
  }
  window.AL_ST3D = { mount, webglOk, loadLibs, buildStation, buildEarth, glowSprite };
})();
