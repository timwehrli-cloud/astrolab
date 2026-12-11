/* =====================================================================
   Astrolab · Mondbasis in echtem 3D (three.js) – gleiche Module wie das 3D-Druck-Modell
   AL_MOON3D.mount(host, opts, onPick) → Promise<{ update(opts), launch(), dispose() }>
   opts = { built, unlocked:Set, present:[{id, first_name, avatar}], className }
   Gebaute Module: weiss mit Goldringen und Lichtern · noch nicht gebaut: türkiser Bauplan (Gitter)
   ===================================================================== */
(function () {
  let loading = null;
  const V = () => (window.AL_V || "1");
  function loadLibs() {
    if (window.THREE && window.THREE.OrbitControls) return Promise.resolve();
    if (loading) return loading;
    const add = src => new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    loading = (window.THREE ? Promise.resolve() : add("lib/three.min.js?v=" + V())).then(() => window.THREE.OrbitControls ? 0 : add("lib/OrbitControls.js?v=" + V()));
    loading.catch(() => { loading = null; });
    return loading;
  }
  const webglOk = () => (window.AL_ST3D ? window.AL_ST3D.webglOk() : true);
  const EMO = { treff: "🏠", garten: "🌱", obs: "🔭", werk: "🛠️", tank: "⛽", rampe: "🚀" };
  const esc = s => String(s == null ? "" : s).replace(/[<&>"]/g, "");

  function sprite(T, draw, w, h, scale) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(scale * w / h, scale, 1); return s;
  }
  function glow(T, col, size) {
    const s = sprite(T, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.15, col); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, 128, 128, size);
    s.material.blending = T.AdditiveBlending; return s;
  }

  async function mount(host, opts, onPick) {
    await loadLibs();
    const T = window.THREE, MBM = window.AL_MBM; if (!MBM) throw new Error("Modell fehlt");
    const R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    host.innerHTML = ""; host.appendChild(R.domElement);
    const scene = new T.Scene(); scene.background = new T.Color(0x01020a);
    const cam = new T.PerspectiveCamera(42, 1, 2, 4000)   /* near nicht zu klein: sonst flimmern Flächen (Z-Fighting) */; cam.position.set(-6, 15, 50);
    const ctl = new T.OrbitControls(cam, R.domElement);
    Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, minDistance: 16, maxDistance: 130, maxPolarAngle: Math.PI * .46, autoRotate: true, autoRotateSpeed: .3, rotateSpeed: .7, zoomSpeed: .8 });
    ctl.target.set(0, 4, 0);
    /* Licht: tiefe Sonne → lange Schatten wie auf dem Mond */
    const sunDir = new T.Vector3(-.7, .42, .55).normalize();
    const sun = new T.DirectionalLight(0xfff4e0, 1.7); sun.position.copy(sunDir).multiplyScalar(120); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 40, bottom: -40, near: 1, far: 300 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06;   /* gegen Streifen-Schatten (Schattenakne) */ scene.add(sun);
    scene.add(new T.HemisphereLight(0x9fb4d8, 0x1a1a22, .38));
    const sunS = glow(T, "rgba(255,240,200,.9)", 260); sunS.position.copy(sunDir).multiplyScalar(1800); scene.add(sunS);
    { const n = 2400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random(), t = Math.random() * 6.283, r = 2600; p[i * 3] = r * Math.sqrt(1 - u * u) * Math.cos(t); p[i * 3 + 1] = r * u; p[i * 3 + 2] = r * Math.sqrt(1 - u * u) * Math.sin(t); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); scene.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false }))); }
    const TL = new T.TextureLoader(), tex = f => { const t = TL.load("tex/" + f); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
    /* Erde am Himmel */
    const earthG = new T.Group(); earthG.position.set(330, 250, -1560); scene.add(earthG);
    const earth = new T.Mesh(new T.SphereGeometry(150, 64, 48), new T.MeshStandardMaterial({ map: tex("2k_earth_daymap.jpg"), roughness: .85 })); earthG.add(earth);
    const cl = new T.Mesh(new T.SphereGeometry(151.5, 64, 48), new T.MeshStandardMaterial({ color: 0xffffff, alphaMap: TL.load("tex/2k_earth_clouds.jpg"), transparent: true, opacity: .9, depthWrite: false })); earthG.add(cl);
    earthG.add(new T.Mesh(new T.SphereGeometry(158, 64, 48), new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(0x4fa3ff) } }, side: T.BackSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
      vertexShader: "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 c; varying vec3 vN; varying vec3 vP; void main(){ float f = pow(max(0.0, 1.0 - abs(dot(normalize(-vP), vN))), 2.0); gl_FragColor = vec4(c, f*1.2); }" })));
    earth.rotation.set(.3, 3.6, .1); cl.rotation.copy(earth.rotation);
    /* Mondboden: die Platte des Modells, darum herum weite Mondlandschaft mit Kratern und Bergen */
    const { W, D, SLAB, BASE, PADY, MODS, H, LINKS } = MBM;
    const rnd = (() => { let x = 7; return () => (x = (x * 9301 + 49297) % 233280) / 233280; })();
    const OUT = Array.from({ length: 70 }, () => { const a = rnd() * 6.283, d = 45 + rnd() * 230; return [Math.cos(a) * d, Math.sin(a) * d, 3 + rnd() * (d / 12), .5 + rnd() * 1.6]; });
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function G(x, z) {
      const dx = Math.max(0, Math.abs(x) - W / 2), dz = Math.max(0, Math.abs(z) - D / 2), out = Math.hypot(dx, dz), w = sm(0, 10, out);
      const cx = Math.max(-W / 2, Math.min(W / 2, x)), cz = Math.max(-D / 2, Math.min(D / 2, z)), hin = H(cx, cz);
      const r = Math.hypot(x, z); let ho = BASE + .5 * Math.sin(x * .07 + 1) * Math.cos(z * .06) + .25 * Math.sin(x * .19 + z * .13);
      for (const [px, pz, rr, d] of OUT) { const q = Math.hypot(x - px, z - pz) / rr; if (q < 1.6) { if (q < 1) ho -= d * (1 - q * q); ho += d * .45 * Math.exp(-(((q - 1) / .28) ** 2)); } }
      ho += sm(120, 320, r) * (16 + 10 * Math.sin(Math.atan2(z, x) * 5) + 6 * Math.sin(Math.atan2(z, x) * 13));
      return SLAB + hin * (1 - w) + ho * w;
    }
    { const g = new T.PlaneGeometry(640, 640, 256, 256); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = G(x, z); p.setY(i, y); const v = .46 + (y - PADY) * .05 + .03 * Math.sin(x * 2.1 + z * 1.7); col.set([v, v, v * 1.03], i * 3); uv.setXY(i, x / 24, z / 24); }
      g.setAttribute("color", new T.BufferAttribute(col, 3)); g.computeVertexNormals();
      const mt = tex("2k_moon.jpg"); mt.wrapS = mt.wrapT = T.RepeatWrapping;
      const ground = new T.Mesh(g, new T.MeshStandardMaterial({ map: mt, vertexColors: true, roughness: 1 })); ground.receiveShadow = true; scene.add(ground); }
    /* Module aus dem Druck-Modell */
    const M = c => new T.MeshStandardMaterial(c);
    const MATS = { hull: M({ color: 0xd3d9e1, roughness: .5, metalness: .2 }), facet: M({ color: 0xd6dce4, roughness: .45, metalness: .25, flatShading: true }), dark: M({ color: 0x2b3445, roughness: .55, metalness: .35 }),
      glow: M({ color: 0x14b8a6, emissive: 0x2dd4bf, emissiveIntensity: 1, roughness: .3 }), gold: M({ color: 0xd9a441, metalness: .8, roughness: .3 }), metal: M({ color: 0xbfc6cf, metalness: .55, roughness: .3, flatShading: true }),
      green: M({ color: 0x4ade80, emissive: 0x14532d, emissiveIntensity: .5, roughness: .8, flatShading: true }), solar: M({ color: 0x1e3a8a, metalness: .6, roughness: .25, emissive: 0x0b1a44 }),
      dome: M({ color: 0xbfe9ff, transparent: true, opacity: .3, roughness: .05, metalness: .1, depthWrite: false, side: T.DoubleSide }), red: M({ color: 0xe23b3b, emissive: 0x7f1010, emissiveIntensity: .4, roughness: .45 }),
      yellow: M({ color: 0xfacc15, roughness: .55 }), pad: M({ color: 0x8d939c, roughness: .95 }), soil: M({ color: 0x6b4f32, roughness: 1 }), purple: M({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 1.3 }),
      blue: M({ color: 0x3b82f6, roughness: .5 }), orange: M({ color: 0xf97316, roughness: .5 }) };
    const GHOST = new T.MeshBasicMaterial({ color: 0x5eead4, wireframe: true, transparent: true, opacity: .22, depthWrite: false });
    const kit = MBM.create(T, n => MATS[n] || MATS.hull);
    const clickable = [], mods = {};
    MODS.forEach(m => {
      const real = kit.module(m.id); real.position.set(m.x, PADY, m.z);
      real.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.mod = m.id; clickable.push(o); } });
      const ghost = kit.module(m.id); ghost.position.copy(real.position); ghost.traverse(o => { if (o.isMesh) { o.material = GHOST; o.castShadow = false; o.userData.mod = m.id; clickable.push(o); } });
      const links = new T.Group(); scene.add(real); scene.add(ghost); scene.add(links);
      const box = new T.Box3().setFromObject(real); mods[m.id] = { m, real, ghost, links, top: box.max.y, k: 0, tgt: 0 };
    });
    LINKS.forEach(L => { const l = kit.link(L); l.g.position.set(l.x, PADY, l.z); l.g.rotation.y = -l.ang; l.g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.mod = l.owner; } }); mods[l.owner].links.add(l.g); });
    const flame = glow(T, "rgba(255,170,60,.95)", 9); flame.visible = false; const rk = mods.rampe.real.userData.rocket; rk.add(flame); flame.position.set(0, -1, 0);
    /* Schilder (HTML) */
    const tags = {}; MODS.forEach(m => { const b = document.createElement("button"); b.type = "button"; b.className = "m3-tag"; b.onclick = () => onPick(m.id); host.appendChild(b); tags[m.id] = b; });
    const ui = document.createElement("div"); ui.className = "st3-ui"; ui.innerHTML = `<button type="button" data-z="in" aria-label="Näher heran">＋</button><button type="button" data-z="out" aria-label="Weiter weg">－</button><button type="button" data-z="reset" aria-label="Zurück zur Startansicht">⟲</button>`; host.appendChild(ui);
    const hint = document.createElement("div"); hint.className = "st3-hint"; hint.textContent = "Ziehen = drehen · zwei Finger / Mausrad = zoomen · Gebäude antippen"; host.appendChild(hint);
    const home = cam.position.clone(); let zoomTo = null;
    ui.onclick = e => { const z = e.target.dataset && e.target.dataset.z; if (!z) return; ctl.autoRotate = false; idleT = performance.now();
      if (z === "reset") { zoomTo = home.clone(); return; }
      const d = cam.position.clone().sub(ctl.target), L = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, d.length() * (z === "in" ? .72 : 1.38))); zoomTo = ctl.target.clone().add(d.setLength(L)); };
    /* Kinder als Figuren + Klassenschild */
    const people = new T.Group(); scene.add(people); let sign = null;
    function avatarSprite(p, me) {
      return new Promise(res => {
        let svg = ""; try { svg = window.AL_ASTRO.svg(p.avatar || { model: "m", skin: 1 }, (p.avatar || {}).outfit || {}, { noPet: true }); } catch (e) { }
        const img = new Image(); img.onload = () => res(sprite(T, g => { g.drawImage(img, 20, 0, 200, 320); g.font = "800 34px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 8; g.strokeStyle = "#0B0F1A"; g.strokeText(p.first_name, 120, 368); g.fillStyle = me ? "#5EEAD4" : "#F1F5F9"; g.fillText(p.first_name, 120, 368); }, 240, 380, 4.2));
        img.onerror = () => res(null); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      });
    }
    let pkey = "";
    async function setPeople(list, cls) {
      const k = JSON.stringify([list.map(p => p.id + JSON.stringify(p.avatar || {})), cls]); if (k === pkey) return; pkey = k;
      const sp = await Promise.all(list.slice(0, 10).map(p => avatarSprite(p)));
      while (people.children.length) { const c = people.children.pop(); c.material.map.dispose(); c.material.dispose(); }
      sp.forEach((s, i) => { if (!s) return; s.center.set(.5, 0); const row = Math.floor(i / 5), x = -1.2 - (i % 5) * 2.5 - row * 1.25, z = 11.8 + row * 2.6; s.position.set(x, G(x, z), z); people.add(s); });
      if (sign) { scene.remove(sign); sign.material.map.dispose(); sign.material.dispose(); }
      sign = sprite(T, g => { g.fillStyle = "rgba(6,28,44,.88)"; g.fillRect(4, 4, 504, 88); g.strokeStyle = "#5EEAD4"; g.lineWidth = 4; g.strokeRect(4, 4, 504, 88);
        g.font = "800 44px system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = "#CFFAF4"; g.fillText(cls, 256, 64); }, 512, 96, 2.4);
      sign.position.set(0, mods.treff.top + 5, 0); scene.add(sign);
    }
    /* Zustand anwenden */
    let cur = null;
    function update(o) {
      cur = o; const U = o.unlocked || new Set();
      MODS.forEach(m => { const on = o.built && (m.id === "treff" || U.has(m.id)); mods[m.id].tgt = on ? 1 : 0;
        tags[m.id].innerHTML = `${EMO[m.id] || ""} ${m.name}${on ? "" : ` <small>${o.built ? "🔒" : m.id === "treff" ? "🏗️ Bauplatz" : "🔒"}</small>`}`; tags[m.id].classList.toggle("off", !on); });
      setPeople(o.present || [], esc(o.className || "Unsere Klasse").slice(0, 24));
    }
    /* Antippen */
    const ray = new T.Raycaster(), ptr = new T.Vector2(); let down = null, idleT = 0;
    const pick = e => { const r = R.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
      const h = ray.intersectObjects(clickable, false).find(x => { const md = mods[x.object.userData.mod]; return md && (x.object.material === GHOST ? md.k < .5 : md.k >= .5); }); return h && h.object.userData.mod; };
    const onDown = e => { down = [e.clientX, e.clientY]; ctl.autoRotate = false; idleT = performance.now(); };
    const onUp = e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) { down = null; return; } down = null; const id = pick(e); if (id) onPick(id); };
    const onMove = e => { if (down) return; R.domElement.style.cursor = pick(e) ? "pointer" : "grab"; };
    R.domElement.addEventListener("pointerdown", onDown); R.domElement.addEventListener("pointerup", onUp); R.domElement.addEventListener("pointermove", onMove);
    ctl.addEventListener("start", () => { ctl.autoRotate = false; idleT = performance.now(); });
    const fit = () => { const w = host.clientWidth || 800, h = host.clientHeight || 500; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(fit); ro.observe(host); fit();
    /* Raketenstart */
    let launchT = -1;
    function launch() { if (mods.rampe.k < .5) return; launchT = performance.now(); flame.visible = true; }
    /* Bildschleife */
    let raf = 0, alive = true, last = performance.now(); const v = new T.Vector3();
    function frame(now) {
      if (!alive) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (zoomTo) { cam.position.lerp(zoomTo, .12); if (cam.position.distanceTo(zoomTo) < .3) zoomTo = null; }
      if (!ctl.autoRotate && !down && now - idleT > 12000) ctl.autoRotate = true;
      ctl.update(); earth.rotation.y += .0002; cl.rotation.y += .0003;
      MODS.forEach(m => { const o = mods[m.id]; o.k += (o.tgt - o.k) * Math.min(1, dt * 3); const e = o.k * o.k * (3 - 2 * o.k);
        o.real.visible = o.links.visible = e > .01; o.ghost.visible = e < .99; o.real.scale.set(1, Math.max(.001, e), 1); o.links.children.forEach(l => l.scale.set(Math.max(.001, e), 1, 1));
        if (o.real.userData.spin) o.real.userData.spin.rotation.y = now / 5000;
        v.set(m.x, Math.max(o.top * e, PADY + 2) + 1.6, m.z).project(cam); const el = tags[m.id], vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        el.style.opacity = vis ? 1 : 0; el.style.pointerEvents = vis ? "auto" : "none"; el.style.transform = `translate(${((v.x + 1) / 2 * host.clientWidth).toFixed(1)}px, ${((1 - v.y) / 2 * host.clientHeight).toFixed(1)}px) translate(-50%, -100%)`; });
      if (launchT > 0) { const t = (now - launchT) / 1000; if (t < 6) { rk.position.y = 1 + Math.max(0, t - .6) ** 2.2 * 4; flame.scale.setScalar(7 + Math.sin(now / 40) * 1.5); }
        else { launchT = -1; rk.position.y = 1; flame.visible = false; } }
      R.render(scene, cam);
    }
    update(opts); raf = requestAnimationFrame(frame);
    return {
      update, launch,
      dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose();
        R.domElement.removeEventListener("pointerdown", onDown); R.domElement.removeEventListener("pointerup", onUp); R.domElement.removeEventListener("pointermove", onMove);
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => { if (mm.map) mm.map.dispose(); if (mm.alphaMap) mm.alphaMap.dispose(); mm.dispose(); }); });
        R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); }
    };
  }
  window.AL_MOON3D = { mount, webglOk };
})();
