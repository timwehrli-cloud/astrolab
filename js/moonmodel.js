/* Mondbasis-Modell (gleich wie das 3D-Druck-Modell): Bauanleitung für die 3D-Ansicht in Astrolab.
   Masse in cm. Jedes Teil beschreibt seine Form (userData.sh), damit der Export daraus feste Körper bauen kann. */
(function (G) {
  const W = 60, D = 45, SLAB = .35, BASE = .6, PADY = SLAB + BASE, TILE = 15;
  const MODS = [
    { id: "treff", name: "Treffpunkt", at: 0, x: 0, z: 0, pad: 8.6, job: "Hier trefft ihr euch, bildet Gruppen und startet Missionen am Missionsterminal.", print: "Ohne Stützen druckbar. Fenster und Lichtband nachher türkis bemalen." },
    { id: "garten", name: "Gewächshaus", at: 20, x: -18, z: -9, pad: 9.2, job: "Hier wachsen Pflanzen unter violettem Pflanzenlicht. Die Kinder giessen sie nach jeder 2. Entdeckung oder Mission.", print: "Glasdach am besten aus durchsichtigem PETG. Die Pflanzen sind innen schon mitgedruckt." },
    { id: "obs", name: "Observatorium", at: 45, x: 17, z: -10, pad: 7.2, job: "Mit dem grossen Teleskop löst ihr immer wieder ein neues Himmels-Rätsel.", print: "Mit Stützen drucken (Teleskop ragt schräg heraus)." },
    { id: "werk", name: "Werkstatt", at: 70, x: -16, z: 10, pad: 9.6, job: "In der sechseckigen Halle baut ihr neue Mond-Ausrüstung. Draussen repariert ein Roboterarm den Mond-Rover.", print: "Mit Stützen drucken (Roboterarm und Rover-Mast). Tor-Streifen gelb-schwarz bemalen." },
    { id: "tank", name: "Treibstofflager", at: 85, x: 3, z: 15.5, pad: 6.6, job: "Hier lagert der Treibstoff für die Raketen: flüssiger Wasserstoff und Sauerstoff, sehr kalt in dicken Tanks. Eine Leitung bringt ihn zur Startrampe.", print: "Mit Stützen drucken (liegende Tanks). Blauen Ring = Sauerstoff, orangen Ring = Wasserstoff bemalen." },
    { id: "rampe", name: "Startrampe", at: 100, x: 18, z: 11, pad: 7.6, job: "Von hier startet ihr zu neuen Zielen. Neue Missionen werden freigeschaltet.", print: "Mit Stützen drucken (Turm-Streben, Versorgungsarm). Die Rakete steht stabil auf der Rampe." }
  ];
  const CR = [[-4, -15, 5, .5], [8, 4, 3, .4], [-28, 4, 3.5, .45], [27, -1, 3, .4], [-6, 17, 2.4, .35], [6, -18, 2.2, .35], [-27, -17, 2.8, .4], [27, -18.5, 2.4, .35], [-1, 20, 1.8, .3], [27, 19.5, 2, .3], [-8, -3, 1.4, .25]];
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function H(x, z) {
    let h = BASE + .22 * Math.sin(x * .21 + 1) * Math.cos(z * .17) + .1 * Math.sin(x * .53 + z * .41) + .04 * Math.sin(x * 1.3 - z * 1.1);
    for (const [cx, cz, r, d] of CR) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1) h -= d * (1 - q * q); h += d * .5 * Math.exp(-(((q - 1) / .28) ** 2)); }
    for (const m of MODS) { const q = Math.hypot(x - m.x, z - m.z); h = BASE + (h - BASE) * sm(m.pad - 1, m.pad + 2, q); }
    const e = Math.min(sm(0, 3, W / 2 - Math.abs(x)), sm(0, 3, D / 2 - Math.abs(z)));
    return BASE + (h - BASE) * e;
  }
  /* Verbindungen: [von, nach, Abstand vom Start, Abstand vom Ziel, Art] */
  const LINKS = [["treff", "garten", 7.2, 7.4, "tunnel"], ["treff", "obs", 7.2, 4.9, "tunnel"], ["treff", "werk", 7.2, 5.0, "tunnel"], ["treff", "rampe", 7.4, 6.8, "strasse"], ["rampe", "tank", 6.6, 6.0, "leitung"]];
  const LNAME = { tunnel: "Tunnel", strasse: "Strasse", leitung: "Treibstoff-Leitung" };

  function create(THREE, MAT) {
    const PI = Math.PI;
    function geo(sh) {
      const s = sh.s || 40;
      if (sh.t === "box") return new THREE.BoxGeometry(sh.w, sh.h, sh.d);
      if (sh.t === "cyl") return new THREE.CylinderGeometry(sh.rt, sh.rb, sh.h, s, 1, false, 0, sh.half ? PI : PI * 2);
      if (sh.t === "sph") return new THREE.SphereGeometry(sh.r, s, Math.max(8, s >> 1), 0, PI * 2, 0, sh.half ? PI / 2 : PI);
      if (sh.t === "tor") return new THREE.TorusGeometry(sh.R, sh.r, 10, s, sh.arc || PI * 2);
      if (sh.t === "ico") { const g = new THREE.IcosahedronGeometry(sh.r, sh.d || 1); if (!sh.half) return g;
        const p = g.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) { const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (cy > -sh.r * .12) for (let k = 0; k < 3; k++) keep.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); }
        const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3)); o.computeVertexNormals(); return o; }
    }
    function P(par, sh, m, pos, rot) {
      const me = new THREE.Mesh(geo(sh), MAT(m)); me.userData.sh = sh; me.userData.mat = m;
      if (pos) me.position.set(pos[0], pos[1], pos[2]); if (rot) me.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      me.castShadow = me.receiveShadow = true; par.add(me); return me;
    }
    const box = (w, h, d) => ({ t: "box", w, h, d }), cyl = (r, h, o) => Object.assign({ t: "cyl", rt: r, rb: r, h }, o || {}),
      cone = (r, h, s) => ({ t: "cyl", rt: 0, rb: r, h, s: s || 32 }), sph = (r, o) => Object.assign({ t: "sph", r }, o || {}), tor = (R, r, o) => Object.assign({ t: "tor", R, r }, o || {});
    const grp = (par, pos, rot) => { const g = new THREE.Group(); if (pos) g.position.set(pos[0], pos[1], pos[2]); if (rot) g.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0); par.add(g); return g; };
    /* Teil von a nach b (Zylinder zwischen zwei Punkten) */
    function rod(par, a, b, r, m, s) { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(), me = P(par, cyl(r, L, { s: s || 16 }), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
      me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return me; }
    const BUILD = {
      treff(g) {
        P(g, cyl(7.4, 1.6), "hull", [0, .8, 0]); P(g, cyl(7.55, .35), "gold", [0, 1.35, 0]);
        P(g, tor(7.42, .14, { s: 64 }), "glow", [0, .55, 0], [PI / 2]);
        P(g, { t: "ico", r: 6.3, d: 2, half: 1 }, "facet", [0, 1.5, 0]);
        P(g, cyl(1.5, .7), "glow", [0, 7.5, 0]); P(g, cyl(1.75, .3), "gold", [0, 7.25, 0]);
        for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2, w = P(g, cyl(.75, .4, { s: 24 }), "glow", [Math.cos(a) * 5.25, 1.5 + 3.05, Math.sin(a) * 5.25]); w.lookAt(0, 1.5 + 9, 0); w.rotateX(PI / 2); }
        P(g, box(3.4, 3.2, 3.4), "hull", [0, 1.6, 7.6]); P(g, box(3.8, .4, 3.8), "gold", [0, 3.3, 7.6]); P(g, box(2, 2.4, .3), "dark", [0, 1.2, 9.36]); P(g, box(2.4, .25, .3), "glow", [0, 2.65, 9.36]);
        P(g, cyl(.11, 2.8, { s: 10 }), "dark", [1.8, 8.4, 1]); P(g, sph(.35, { s: 16 }), "red", [1.8, 9.9, 1]);
        const dish = grp(g, [-4.6, 0, -3.6]); P(dish, cyl(.18, 5.4, { s: 12 }), "dark", [0, 4.6, 0]); P(dish, sph(1.7, { half: 1, shell: .16, s: 32 }), "hull", [0, 7.6, 0], [2.5, .7, 0]);
        P(dish, cyl(.07, 1.5, { s: 8 }), "dark", [.2, 7.2, .35], [.6, 0, 0]);
        const sol = grp(g, [5.6, 0, -6]); P(sol, cyl(.2, 5.5, { s: 12 }), "dark", [0, 2.75, 0]); P(sol, box(5.2, .16, 2.6), "solar", [0, 5.6, 0], [-.5, .7, 0]);
      },
      garten(g) {
        P(g, box(15.4, .6, 9.8), "pad", [0, .3, 0]);
        P(g, cyl(4.35, 13, { half: 1, shell: .18, s: 48 }), "dome", [0, .6, 0], [0, 0, PI / 2]);
        for (let i = 0; i <= 6; i++) P(g, tor(4.38, .17, { arc: PI, s: 40 }), "hull", [-6.5 + i * 13 / 6, .6, 0], [0, PI / 2, 0]);
        P(g, cyl(.2, 13.4, { s: 12 }), "hull", [0, .6 + 4.38, 0], [0, 0, PI / 2]);
        for (const z of [-1.9, 1.9]) { P(g, box(11.4, .8, 2.3), "soil", [-.2, 1, z]); P(g, box(11.3, .22, .22), "purple", [-.2, 1.5, z + (z < 0 ? -1.21 : 1.21)]);
          for (let i = 0; i < 8; i++) { const x = -5.3 + i * 1.45; if (i % 2) P(g, sph(.72, { s: 14 }), "green", [x, 2.05, z]); else P(g, cone(.6, 2 + (i % 3) * .3, 10), "green", [x, 2.3 + (i % 3) * .15, z]); } }
        P(g, box(1.8, 3.2, 3), "hull", [7.4, 2.2, 0]); P(g, box(.3, 2.2, 1.6), "glow", [8.35, 1.8, 0]);
        P(g, cyl(1.1, 3.4, { s: 28 }), "blue", [-7.4, 2.3, 3.4]); P(g, cyl(1.2, .3, { s: 28 }), "hull", [-7.4, 4.1, 3.4]);
      },
      obs(g) {
        P(g, cyl(5, .6), "dark", [0, .3, 0]); P(g, cyl(4.6, 5.2), "hull", [0, 2.6, 0]); P(g, cyl(4.85, .5), "gold", [0, 5.2, 0]);
        P(g, tor(4.62, .12, { s: 64 }), "glow", [0, 3.9, 0], [PI / 2]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .4; P(g, box(1.5, 1.2, .3), "glow", [Math.cos(a) * 4.58, 2.4, Math.sin(a) * 4.58], [0, -a + PI / 2, 0]); }
        const d = grp(g, [0, 5.45, 0]); g.userData.spin = d;
        P(d, sph(4.45, { half: 1, s: 48 }), "metal", [0, 0, 0]);
        P(d, box(1.5, .5, 4.8), "dark", [0, 3.5, 1.5], [-.75, 0, 0]);
        P(d, cyl(.75, 6.6, { s: 24 }), "dark", [0, 3.4, 2.6], [.8, 0, 0]); P(d, cyl(.9, .6, { s: 24 }), "glow", [0, 5.7, 5.15], [.8, 0, 0]); P(d, cyl(1.02, .46, { s: 24 }), "gold", [0, 1.9, 1.3], [.8, 0, 0]);
        P(g, cyl(.1, 3, { s: 8 }), "dark", [-3.2, 6.9, -2.2]); P(g, sph(.3, { s: 14 }), "red", [-3.2, 8.5, -2.2]);
      },
      werk(g) {
        P(g, box(16, .5, 14.4), "pad", [0, .25, 1]);
        for (const x of [-7.6, 7.6]) P(g, box(.3, .06, 14.2), "yellow", [x, .53, 1]);
        const r = 4.7, cy = .5 + r * Math.cos(PI / 6);
        P(g, cyl(r, 9, { s: 6 }), "facet", [0, cy, -1], [PI / 2, PI / 6, 0]);
        P(g, cyl(r + .35, .6, { s: 6 }), "dark", [0, cy, 3.6], [PI / 2, PI / 6, 0]);
        P(g, cyl(r + .35, .6, { s: 6 }), "dark", [0, cy, -5.6], [PI / 2, PI / 6, 0]);
        P(g, box(5.2, 4.7, .3), "glow", [0, 2.85, 4.02]);   /* Tor sitzt VOR der Sechseck-Front (z 3.9), nicht in derselben Ebene */
        P(g, box(5.4, 2.4, .5), "dark", [0, 4.1, 3.95]); for (let i = 0; i < 6; i++) P(g, box(.88, .45, .58), i % 2 ? "dark" : "yellow", [-2.25 + i * .9, 3.1, 3.98]);
        P(g, box(6.4, .3, .5), "glow", [0, 5.6, 3.95]);
        const gear = grp(g, [0, 6.9, 4.06]); P(gear, tor(.75, .26, { s: 28 }), "yellow", [0, 0, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P(gear, box(.45, .45, .45), "yellow", [Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0], [0, 0, a]); }
        P(g, box(6.2, .16, 7.6), "solar", [0, cy + r * Math.cos(PI / 6) + .08, -1]);
        for (const x of [-1.8, 1.8]) { P(g, cyl(.5, 2.4, { s: 16 }), "dark", [x, cy + r * Math.cos(PI / 6) + 1.2, -4.6]); P(g, cyl(.62, .3, { s: 16 }), "glow", [x, cy + r * Math.cos(PI / 6) + 2.4, -4.6]); }
        P(g, box(3.4, 4.2, 6.4), "hull", [-6.4, 2.6, -1.4]); P(g, box(3.8, .2, 6.8), "solar", [-6.6, 4.95, -1.4], [0, 0, .25]); P(g, box(.2, .8, 5.2), "glow", [-8.15, 3, -1.4]);
        const rv = grp(g, [-2.4, .5, 6.4]);
        P(rv, box(3.2, .9, 2), "hull", [0, 1.05, 0]); P(rv, box(3, .14, 2.2), "solar", [0, 1.57, 0]);
        for (const x of [-1.15, 0, 1.15]) for (const z of [-1.15, 1.15]) P(rv, cyl(.45, .42, { s: 20 }), "dark", [x, .45, z], [PI / 2, 0, 0]);
        P(rv, cyl(.1, 1.3, { s: 8 }), "dark", [1.2, 2.2, -.6]); P(rv, box(.6, .45, .45), "glow", [1.2, 2.95, -.6]);
        const sh = [3.4, 1.4, 6.2], el = [1.9, 4.2, 6.2], wr = [-.2, 3.9, 6.2];
        P(g, cyl(.75, .7, { s: 24 }), "yellow", [3.4, .85, 6.2]); P(g, sph(.5, { s: 18 }), "dark", sh);
        rod(g, sh, el, .28, "yellow"); P(g, sph(.42, { s: 18 }), "dark", el); rod(g, el, wr, .22, "yellow");
        P(g, box(.5, .9, .5), "dark", [wr[0], wr[1] - .45, wr[2]]); P(g, box(.16, .55, .4), "glow", [wr[0] - .2, wr[1] - 1.1, wr[2]]); P(g, box(.16, .55, .4), "glow", [wr[0] + .2, wr[1] - 1.1, wr[2]]);
      },
      tank(g) {
        P(g, cyl(5.9, .5), "pad", [0, .25, 0]); P(g, tor(5.5, .16, { s: 56 }), "yellow", [0, .52, 0], [PI / 2]);
        for (const [z, band] of [[-2.1, "blue"], [2.1, "orange"]]) {
          P(g, cyl(1.6, 6, { s: 32 }), "hull", [-1.2, 2.3, z], [0, 0, PI / 2]);
          for (const x of [-4.2, 1.8]) P(g, sph(1.6, { s: 28 }), "hull", [x, 2.3, z]);
          P(g, cyl(1.66, .7, { s: 32 }), band, [-1.2, 2.3, z], [0, 0, PI / 2]);
          for (const x of [-3.4, 1]) P(g, box(.7, 1.3, 2.6), "dark", [x, 1.15, z]);
        }
        P(g, sph(2, { s: 32 }), "hull", [3.6, 4.1, 0]); P(g, cyl(2.06, .4, { s: 32 }), "gold", [3.6, 4.1, 0]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .78; P(g, cyl(.15, 3.4, { s: 8 }), "dark", [3.6 + Math.cos(a) * 1.6, 1.9, Math.sin(a) * 1.6]); }
        P(g, cyl(.22, 3, { s: 12 }), "gold", [1.5, 4.1, 0], [0, 0, PI / 2]); P(g, cyl(.22, 2.2, { s: 12 }), "gold", [3.6, 1.6, 0]);
        P(g, box(1.6, 1.1, .14), "yellow", [-1.2, 1.1, 3.82]); P(g, box(1.6, 1.1, .14), "yellow", [-1.2, 1.1, -3.82]);
        P(g, sph(.3, { s: 14 }), "red", [3.6, 6.3, 0]);
      },
      rampe(g) {
        P(g, cyl(6.6, .7), "pad", [0, .35, 0]); P(g, tor(5.6, .2, { s: 64 }), "yellow", [0, .72, 0], [PI / 2]); P(g, cyl(2.7, .3), "dark", [0, .85, 0]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; P(g, cyl(.16, 1.3, { s: 8 }), "dark", [Math.cos(a) * 4.6, 1.3, Math.sin(a) * 4.6]); P(g, sph(.28, { s: 12 }), "glow", [Math.cos(a) * 4.6, 2.05, Math.sin(a) * 4.6]); }
        const rk = grp(g, [0, 1, 0]); g.userData.rocket = rk;
        P(rk, cyl(1.25, 12, { s: 36 }), "hull", [0, 6, 0]); P(rk, cone(1.25, 3.4, 36), "red", [0, 13.7, 0]); P(rk, cyl(1.28, 1, { s: 36 }), "red", [0, 9, 0]); P(rk, cyl(1.28, .4, { s: 36 }), "dark", [0, 3, 0]);
        P(rk, cyl(.55, .6, { s: 24 }), "glow", [0, 10.6, 1.05], [PI / 2, 0, 0]);
        for (const x of [-1.9, 1.9]) { P(rk, cyl(.62, 7, { s: 24 }), "hull", [x, 3.5, 0]); P(rk, cone(.62, 1.5, 24), "red", [x, 7.75, 0]); }
        for (let i = 0; i < 2; i++) { const a = PI / 2 + i * PI; P(rk, box(.22, 2.4, 1.6), "red", [Math.cos(a) * 1.9, 1.2, Math.sin(a) * 1.9], [0, -a, 0]); }
        const tw = grp(g, [-4.6, 0, 0]);
        for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) P(tw, box(.32, 15, .32), "red", [x, 8.1, z]);
        for (let y = 1.6; y < 15; y += 2.2) { P(tw, box(2.1, .22, .22), "red", [0, y, -.9]); P(tw, box(2.1, .22, .22), "red", [0, y, .9]); P(tw, box(.22, .22, 2.1), "red", [-.9, y, 0]); P(tw, box(.22, .22, 2.1), "red", [.9, y, 0]); }
        P(tw, box(2.6, .3, 2.6), "dark", [0, 15.7, 0]); P(tw, sph(.35, { s: 14 }), "red", [0, 16.2, 0]);
        P(tw, box(2.7, .3, .6), "hull", [2.15, 10.8, 0]); P(tw, box(2.7, .3, .6), "hull", [2.15, 6.2, 0]);
      }
    };
    function module(id) { const g = new THREE.Group(); BUILD[id](g); return g; }
    /* Verbindung als Teil, entlang der x-Achse, Mitte = 0 */
    function link(L) {
      const [a, b, ra, rb, kind] = L, A = MODS.find(m => m.id === a), Bm = MODS.find(m => m.id === b), dx = Bm.x - A.x, dz = Bm.z - A.z, dist = Math.hypot(dx, dz), len = dist - ra - rb, ang = Math.atan2(dz, dx);
      const g = new THREE.Group();
      if (kind === "tunnel") { P(g, cyl(1.5, len, { s: 32 }), "hull", [0, 1.25, 0], [0, 0, PI / 2]); const n = Math.max(2, Math.round(len / 2.2));
        for (let i = 0; i <= n; i++) P(g, cyl(1.72, .4, { s: 32 }), "gold", [-len / 2 + .26 + i * (len - .52) / n, 1.25, 0]   /* Endringe leicht nach innen: nicht in derselben Ebene wie der Röhrendeckel */, [0, 0, PI / 2]);
        for (let i = 0; i < n; i++) P(g, box(.7, .22, .3), "glow", [-len / 2 + (i + .5) * len / n, 2.75, 0]); }
      if (kind === "strasse") { P(g, box(len, .2, 2.8), "pad", [0, .1, 0]); for (let i = 0; i < Math.floor(len / 2) - 1; i++) P(g, box(.9, .06, .25), "yellow", [-len / 2 + 1.6 + i * 2, .22, 0]); }
      if (kind === "leitung") { const n = Math.max(2, Math.floor(len / 2)); P(g, cyl(.3, len, { s: 14 }), "gold", [0, .95, 0], [0, 0, PI / 2]);
        for (let i = 0; i <= n; i++) P(g, box(.3, .95, .8), "dark", [-len / 2 + .3 + i * (len - .6) / n, .48, 0]); }
      return { g, x: A.x + Math.cos(ang) * (ra + len / 2), z: A.z + Math.sin(ang) * (ra + len / 2), ang, len, owner: kind === "leitung" ? "rampe" : b, kind, name: LNAME[kind] + " " + (MODS.find(m => m.id === (a === "treff" ? b : a)).name) };
    }
    return { module, link };
  }
  G.AL_MBM = { W, D, SLAB, BASE, PADY, TILE, MODS, CR, H, LINKS, create };
})(typeof window !== "undefined" ? window : globalThis);
