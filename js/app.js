/* =====================================================================
   Astrolab · App
   Ablauf: Klassencode → Name → Emoji-Passwort → (1. Mal: Weltraumhafen + Figur → Raketenstart)
           → Sonnensystem mit Raumstation, Logbuch und Quartier
   ===================================================================== */
(function () {
  const D = window.AL_DATA, A = window.AL_ASTRO;
  const app = document.getElementById("app");
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  const PICS = [["🚀", "Rakete"], ["🪐", "Planet"], ["🌙", "Mond"], ["⭐", "Stern"], ["☄️", "Komet"], ["👽", "Alien"], ["🛸", "Ufo"], ["🌍", "Erde"], ["☀️", "Sonne"]];
  const pinPics = pin => String(pin).split("-").map(i => (PICS[+i] || ["?"])[0]).join("");
  const LP_NAME = (window.AL_CONFIG || {}).TEACHER_NAME || "Lehrperson";
  let toastT;
  function toast(msg, ms) { let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); } t.textContent = msg; t.style.animation = "none"; void t.offsetWidth; t.style.animation = ""; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), ms || 2600); }

  /* ---------- Grafiken ---------- */
  const logoSvg = (o) => window.AL_LOGO.mark(o);
  function rocketSvg(withKid) {
    const head = withKid && S.me ? A.head(ex().avatar, ex().outfit).replace("<svg ", '<svg x="36" y="88" width="48" height="48" ') : "";
    return `<svg viewBox="0 0 120 320" xmlns="http://www.w3.org/2000/svg">
      <g class="flame"><path d="M42 262 Q60 340 78 262 Z" fill="#FFB020"/><path d="M50 262 Q60 312 70 262 Z" fill="#FFF3A3"/></g>
      <path d="M22 200 L4 262 L30 248 Z" fill="#E5484D" stroke="#9B1C1C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M98 200 L116 262 L90 248 Z" fill="#E5484D" stroke="#9B1C1C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="40" y="244" width="40" height="20" rx="4" fill="#64748B" stroke="#334155" stroke-width="3"/>
      <path d="M60 6 Q100 50 92 160 L92 250 L28 250 L28 160 Q20 50 60 6Z" fill="#F4F6FB" stroke="#94A3B8" stroke-width="3.5"/>
      <path d="M60 6 Q84 30 90 70 L30 70 Q36 30 60 6Z" fill="#E5484D" stroke="#9B1C1C" stroke-width="3"/>
      <rect x="28" y="196" width="64" height="12" fill="#3B82F6"/>
      <circle cx="60" cy="112" r="27" fill="#1E293B" stroke="#94A3B8" stroke-width="5"/>
      <circle cx="60" cy="112" r="24" fill="#BFE8FF"/>${head}
      <path d="M44 98 Q50 90 60 89" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
      <path d="M60 210 L60 246" stroke="#94A3B8" stroke-width="3"/>
      <text x="60" y="180" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="15" text-anchor="middle" fill="#1E293B" transform="rotate(-90 60 180)" dy="5">ASTROLAB</text>
    </svg>`;
  }
  /* Dieselbe Rakete wie in der Startsequenz (ASTROLAB-Schriftzug + Logo). Mit Figur im Kapselfenster, sobald sie gewählt ist.
     IDs bekommen ein Präfix, damit sie nicht mit den Figuren-Grafiken auf derselben Seite kollidieren. */
  function padRocket(av, outfit) {
    const L = window.AL_LAUNCH;
    if (!L || !L.rocketSvg) return `<g transform="translate(80 10)">${rocketSvg(false).replace('<svg viewBox="0 0 120 320" xmlns="http://www.w3.org/2000/svg">', '<svg viewBox="0 0 120 320" width="120" height="320">')}</g>`;
    return L.rocketSvg(av || { model: "m", skin: 1 }, outfit || {}).replace(/<svg [^>]*>/, '<svg x="89" y="6" width="64" height="320" viewBox="0 0 200 1000" preserveAspectRatio="xMidYMax meet">')
      .replace(/id="([^"]+)"/g, 'id="pr-$1"').replace(/url\(#([^)]+)\)/g, "url(#pr-$1)").replace(/href="#([^"]+)"/g, 'href="#pr-$1"');
  }
  const towerSvg = () => `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#3A3F5C" stroke-width="5" fill="none"><path d="M14 330 V30 M54 330 V30"/>${Array.from({ length: 10 }, (_, i) => `<path d="M14 ${330 - i * 30} L54 ${300 - i * 30} M54 ${330 - i * 30} L14 ${300 - i * 30}"/>`).join("")}<path d="M54 120 H109 M54 200 H109"/></g>
      <rect x="6" y="18" width="56" height="14" rx="3" fill="#E5484D"/><circle cx="34" cy="10" r="6" fill="#FF5A5A"/>
      <g id="padRocket">${padRocket()}</g>
      <rect x="0" y="322" width="200" height="10" fill="#4B5070"/></svg>`;

  /* ---------- Zustand ---------- */
  const S = { be: window.makeBackend(), code: store.get("astrolab.code") || "", cls: null, token: store.get("astrolab.token"), me: null, prog: {}, solar: null };
  const ex = () => { const e = (S.me && S.me.extras) || {}; e.outfit = e.outfit || {}; e.owned = e.owned || []; return e; };
  let saveT;
  function saveEx(now) { clearTimeout(saveT); const f = () => S.be.saveExtras(S.token, S.me.extras).catch(e => toast("Speichern hat nicht geklappt: " + e.message)); if (now) return f(); saveT = setTimeout(f, 500); }
  const starsTotal = () => Object.values(S.prog).reduce((a, b) => a + b, 0);
  const price = (cat, id) => { const it = D.SHOP[cat].items.find(i => i[0] === id); return it ? it[2] : 0; };
  const owns = (cat, id) => price(cat, id) === 0 || ex().owned.includes(cat + ":" + id);
  const spent = () => ex().owned.reduce((a, k) => { const [c, i] = k.split(":"); if (c === "station") { const m = D.STATION_MODS.find(x => x[0] === i); return a + (m ? m[2] : 0); } return a + (D.SHOP[c] ? price(c, i) : 0); }, 0);
  const balance = () => starsTotal() - spent();
  const rank = () => { const t = starsTotal(); let r = D.RANKS[0]; D.RANKS.forEach(x => { if (t >= x[0]) r = x; }); const nx = D.RANKS.find(x => x[0] > t); return { name: r[1], next: nx, at: r[0] }; };
  const found = id => S.prog["entdeckt/" + id] > 0;
  const DISC = D.all().filter(o => o.stars);

  async function loadMe() {
    S.me = await S.be.me(S.token);
    S.prog = {}; (S.me.progress || []).forEach(p => S.prog[p.module_id + "/" + p.activity_id] = p.stars);
    window.AL_SOUND.setClassOff(!!(S.me.class_settings || {}).soundOff);
  }

  function go(v) {
    if (S.solar && v !== "main") { S.solar.destroy(); S.solar = null; }
    window.AL_SOUND.ambient(v === "main");
    document.body.classList.toggle("ingame", v === "main"); hudFrame(v === "main");
    if (v !== "main") tutStop(); if (MB) closeMoon();
    ({ code: viewCode, names: viewNames, port: viewPort, launch: viewLaunch, main: viewMain, lp: viewLP })[v]();
  }

  /* =================================================================
     1) Klassencode
     ================================================================= */
  const bg = `<div class="space"></div>`;
  const lpLink = `<button type="button" class="link" data-lp style="position:fixed;bottom:10px;right:14px">Für Lehrpersonen</button>`;
  const bindLp = () => $$("[data-lp]").forEach(b => b.onclick = () => go("lp"));
  function viewCode() {
    app.innerHTML = `${bg}<main class="screen"><form class="card" id="f" autocomplete="off">
      <div class="hero-logo">${window.AL_LOGO.full({ big: true, sub: "Planeten &amp; Weltraum" })}</div>
      <h1>Hallo, Astronaut:in!</h1><p class="mute">Gib den Klassencode von deiner Login-Karte ein.</p>
      <input class="input code" id="code" placeholder="z. B. KOMET-4821" value="${esc(S.code)}" autocapitalize="characters" spellcheck="false">
      <p class="err" id="err" role="alert"></p>
      <button class="btn primary block" type="submit">Weiter 🚀</button>
      ${S.be.mode === "demo" ? `<p class="mute" style="font-size:14px">Demo: Code <b>DEMO-6I</b>, Lena hat 🚀🪐🌙.</p>` : ""}
    </form></main>${lpLink}`;
    bindLp();
    $("#f").onsubmit = async e => {
      e.preventDefault(); const code = $("#code").value.trim().toUpperCase(); if (!code) return;
      const b = $("#f button"); b.disabled = true;
      try { S.cls = await S.be.classByCode(code); S.code = S.cls.code; store.set("astrolab.code", S.code); go("names"); }
      catch (err) { $("#err").textContent = err.message; b.disabled = false; }
    };
  }

  /* =================================================================
     2) Name + Emoji-Passwort
     ================================================================= */
  const faceOf = s => s.avatar ? `<span class="face">${A.head(s.avatar, s.avatar.outfit || {})}</span>` : `<span class="face none">👩‍🚀</span>`;
  async function viewNames() {
    if (!S.cls) { try { S.cls = await S.be.classByCode(S.code); } catch (e) { store.del("astrolab.code"); S.code = ""; return go("code"); } }
    app.innerHTML = `${bg}<main class="screen"><section class="card wide">
      <div class="hero-logo">${window.AL_LOGO.full({ sub: esc(S.cls.name) })}</div>
      <h1>Wer bist du?</h1><p class="mute">Tipp auf deinen Namen.</p>
      ${S.cls.students.length ? `<div class="names">${S.cls.students.map(s => `<button type="button" class="name" data-kid="${s.id}">${faceOf(s)}${esc(s.first_name)}</button>`).join("")}</div>` : `<p class="mute">In dieser Klasse gibt es noch keine Kinder. ${esc(LP_NAME)} muss sie zuerst eintragen.</p>`}
      <div class="row"><button type="button" class="link" data-other>Anderer Klassencode</button></div>
    </section></main>${lpLink}`;
    bindLp();
    $("[data-other]").onclick = () => { store.del("astrolab.code"); S.code = ""; S.cls = null; go("code"); };
    $$("[data-kid]").forEach(b => b.onclick = async () => {
      const kid = S.cls.students.find(s => s.id === b.dataset.kid);
      const res = await pinPad(kid); if (!res) return;
      S.token = res.token; store.set("astrolab.token", S.token);
      try { await loadMe(); } catch (e) { return toast(e.message); }
      go(ex().avatar ? "main" : "port");
    });
  }
  function pinPad(kid) {
    return new Promise(resolve => {
      let pin = [];
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">
        <h2>Hoi ${esc(kid.first_name)}!</h2><p class="mute">Tipp deine drei Emojis in der richtigen Reihenfolge.</p>
        <div class="slots">${[0, 1, 2].map(i => `<span class="slot" id="sl${i}"></span>`).join("")}</div>
        <p class="err" id="perr" role="alert"></p>
        <div class="pad">${PICS.map(([e, n], i) => `<button type="button" class="pic" data-p="${i}" aria-label="${n}">${e}</button>`).join("")}</div>
        <div class="pad-row"><button type="button" class="btn" data-c>Abbrechen</button><button type="button" class="btn" data-d>⌫ Löschen</button></div></div>`;
      document.body.appendChild(ov);
      const paint = () => [0, 1, 2].forEach(i => { const s = $("#sl" + i, ov); s.textContent = pin[i] != null ? PICS[pin[i]][0] : ""; s.classList.toggle("full", pin[i] != null); });
      const close = v => { ov.remove(); document.removeEventListener("keydown", key); resolve(v); };
      const key = e => { if (e.key === "Escape") close(null); if (e.key === "Backspace") { pin.pop(); paint(); } if (/^[1-9]$/.test(e.key)) $(`[data-p="${+e.key - 1}"]`, ov).click(); };
      document.addEventListener("keydown", key);
      $("[data-c]", ov).onclick = () => close(null);
      $("[data-d]", ov).onclick = () => { pin.pop(); paint(); };
      ov.onclick = e => { if (e.target === ov) close(null); };
      $$("[data-p]", ov).forEach(b => b.onclick = async () => {
        if (pin.length >= 3) return; pin.push(+b.dataset.p); paint(); window.AL_SOUND.play("blip"); if (pin.length < 3) return;
        $$("button", ov).forEach(x => x.disabled = true);
        try { const r = await S.be.login(S.code, kid.id, pin.join("-")); window.AL_SOUND.play("chime"); close(r); }
        catch (err) { window.AL_SOUND.play("error"); $("#perr", ov).textContent = err.message; const sh = $(".sheet", ov); sh.classList.remove("shake"); void sh.offsetWidth; sh.classList.add("shake"); pin = []; paint(); $$("button", ov).forEach(x => x.disabled = false); }
      });
    });
  }

  /* =================================================================
     3) Weltraumhafen: Figur erstellen
     ================================================================= */
  function viewPort(editing) {
    const e = ex(); const av = Object.assign({ model: "m", skin: 1 }, e.avatar || {});
    if (!av.hair) av.hair = av.model === "f" ? "lang" : "kurz";
    if (av.hc == null) av.hc = A.DEF_HC[av.skin] != null ? A.DEF_HC[av.skin] : 1;
    let hairPicked = !!(e.avatar && e.avatar.hair);
    app.innerHTML = `<div class="port"><div class="sun"></div><div class="ground"></div><div class="pad-scene">${towerSvg()}</div>
      <div class="creator">
        <div class="preview wave-anim" id="pv"></div>
        <div class="card cc">
          <p class="eyebrow">Weltraumhafen Astrolab</p>
          <h1 style="font-size:26px">${editing ? "Figur ändern" : `Willkommen, ${esc(S.me.student.first_name)}!`}</h1>
          ${editing ? "" : `<p class="mute" style="margin-top:0">Stell deine Astronautin oder deinen Astronauten zusammen.</p>`}
          <div class="models">${[["f", "Astronautin"], ["m", "Astronaut"]].map(([m, n]) => `<button type="button" class="model" data-m="${m}"></button>`).join("")}</div>
          <div class="skins" style="margin-top:12px">${A.SKINS.map((c, i) => `<button type="button" class="skin" data-s="${i}" style="background:${c}" aria-label="Farbe ${i + 1}"></button>`).join("")}</div>
          <label class="f">Frisur</label>
          <div class="hairs" id="hairs"></div>
          <div class="skins" style="margin-top:10px">${A.HAIRC.map(([n, c], i) => `<button type="button" class="skin hcol" data-h="${i}" style="background:${c}" aria-label="Haarfarbe ${n}"></button>`).join("")}</div>
          <p class="mute" style="font-size:13.5px;margin:12px 0 0">${editing ? "" : "Dein Anzug ist zuerst weiss. Weitere Farben und Extras verdienst du dir mit ⭐ Sternen."}</p>
          <div class="row">${editing ? `<button class="btn" data-back>Abbrechen</button><button class="btn primary" data-ok>Fertig ✓</button>` : `<button class="btn go" data-start>🚀 Start</button>`}</div>
        </div>
      </div></div>`;
    const paint = () => {
      $("#pv").innerHTML = A.svg(av, editing ? e.outfit : {}, { wave: true });
      const pr = $("#padRocket"); if (pr) pr.innerHTML = padRocket(av, editing ? e.outfit : {});
      $$("[data-m]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.m === av.model); b.innerHTML = A.head(Object.assign({}, av, { model: b.dataset.m, hair: hairPicked ? av.hair : (b.dataset.m === "f" ? "lang" : "kurz") }), {}) + (b.dataset.m === "f" ? "Astronautin" : "Astronaut"); });
      $$("[data-s]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === av.skin));
      $$("[data-h]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.h === av.hc));
      $("#hairs").innerHTML = A.STYLES.map(([k, n]) => `<button type="button" class="hair" data-hs="${k}" aria-pressed="${av.hair === k}" title="${n}">${A.face(Object.assign({}, av, { hair: k }))}<small>${n}</small></button>`).join("");
      $$("[data-hs]").forEach(b => b.onclick = () => { av.hair = b.dataset.hs; hairPicked = true; paint(); });
    };
    paint();
    $$("[data-m]").forEach(b => b.onclick = () => { av.model = b.dataset.m; if (!hairPicked) av.hair = av.model === "f" ? "lang" : "kurz"; paint(); });
    $$("[data-s]").forEach(b => b.onclick = () => { av.skin = +b.dataset.s; paint(); });
    $$("[data-h]").forEach(b => b.onclick = () => { av.hc = +b.dataset.h; paint(); });
    const save = () => { S.me.extras = Object.assign(e, { avatar: { model: av.model, skin: av.skin, hair: av.hair, hc: av.hc, outfit: e.outfit } }); return saveEx(true); };
    if (editing) { $("[data-back]").onclick = () => go("main"); $("[data-ok]").onclick = async () => { await save(); go("main"); toast("Neue Figur gespeichert!"); }; }
    else $("[data-start]").onclick = async () => { $("[data-start]").disabled = true; await save(); go("launch"); };
  }

  /* =================================================================
     4) Raketenstart
     ================================================================= */
  function viewLaunch() {
    (window.AL_LAUNCH3D ? window.AL_LAUNCH3D.run : window.AL_LAUNCH.run)(app, {
      avatar: ex().avatar, outfit: ex().outfit, sound: n => window.AL_SOUND.play(n),
      onDone: () => { S.me.extras.seenLaunch = true; saveEx(); launchedNow = true; go("main"); S.solar && S.solar.intro(); toast("Willkommen im All! Tipp auf Planeten, um sie zu entdecken.", 4200); }
    });
  }

  /* =================================================================
     5) Hauptansicht: Sonnensystem
     ================================================================= */
  let lastInfo = {};
  function viewMain() {
    const e = ex();
    app.innerHTML = `<canvas id="sky" aria-label="Sonnensystem – ziehen zum Verschieben, scrollen zum Zoomen"></canvas>
      <div class="hud hud-tl">
        <div class="pill brand">${logoSvg()}<div><b>Astrolab</b><span class="lvl" id="lvl">Sonnensystem</span></div></div>
        <div class="pill clock" title="In Astrolab dauert ein Erdjahr genau eine Stunde."><span class="erun">${window.AL_HOLO.icon("erde")}Erdrunde</span><span class="bar"><i id="yrbar" style="width:0"></i></span><span id="yr" class="mute" style="min-width:86px"></span><button type="button" id="spd" title="Zeitraffer" hidden>1×</button></div>
        <button class="pill sndbtn ico" type="button" id="snd" title="Ton an/aus"></button>
      </div>
      <div class="hud hud-tr"><button class="me" id="me" type="button"><span class="face" id="myface">${A.head(e.avatar, e.outfit)}</span><div><b>${esc(S.me.student.first_name)}</b><small>⭐ <span id="bal">${balance()}</span></small></div></button></div>
      <div class="hud hud-bc"><div class="zoombar kid">
        <button class="zb" type="button" id="zin" aria-label="Näher heran" title="Näher heran">+</button>
        <div class="kchips">${KIDZ.map(([i, ic, t]) => `<button type="button" class="chip kchip" data-l="${i}" title="${esc(D.LEVELS[i].name)}"><span class="ki">${window.AL_HOLO.icon(ic)}</span><span>${t}</span></button>`).join("")}</div>
        <button class="zb" type="button" id="zout" aria-label="Weiter weg" title="Weiter weg">−</button>
      </div></div>
      <button class="btn goto-btn" type="button" id="goto">${window.AL_HOLO.icon("rakete")}<span>Reiseziele</span></button>
      <div class="hud hud-br"><button class="station-btn holo" type="button" id="moonb">${window.AL_STATION.holoMoon()}Mondbasis</button><button class="station-btn holo" type="button" id="st">${window.AL_STATION.holoStation()}Raumstation</button></div>
      <div id="panelHost"></div>`;
    loadMission(); S.be.base(S.token).then(b => { S.base = b; }).catch(() => { });
    const solar = S.solar = window.AL_SOLAR_LAST = window.AL_SOLAR.create($("#sky"), { onPick: (id, tr) => tr ? (S.pending = id, closePanel()) : openPanel(id), onBase: () => { window.AL_SOUND.play("blip"); closePanel(); landOnMoon(); }, onView: updHud, onTrip: tripHud });
    solar.setTurbo && solar.setTurbo(hasMod("solar") ? .5 : 1);
    $("#zin").onclick = () => solar.zoomBy(2.2); $("#zout").onclick = () => solar.zoomBy(1 / 2.2);
    $$("[data-l]").forEach(b => b.onclick = () => { closePanel(); solar.goLevel(+b.dataset.l); emit("level", +b.dataset.l); });
    const speeds = [1, 60, 600]; let si = 0;
    $("#spd").onclick = () => { si = (si + 1) % speeds.length; solar.setSpeed(speeds[si]); $("#spd").textContent = speeds[si] + "×"; toast(si ? `Zeitraffer: ${speeds[si] === 60 ? "1 Jahr = 1 Minute" : "1 Jahr = 6 Sekunden"}` : "Echtzeit: 1 Jahr = 1 Stunde (wieder wie bei allen anderen)"); };
    $("#st").onclick = () => { window.AL_SOUND.play("blip"); openStation("map"); };
    $("#moonb").onclick = () => { window.AL_SOUND.play("blip"); openMoon(); };
    sndBtn($("#snd"));
    $("#me").onclick = openProfile;
    $("#goto").onclick = toggleGoto;
    lastInfo = {};
    function updHud(i) {
      if (Math.abs((lastInfo.z || 0) - i.z) > .002 || lastInfo.level !== i.level || lastInfo.sel !== i.sel) {
        const fo = i.sel && i.selNear ? D.byId(i.sel) : i.follow && i.level <= 1 && i.follow !== "erde" ? D.byId(i.follow) : null;
        const lt = fo ? fo.name + " – Nahansicht" : D.LEVELS[i.level].name;
        if ($("#lvl").textContent !== lt) $("#lvl").textContent = lt;
        if (i.selNear && i.sel !== lastInfo.sel) { let n = 0; try { n = +localStorage.getItem("astrolab.spinhint") || 0; } catch (e) { } if (n < 3) { try { localStorage.setItem("astrolab.spinhint", n + 1); } catch (e) { } setTimeout(() => toast("👆 Tipp: Wische über den Planeten – dann dreht er sich!"), 2500); } }
        if (lastInfo.level !== i.level) { const kl = KIDMAP[i.level] ?? i.level; $$("[data-l]").forEach(b => b.classList.toggle("on", +b.dataset.l === kl)); if (lastInfo.level != null) emit("level", i.level); }
      }
      i.left = Math.ceil((1 - i.frac) * 60);
      if (lastInfo.left !== i.left || lastInfo.speed !== i.speed) $("#yr").textContent = i.speed > 1 ? "Zeitraffer" : `noch ${i.left} min`;
      if (Math.abs((lastInfo.frac || 0) - i.frac) > .001) $("#yrbar").style.width = (i.frac * 100).toFixed(1) + "%";
      lastInfo = i;
    }
    solar.goLevel(1, 10);
    if (!m1Done()) setTimeout(() => { if (S.solar === solar && !TUT.active && !$("#kosmo")) tutButton(); }, launchedNow ? 4800 : 1200);
    else if (probeState().active) setTimeout(() => { if (S.solar === solar && !$("#kside")) probePill(); }, 1500);
    launchedNow = false;
  }
  let launchedNow = false;
  /* Zoom-Tasten für Kinder: wenige, mit Bild und einfachem Wort (Stufen-Nr. aus LEVELS) */
  const KIDZ = [[0, "erde", "Erde"], [1, "sonne", "Sonne"], [2, "planeten", "Planeten"], [4, "sterne", "Sterne"], [5, "galaxie", "Galaxie"], [8, "weltall", "Weltall"]];
  const KIDMAP = { 3: 2, 6: 5, 7: 8 };
  function sndBtn(b) {
    if (!b) return;
    const paint = () => { const S2 = window.AL_SOUND; b.textContent = b.classList.contains("ico") ? (S2.on && !S2.classOff ? "🔊" : "🔇") : S2.classOff ? "🔇 Ton aus (Klasse)" : S2.on ? "🔊 Ton an" : "🔇 Ton aus"; b.title = S2.classOff ? "Ton ist für die Klasse aus" : S2.on ? "Ton ausschalten" : "Ton einschalten"; b.disabled = S2.classOff; };
    paint(); b.onclick = () => { window.AL_SOUND.setOn(!window.AL_SOUND.on); paint(); window.AL_SOUND.play("blip"); };
  }
  const refreshMe = () => { const b = $("#bal"); if (b) b.textContent = balance(); const f = $("#myface"); if (f) f.innerHTML = A.head(ex().avatar, ex().outfit); };

  /* ---------- Info-Panel ---------- */
  const ballCss = o => o.color ? `background:radial-gradient(circle at 35% 30%, ${A.shade(o.color, .45)}, ${o.color} 55%, ${A.shade(o.color, -.45)})` : "background:radial-gradient(circle at 40% 35%, #C4B5FD, #4C1D95)";
  const iconOf = o => o.galaxy || o.id === "laniakea" || o.id === "lokalegruppe" ? "🌌" : o.cluster ? "✨" : o.probe ? "🛰️" : o.id === "universum" ? "🕸️" : o.ring ? "🪨" : o.size ? "⭐" : "";
  function openPanel(id, quiet) {
    const o = D.byId(id); if (!o) return;
    closeGoto(); if (!quiet) window.AL_SOUND.play("radio");
    const ic = iconOf(o), f = found(id);
    if (!f) {   // noch nicht gescannt: nur Name und Art, Daten gesperrt
      $("#panelHost").innerHTML = `<aside class="panel" role="dialog" aria-label="${esc(o.name)}">
        <div class="panel-h"><span class="pic" style="${ic ? "background:#0F1648" : ballCss(o)}">${ic}</span><div><p class="eyebrow" style="margin:0">${esc(o.kind || (o.host ? "Mond von " + D.byId(o.host).name : ""))}</p><h2>${esc(o.name)}</h2></div><button class="x" type="button" aria-label="Schliessen">✕</button></div>
        <div class="panel-b">
          <div class="nodata"><b>📡 KEINE DATEN</b><p>Über dieses Objekt weisst du noch nichts. Starte den Scanner, dann erfährst du alles darüber!</p></div>
          <div class="facts locked">${(o.facts || []).map(([k]) => `<div class="fact"><small>${esc(k)}</small><b>▒▒▒▒▒▒</b></div>`).join("")}</div>
          <div id="disc"><button class="btn primary block big" type="button" id="discBtn">📡 Scannen (+${discStars(o).n} ⭐${discStars(o).bonus ? " 🌱" : ""})</button></div>
          <button class="btn block" type="button" id="flyBtn" style="margin-top:10px">🚀 Hinfliegen</button>${id === "mond" ? `<button class="btn block primary" type="button" id="baseBtn" style="margin-top:10px">🏠 Zur Mondbasis der Klasse</button>` : ""}${probeBtn(o)}
        </div></aside>`;
      $("#panelHost .x").onclick = closePanel;
      $("#flyBtn").onclick = () => S.solar && S.solar.focus(id); if ($("#baseBtn")) $("#baseBtn").onclick = () => { closePanel(); openMoon(); }; if ($("#probeBtn")) $("#probeBtn").onclick = () => probeSearch(id);
      const db = $("#discBtn");
      db.onclick = async () => {
        db.disabled = true; db.textContent = "📡 Scanne …";
        try { const ds = discStars(o); const [st] = await Promise.all([S.be.award(S.token, "entdeckt", id, ds.n, { name: o.name }), scan(id, o)]); S.prog["entdeckt/" + id] = st; ds.use(); refreshMe(); openPanel(id, true); toast(`+${ds.n} ⭐ · ${o.name} gescannt und im Logbuch!${ds.bonus ? " 🌱 Doppelte Sterne dank Gewächshaus!" : ""}`); checkRank(); checkClass(); emit("disc", id); if (id === "sonne") setTimeout(flameReward, 1200); }
        catch (e) { db.disabled = false; db.textContent = `📡 Scannen (+${discStars(o).n} ⭐)`; toast(e.message); }
      };
      S.solar && (S.solar.select(id), S.solar.setShift(innerWidth > 760 ? -Math.min(210, innerWidth * .16) : 0));
      if (!quiet) emit("panel", id);
      return;
    }
    $("#panelHost").innerHTML = `<aside class="panel" role="dialog" aria-label="${esc(o.name)}">
      <div class="panel-h"><span class="pic" style="${ic ? "background:#0F1648" : ballCss(o)}">${ic}</span><div><p class="eyebrow" style="margin:0">${esc(o.kind || (o.host ? "Mond von " + D.byId(o.host).name : ""))}</p><h2>${esc(o.name)}</h2></div><button class="x" type="button" aria-label="Schliessen">✕</button></div>
      <div class="panel-b">
        <p>${esc(o.text)}</p>
        <div class="facts">${(o.facts || []).map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("")}</div>
        ${o.wow ? `<div class="wow"><b>Wusstest du?</b> ${esc(o.wow)}</div>` : ""}
        <div id="disc">${f ? `<div class="found"><span class="stamp">✓</span>Gescannt · im Logbuch</div>` : `<button class="btn primary block" type="button" id="discBtn">🔭 Entdeckt! Ins Logbuch eintragen (+${discStars(o).n} ⭐${discStars(o).bonus ? " 🌱" : ""})</button><p class="mute" style="font-size:13px;text-align:center;margin:6px 0 0">Lies zuerst die Infos oben.</p>`}</div>
        ${o.mission ? `<h3 style="margin-top:18px">Missionen</h3><div class="mission"><span class="ic">🛰️</span><div><b>${esc(o.mission)}</b><small>Kommt bald – ${esc(LP_NAME)} schaltet sie frei.</small></div></div>` : ""}
        <button class="btn block" type="button" id="flyBtn" style="margin-top:10px">🚀 Hinfliegen</button>${id === "mond" ? `<button class="btn block primary" type="button" id="baseBtn" style="margin-top:10px">🏠 Zur Mondbasis der Klasse</button>` : ""}${probeBtn(o)}
        ${(() => { const q = { sonne: 1, merkur: 1, venus: 1, erde: 1, mond: 1, mars: 1, jupiter: 1, saturn: 1, uranus: 1, neptun: 1 }[id] ? "Solar System Scope (CC BY 4.0), nach NASA-Daten"
          : { io: "NASA/JPL (Voyager & Galileo)", europa: "NASA/JPL (Voyager & Galileo), eingefärbt", ganymed: "NASA/JPL (Voyager & Galileo), eingefärbt", kallisto: "NASA/JPL (Voyager & Galileo), eingefärbt", ceres: "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA (Raumsonde Dawn)", pluto: "NASA/JHUAPL/SwRI (Raumsonde New Horizons), der dunkle Süden ist ergänzt", titan: "berechnet – Titan ist von einer dichten orangen Dunsthülle umgeben" }[id];
          return q ? `<p class="mute" style="font-size:11.5px;margin-top:14px">Oberflächenbild: ${q}. Lichtseite und Schatten zeigen, wo die Sonne gerade steht.</p>` : ""; })()}
      </div></aside>`;
    $("#panelHost .x").onclick = closePanel;
    $("#flyBtn").onclick = () => S.solar && S.solar.focus(id); if ($("#baseBtn")) $("#baseBtn").onclick = () => { closePanel(); openMoon(); }; if ($("#probeBtn")) $("#probeBtn").onclick = () => probeSearch(id);
    const db = $("#discBtn");
    if (db) db.onclick = async () => {
      db.disabled = true; db.textContent = "📡 Scanne …";
      try { const ds = discStars(o); const [st] = await Promise.all([S.be.award(S.token, "entdeckt", id, ds.n, { name: o.name }), scan(id, o)]); S.prog["entdeckt/" + id] = st; ds.use(); refreshMe(); $("#disc").innerHTML = `<div class="found"><span class="stamp">✓</span>Im Logbuch eingetragen</div>`; toast(`+${ds.n} ⭐ · ${o.name} entdeckt!${ds.bonus ? " 🌱 Doppelte Sterne dank Gewächshaus!" : ""}`); window.AL_SOUND.play("chime"); checkRank(); checkClass(); emit("disc", id); }
      catch (e) { db.disabled = false; toast(e.message); }
    };
    S.solar && (S.solar.select(id), S.solar.setShift(innerWidth > 760 ? -Math.min(210, innerWidth * .16) : 0));
    if (!quiet) emit("panel", id);
  }
  /* ---------- Scanner: tastet das Objekt ab, bevor es ins Logbuch kommt ---------- */
  function scan(id, o) {
    return new Promise(done => {
      const el = document.createElement("div"); el.className = "scan";
      const lines = [["OBJEKT", o.name], ["TYP", o.kind || (o.host ? "Mond" : "")], ...(o.facts || []).slice(0, 3).map(([k, v]) => [k.toUpperCase(), v])];
      el.innerHTML = `<div class="scan-ret"><span class="scan-grid"></span><span class="scan-beam"></span><span class="scan-ring"></span><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i></div>
        <div class="scan-data"><div class="scan-h">📡 SCAN <b id="scp">0 %</b></div><div class="scan-bar"><i id="scb"></i></div>${lines.map(([k, v], i) => `<div class="scan-l" style="animation-delay:${.35 + i * .38}s"><small>${esc(k)}</small>${esc(v)}</div>`).join("")}<div class="scan-ok">✓ INS LOGBUCH ÜBERTRAGEN</div></div>`;
      document.body.appendChild(el); document.body.classList.add("scanning");
      window.AL_SOUND.play("scan");
      const t0 = performance.now(), D = 2600; let raf;
      const loop = now => {
        const p = S.solar && S.solar.screen(id), q = Math.min(1, (now - t0) / D);
        if (p) { const r = Math.max(46, Math.min(p.r * 1.12, Math.min(innerWidth, innerHeight) * .42)); const ret = $(".scan-ret", el); ret.style.left = (p.x - r) + "px"; ret.style.top = (p.y - r) + "px"; ret.style.width = ret.style.height = 2 * r + "px";
          const dd = $(".scan-data", el), w = dd.offsetWidth || 260; let lx = p.x - r - w - 24; if (lx < 10) lx = Math.min(innerWidth - w - 10, p.x + r + 24); dd.style.left = lx + "px"; dd.style.top = Math.max(70, Math.min(innerHeight - dd.offsetHeight - 120, p.y - 90)) + "px"; }
        $("#scp", el).textContent = Math.round(q * 100) + " %"; $("#scb", el).style.width = q * 100 + "%";
        if (q < 1) raf = requestAnimationFrame(loop);
        else { el.classList.add("done"); window.AL_SOUND.play("chime"); setTimeout(() => { el.classList.add("out"); setTimeout(() => { el.remove(); document.body.classList.remove("scanning"); done(); }, 450); }, 900); }
      };
      raf = requestAnimationFrame(loop);
    });
  }
  function closePanel() { const h = $("#panelHost"), was = !!(h && h.innerHTML); if (h) h.innerHTML = ""; S.solar && (S.solar.unselect(), S.solar.setShift(0)); if (was) emit("close"); }
  let lastRank = null;
  function checkRank() { const r = rank().name; if (lastRank && r !== lastRank) { toast(`🎉 Neuer Rang: ${r}!`, 4000); setTimeout(() => window.AL_SOUND.play("fanfare"), 500); } lastRank = r; }
  /* ---------- Klassen-Mission ---------- */
  S.mission = null;
  /* ---------- Baumaterial der Mondbasis: Mondgestein (Posten), Sternenkristalle (Hauptmissionen), Metallteile (Nebenmissionen) ---------- */
  const matsOf = m => (m && m.mats) || { gestein: 0, kristall: 0, metall: 0 };
  const matFull = (m, k) => Math.max(1, Math.ceil(((m && m.goal) || 300) * D.MATS.find(x => x[0] === k)[5]));
  const matNeed = (m, f, k) => Math.ceil(matFull(m, k) * f);
  const matsOk = (m, f) => !!m && D.MATS.every(([k]) => (matsOf(m)[k] || 0) >= matNeed(m, f, k));
  const matFrac = m => !m ? 0 : Math.min(1, ...D.MATS.map(([k]) => (matsOf(m)[k] || 0) / matFull(m, k)));
  const matPills = m => D.MATS.map(([k, n, ic]) => `<span class="matp" title="${n}">${ic} ${matsOf(m)[k] || 0}</span>`).join("");
  /* Balken je Material bis zum Bedarf für den Anteil f (z.B. nächstes Modul) */
  const matBars = (m, f) => `<div class="mats">${D.MATS.map(([k, n, ic, from, cls]) => { const have = matsOf(m)[k] || 0, need = matNeed(m, f, k), ok = have >= need;
    return `<div class="matr ${cls}${ok ? " ok" : ""}"><span class="mi">${ic}</span><div class="mt"><b>${n}</b><small>aus ${from}</small><div class="mb"><i style="width:${Math.min(100, have / need * 100)}%"></i></div></div><span class="mn">${Math.min(have, need)} / ${need}${ok ? " ✓" : ""}</span></div>`; }).join("")}</div>`;
  const stagesOf = m => m ? D.CLASS_STAGES.filter(st => matsOk(m, st[0])).length : 0;
  async function loadMission() { try { S.mission = await S.be.classMission(S.token); } catch (e) { S.mission = S.mission || null; } return S.mission; }
  async function checkClass() {
    const m = await loadMission(); if (!m) return;
    const n = stagesOf(m), e = ex(), seen = e.clsSeen || 0;
    if (n > seen) { const st = D.CLASS_STAGES[n - 1]; e.clsSeen = n; S.me.extras = e; saveEx(); if (seen > 0 || n > 0) { window.AL_SOUND.play("fanfare"); toast(`🎉 Auf eurer Mondbasis wurde «${st[1]}» gebaut!`, 5000); } }
  }
  function missionBox(m, compact) {
    if (!m) return "";
    const n = stagesOf(m), next = D.CLASS_STAGES[n];
    return `<div class="cm${compact ? " compact" : ""}"><div class="cm-h"><b>🧱 Baumaterial der Klasse</b><span class="matps">${matPills(m)}</span></div>
      ${next ? `<p class="mute" style="margin:6px 0 4px">Für das nächste Modul <b>${next[2]} ${esc(next[1])}</b> braucht eure Klasse:</p>${matBars(m, next[0])}` : `<p class="mute">Alle Module der Mondbasis sind gebaut! 🎉</p>`}
      <p class="mute" style="font-size:14px">🔴 Posten bringen <b>Mondgestein</b> · 🟣 Hauptmissionen <b>Sternenkristalle</b> · 🔵 Nebenmissionen <b>Metallteile</b>. ⭐ Sterne sind für deine Raumstation und deine Kleider.</p>
      ${compact ? "" : `<div class="cm-list">${D.CLASS_STAGES.map(st => { const ok = matsOk(m, st[0]); return `<div class="cm-st${ok ? " ok" : ""}"><span class="ic">${ok ? st[2] : "🔒"}</span><div><b>${esc(st[1])}</b><small>${ok ? esc(st[3]) : D.MATS.map(([k, , ic]) => `${ic} ${matNeed(m, st[0], k)}`).join(" · ")}</small></div></div>`; }).join("")}</div>`}</div>`;
  }


  /* ---------- Reise zu einem Objekt (Helm-Display-Anzeige) ---------- */
  function flyOpen(id) { closeGoto(); const tr = S.solar && S.solar.focus(id); if (tr) { S.pending = id; closePanel(); } else openPanel(id); }
  function fmtDist(au) {
    const km = au * 149597870.7, ly = au / D.LY;
    if (ly >= 1e9) return (ly / 1e9).toLocaleString("de-CH", { maximumFractionDigits: 1 }) + " Mrd. Lichtjahre";
    if (ly >= 1e6) return (ly / 1e6).toLocaleString("de-CH", { maximumFractionDigits: 1 }) + " Mio. Lichtjahre";
    if (ly >= .5) return Math.round(ly).toLocaleString("de-CH") + " Lichtjahre";
    if (km >= 1e9) return (km / 1e9).toLocaleString("de-CH", { maximumFractionDigits: 1 }) + " Mrd. km";
    if (km >= 1e6) return Math.round(km / 1e6).toLocaleString("de-CH") + " Mio. km";
    return Math.round(km).toLocaleString("de-CH") + " km";
  }
  let tripT = 0;
  function tripHud(ev) {
    let el = $("#trip");
    if (!el) { el = document.createElement("div"); el.id = "trip"; el.className = "trip"; document.body.appendChild(el); }
    clearTimeout(tripT);
    const o = ev.id ? D.byId(ev.id) : null, nm = o ? o.name.toUpperCase() : "";
    const show = (a, b, cls) => { el.className = "trip on " + (cls || ""); el.innerHTML = `<div class="trip-a">${a}</div><div class="trip-b">${b}</div><div class="trip-bar"><i></i></div>`; };
    if (ev.phase === "ignite") { S.tripDist = ev.dist; show(`◉ KURS GESETZT: ${esc(nm)}`, "TRIEBWERKE ZÜNDEN …", "ign"); window.AL_SOUND.play("thrust"); closeGoto(); }
    else if (ev.phase === "cruise") show(`▲ UNTERWEGS NACH ${esc(nm)}`, `ENTFERNUNG: ${esc(fmtDist(S.tripDist || 0))}`, "go");
    else if (ev.phase === "approach") { show(`▼ ANFLUG: ${esc(nm)}`, "BREMSDÜSEN AKTIV", "app"); setTimeout(() => window.AL_SOUND.play("brake"), 900); }
    else if (ev.phase === "arrive") { show(`✓ ANKUNFT: ${esc(nm)}`, "", "arr"); window.AL_SOUND.play("blip"); tripT = setTimeout(() => el.className = "trip", 1700); if (S.pending === ev.id) { S.pending = null; openPanel(ev.id); } }
    else { el.className = "trip"; S.pending = null; }
  }

  /* ---------- Ziel-Liste ---------- */
  function closeGoto() { const g = $(".goto-list"); if (g) g.remove(); }
  function toggleGoto() {
    if ($(".goto-list")) return closeGoto();
    const grp = [["Sonnensystem", D.BODIES.concat(D.DEEP.filter(o => o.ring || o.probe))], ["Monde", D.MOONS], ["Sterne", D.DEEP.filter(o => o.size)], ["Galaxien & mehr", D.DEEP.filter(o => !o.ring && !o.probe && !o.size)]];
    const el = document.createElement("div"); el.className = "goto-list";
    const spy = hasMod("obs"), nextNew = spy ? grp.flatMap(g => g[1]).find(o => !found(o.id)) : null;
    el.innerHTML = (spy ? `<div class="spy">🔭 <b>Spürnase</b> von deinem Observatorium${nextNew ? `<button type="button" class="btn small primary" data-g="${nextNew.id}">Zur nächsten Entdeckung: ${esc(nextNew.name)}</button>` : `<span>Du hast alles entdeckt! 🏆</span>`}</div>` : "")
      + grp.map(([n, l]) => { const open = l.filter(o => !found(o.id)).length; return `<h4>${n}${spy && open ? ` <span class="nwc">${open} neu</span>` : ""}</h4>${l.map(o => `<button type="button" data-g="${o.id}"${spy && !found(o.id) ? ` class="nw"` : ""}><span class="gic">${window.AL_HOLO.body(o)}</span>${esc(o.name)}${found(o.id) ? `<span class="ok">✓</span>` : spy ? `<span class="nwb">❓ neu</span>` : ""}</button>`).join("")}`; }).join("");
    document.body.appendChild(el);
    $$("[data-g]", el).forEach(b => b.onclick = () => flyOpen(b.dataset.g));
    emit("goto");
  }

  /* ---------- Belohnung: Flammen-Anzug für den Sonnen-Scan ---------- */
  function flameReward() {
    const e = ex(), ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet reward" style="text-align:center"><p class="eyebrow">Neuer Anzug freigeschaltet</p><h2>🔥 Flammen-Anzug</h2>
      <div class="reward-fig">${A.svg(e.avatar, Object.assign({}, e.outfit, { suit: "flamme" }), { wave: true })}</div>
      <p>${esc(KT.r_flamme)}</p>
      <div class="row" style="justify-content:center"><button class="btn big" data-later>Später</button><button class="btn big primary" data-wear>🔥 Gleich anziehen</button></div></div>`;
    document.body.appendChild(ov); window.AL_SOUND.play("fanfare"); speak(KT.r_flamme, true, "r_flamme");
    const close = () => { speakStop(); ov.remove(); };
    $("[data-later]", ov).onclick = close;
    $("[data-wear]", ov).onclick = () => { e.outfit.suit = "flamme"; e.avatar = Object.assign({}, e.avatar, { outfit: e.outfit }); S.me.extras = e; saveEx(); refreshMe(); toast("Flammen-Anzug angezogen! 🔥"); close(); };
  }

  /* ---------- Profil ---------- */
  function openProfile() {
    const e = ex(), r = rank(), t = starsTotal();
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet" style="text-align:center">
      <div style="width:150px;margin:0 auto">${A.svg(e.avatar, e.outfit)}</div>
      <h2 style="margin-top:6px">${esc(S.me.student.first_name)}</h2>
      <p class="eyebrow">${esc(r.name)}</p>
      <p>⭐ ${t} Sterne gesammelt · ${balance()} übrig<br><span class="mute">${DISC.filter(o => found(o.id)).length} von ${DISC.length} Objekten entdeckt</span></p>
      ${r.next ? `<p class="mute" style="font-size:14px">Noch ${r.next[0] - t} ⭐ bis «${esc(r.next[1])}»</p>` : ""}
      <div class="row" style="justify-content:center"><button class="btn" data-q>👕 Quartier</button><button class="btn" data-f>🧑‍🚀 Figur ändern</button></div>
      <div class="row" style="justify-content:center"><button class="btn tutb" data-tut>▶ Tutorial ${m1Done() ? "nochmal spielen" : "spielen"}</button></div>
      <div class="row" style="justify-content:center"><button class="btn danger" data-out>Abmelden</button><button class="btn primary" data-x>Schliessen</button></div>
      <button type="button" class="link reset-link" data-reset>♻️ Account komplett zurücksetzen</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = ev => { if (ev.target === ov) close(); };
    $("[data-x]", ov).onclick = close;
    $("[data-q]", ov).onclick = () => { close(); openStation("quarters"); };
    $("[data-tut]", ov).onclick = () => { close(); closePanel(); const k = $("#kosmo"); if (k) k.remove(); tutStart(m1Done()); };
    $("[data-reset]", ov).onclick = () => { close(); askReset(); };
    $("[data-f]", ov).onclick = () => { close(); if (S.solar) { S.solar.destroy(); S.solar = null; } viewPort(true); };
    $("[data-out]", ov).onclick = async () => { close(); await S.be.logout(S.token); store.del("astrolab.token"); S.token = null; S.me = null; S.cls = null; go("names"); };
  }

  /* =================================================================
     6) Raumstation
     ================================================================= */
  async function openStation(tab) {
    closePanel(); closeGoto();
    await checkClass();
    const el = document.createElement("div"); el.className = "station"; el.id = "station";
    el.innerHTML = `<div class="st-head">${logoSvg().replace("<svg ", '<svg width="40" height="40" ')}<h2>Raumstation</h2><span class="pill" style="margin-left:12px">⭐ <b id="stbal">${balance()}</b></span><button class="pill sndbtn ico" type="button" id="snd2" style="margin-left:auto"></button><button class="btn x" type="button" style="margin-left:8px">🌌 Zurück ins All</button></div>
      <div class="tabs" role="tablist">${[["map", "🛰️ Übersicht"], ["build", "🔧 Ausbau"], ["quarters", "🛏️ Quartier"], ["missions", "🎯 Missionen"], ["log", "📖 Logbuch"]].map(([k, n]) => `<button class="tab" role="tab" data-tab="${k}">${n}</button>`).join("")}</div>
      <div class="st-body" id="stb"></div>`;
    document.body.appendChild(el);
    $(".x", el).onclick = () => { stop3(); el.remove(); refreshMe(); emit("stationClose"); };
    sndBtn($("#snd2", el));
    let st3 = null;
    const stop3 = () => { if (st3) { try { st3.dispose(); } catch (e) { } st3 = null; } };
    const show = t => {
      stop3();
      $$(".tab", el).forEach(b => b.setAttribute("aria-selected", b.dataset.tab === t.split(":")[0]));
      el.classList.toggle("dark", t === "map");
      const B = $("#stb", el);
      if (t === "map") {
        const svg = () => window.AL_STATION.scene({ mods: myMods(), stages: 0, className: S.me.class_name });
        const use3d = window.AL_ST3D && window.AL_ST3D.webglOk();
        B.innerHTML = `<div class="st-map${use3d ? " st3" : ""}">${use3d ? `<div class="st3-view"></div>` : svg()}<div class="st-overlay"><button class="btn big" type="button" id="bordBtn">${bordLabel()}</button><button class="btn big" type="button" data-go="build">🔧 Station ausbauen</button><button class="btn big primary" type="button" data-moon>🌙 Zur Mondbasis</button></div></div>`;
        $$("[data-moon]", B).forEach(b => b.onclick = () => { stop3(); el.remove(); openMoon(); });
        const bindSvg = () => $$(".mod, .tag", B).forEach(m => m.onclick = () => { window.AL_SOUND.play("blip"); show(m.dataset.tab); });
        $$("[data-go]", B).forEach(b => b.onclick = () => show(b.dataset.go));
        $("#bordBtn", B).onclick = () => { window.AL_SOUND.play("blip"); boardDlg(id => show("build:" + id)); };
        if (use3d) { const V3 = $(".st3-view", B);
          window.AL_ST3D.mount(V3, { mods: myMods() }, tab => { window.AL_SOUND.play("blip"); if (tab.startsWith("mod:")) modDlg(tab.slice(4), id => show("build:" + id)); else show(tab); }).then(c => { if (V3.isConnected) st3 = c; else c.dispose(); })
            .catch(() => { if (!V3.isConnected) return; const M = $(".st-map", B); M.classList.remove("st3"); V3.outerHTML = svg(); bindSvg(); });
        } else bindSvg();
      }
      if (t === "quarters") quarters(B);
      if (t === "build" || t.startsWith("build:")) build(B, t.split(":")[1] || null);
      if (t === "missions") missionRoom(B, () => { el.remove(); tutStart(true); });
      if (t === "log") logbook(B);
    };
    $$(".tab", el).forEach(b => b.onclick = () => show(b.dataset.tab));
    show(tab || "map");
    emit("station");
  }
  const myMods = () => D.STATION_MODS.filter(m => ex().owned.includes("station:" + m[0])).map(m => m[0]);
  const hasMod = id => !!(S.me && ex().owned.includes("station:" + id));
  /* Fortschritt statt Kalender: Astrolab läuft oft an einem einzigen Tag. Darum kommen die Belohnungen
     nach einer Anzahl Entdeckungen + Missionen + Posten («Schritte»), nicht nach Tagen. */
  const steps = () => Object.keys(S.prog).filter(k => /^(entdeckt|mission|posten)\//.test(k) && S.prog[k] > 0).length;
  const cyc = n => { const p = steps(); return { k: Math.floor(p / n), left: n - p % n }; };
  const stepTxt = n => n === 1 ? "1 weiteren Entdeckung oder Mission" : n + " weiteren Entdeckungen oder Missionen";
  const nFound = () => DISC.filter(o => found(o.id)).length;
  /* Gewächshaus der Station: jede 3. Entdeckung gibt doppelt Sterne */
  function discStars(o) {
    const bonus = hasMod("garten") && (nFound() + 1) % 3 === 0;
    return { n: Math.min(100, o.stars * (bonus ? 2 : 1)), bonus, use: () => { } };
  }
  /* Funkspruch: nach jeder Entdeckung ein neues, noch nicht entdecktes Ziel */
  function funkTarget() { const open = DISC.filter(o => !found(o.id)); return open.length ? open[(nFound() * 7) % open.length] : null; }
  const funkKey = () => { const o = funkTarget(); return "station/funk-" + (o ? o.id : "fertig"); };
  const paketKey = () => "station/paket-" + cyc(5).k;
  const paketReady = () => cyc(5).k > 0 && !(paketKey() in S.prog);
  const modNews = () => (hasMod("antenne") && funkTarget() && !(funkKey() in S.prog) ? 1 : 0) + (hasMod("dock") && paketReady() ? 1 : 0);
  /* Bordcomputer: alle Module mit ihrem Nutzen */
  function boardDlg(onBuild) {
    const ov = document.createElement("div"); ov.className = "overlay";
    const render = () => {
      ov.innerHTML = `<div class="sheet bord"><h2>🖥️ Bordcomputer</h2><p class="mute">Jedes Modul hilft dir auf deiner Reise. Tippe ein Modul an.</p>
        <div class="bord-l">${D.STATION_MODS.map(([id, n, p, ic, , use]) => { const own = hasMod(id), news = own && ((id === "antenne" && funkTarget() && !(funkKey() in S.prog)) || (id === "dock" && paketReady()));
          return `<button type="button" class="bord-m${own ? " own" : ""}" data-m="${id}"><span class="bm-ic">${ic}</span><span class="bm-t"><b>${esc(n)}${news ? ` <i class="bm-new">NEU</i>` : ""}</b><small>${esc(use)}</small></span><span class="bm-s">${own ? "✓ aktiv" : `🔒 ${p} ⭐`}</span></button>`; }).join("")}</div>
        <button type="button" class="btn block" data-x style="margin-top:12px">Schliessen</button></div>`;
      $("[data-x]", ov).onclick = () => ov.remove();
      $$("[data-m]", ov).forEach(b => b.onclick = () => { window.AL_SOUND.play("blip"); ov.remove(); modDlg(b.dataset.m, onBuild); });
    };
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    render(); document.body.appendChild(ov);
  }
  function modDlg(id, onBuild) {
    const m = D.STATION_MODS.find(x => x[0] === id); if (!m) return;
    const [, n, p, ic, txt, use] = m, own = hasMod(id);
    const ov = document.createElement("div"); ov.className = "overlay";
    const close = () => { ov.remove(); const b = $("#bordBtn"); if (b) b.innerHTML = bordLabel(); };
    const render = () => {
      let act = "";
      if (!own) act = `<p class="mute">Dieses Modul hast du noch nicht. Du kannst es im Ausbau für <b>${p} ⭐</b> anbauen.</p><button type="button" class="btn primary block" data-build>🔧 Zum Ausbau</button>`;
      else if (id === "antenne") {
        const o = funkTarget(), done = funkKey() in S.prog;
        act = o ? `<div class="funk"><p class="funk-h">📡 FUNKSPRUCH VON KOSMO</p><p>«Neues Signal empfangen! Es kommt von <b>${esc(o.name)}</b>${o.kind ? ` – ${o.kind.match(/^(Galaxie|Wolke|Sonde|Raumsonde|Galaxiengruppe|Zwerggalaxie)$/) ? "eine" : "ein"} ${esc(o.kind)}` : o.host ? `, einem Mond von ${esc(D.byId(o.host).name)}` : ""}. Das hast du noch nicht entdeckt. Flieg hin und scanne es!»</p></div>
          ${done ? `<div class="pstate done">✅ Abgehört! Sobald du ${esc(o.name)} entdeckt hast, kommt der nächste Funkspruch.</div>` : `<button type="button" class="btn block" data-funk>🎧 Abhören (+1 ⭐)</button>`}
          <button type="button" class="btn primary block big" data-fly="${o.id}" style="margin-top:8px">🚀 Hinfliegen zu ${esc(o.name)}</button>`
          : `<div class="pstate done">🏆 Du hast alles entdeckt! Die Antenne empfängt nur noch Grüsse von Voyager 1.</div>`;
      } else if (id === "garten") { const left = 3 - (nFound() % 3); act = left === 1 ? `<div class="pstate on">🌱 Ernte bereit: Deine nächste Entdeckung bringt <b>doppelt so viele Sterne</b>!</div>` : `<div class="pstate done">🥕 Noch ${left - 1} ${left - 1 === 1 ? "Entdeckung" : "Entdeckungen"}, dann bringt die nächste doppelt so viele Sterne.</div>`; }
      else if (id === "solar") act = `<div class="pstate on">🔆 Turbo ist eingeschaltet. Deine Rakete fliegt doppelt so schnell.</div>`;
      else if (id === "obs") act = `<div class="pstate on">🔭 Spürnase ist eingeschaltet. Öffne <b>Reiseziele</b>: Dort ist alles Neue markiert.</div><button type="button" class="btn primary block" data-goto>🗺️ Reiseziele öffnen</button>`;
      else if (id === "dock") { const c = cyc(5);
        act = paketReady() ? `<div class="pstate on">🚀 Ein Versorgungsschiff hat angedockt!</div><button type="button" class="btn primary block big" data-pak>📦 Paket öffnen (+5 ⭐)</button>` : `<div class="pstate done">📦 Das nächste Versorgungsschiff kommt nach ${stepTxt(c.left)}.</div>`; }
      ov.innerHTML = `<div class="sheet modd"><div class="modd-h"><span class="bm-ic big">${ic}</span><div><h2 style="margin:0">${esc(n)}</h2><small class="mute">${esc(txt)}</small></div></div>
        <div class="modd-use"><b>Das bringt dir das Modul:</b><p>${esc(use)}</p></div>${act}
        <button type="button" class="btn block" data-x style="margin-top:10px">Schliessen</button></div>`;
      $("[data-x]", ov).onclick = close;
      const q = s => $(s, ov);
      if (q("[data-build]")) q("[data-build]").onclick = () => { close(); onBuild && onBuild(id); };
      if (q("[data-fly]")) q("[data-fly]").onclick = () => { close(); const st = $("#station"); if (st) st.remove(); refreshMe(); flyOpen(q("[data-fly]").dataset.fly); };
      if (q("[data-goto]")) q("[data-goto]").onclick = () => { close(); const st = $("#station"); if (st) st.remove(); refreshMe(); setTimeout(toggleGoto, 300); };
      const claim = async (key, n, msg, snd) => { try { const [mo, ac] = key.split("/"); const st = await S.be.award(S.token, mo, ac, n, {}); S.prog[key] = st; window.AL_SOUND.play(snd); toast(msg); const sb = $("#stbal"); if (sb) sb.textContent = balance(); refreshMe(); render(); } catch (e) { toast(e.message); } };
      if (q("[data-funk]")) q("[data-funk]").onclick = () => { const o = funkTarget(); if (o) speak(`Neues Signal empfangen! Es kommt von ${o.name}. Flieg hin und scanne es!`); claim(funkKey(), 1, "📡 Funkspruch empfangen! +1 ⭐", "radio"); };
      if (q("[data-pak]")) q("[data-pak]").onclick = () => claim(paketKey(), 5, "📦 Im Paket: 5 ⭐ und frischer Proviant! +5 ⭐", "fanfare");
    };
    ov.onclick = e => { if (e.target === ov) close(); };
    render(); document.body.appendChild(ov);
  }
  const bordLabel = () => { const n = modNews(); return `🖥️ Bordcomputer${n ? ` <span class="bdot">${n}</span>` : ""}`; };
  /* Innenansicht: Hintergrund-Bild + Bildschirm (HTML) an der richtigen Stelle + Personen davor */
  function intView(B, kind, screenHtml, people, place) {
    const Q = window.AL_STATION.INT_SCREENS[kind], pc = (v, t) => (v / t * 100).toFixed(2) + "%";
    B.innerHTML = `<div class="int int-${kind}"><div class="int-box">${window.AL_STATION.interior(kind, place)}
      <div class="int-scr" style="left:${pc(Q.x, 1600)};top:${pc(Q.y, 900)};width:${pc(Q.w, 1600)};height:${pc(Q.h, 900)}">${screenHtml}</div>${people || ""}</div></div>`;
    return $(".int-scr", B);
  }
  const person = (av, name, cls) => `<div class="int-p ${cls || ""}"><div class="fig">${A.svg(av || { model: "m", skin: 1 }, (av && av.outfit) || {})}</div><b>${esc(name)}</b></div>`;
  /* Kinderfreundliche Ja/Nein-Frage statt Browser-Fenster */
  function askYes(title, text, yes) {
    return new Promise(res => {
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet ask" style="text-align:center"><h2>${title}</h2>${text ? `<p>${text}</p>` : ""}<div class="row" style="justify-content:center"><button class="btn big" data-n>Nein</button><button class="btn big primary" data-y>${yes || "Ja"}</button></div></div>`;
      document.body.appendChild(ov); const done = v => { ov.remove(); res(v); };
      $("[data-y]", ov).onclick = () => done(true); $("[data-n]", ov).onclick = () => done(false); ov.onclick = e => { if (e.target === ov) done(false); };
    });
  }
  /* =================================================================
     Gemeinsame Missions-Übersicht (Missionskontrolle auf der Station = Missionsterminal auf der Mondbasis)
     ================================================================= */
  let MCAT = null;   /* gewählte Kategorie im Missionsterminal: null = Übersicht mit 3 Fenstern */
  function missionListHtml(b) {
    b = b || {}; const built = baseBuilt(b), posten = b.posten || [], res = b.res || [];
    const mine = (b.groups || []).find(g => g.id === b.mygroup);
    const lock = `<span class="ok-pill off">🔒 nach Mission 1</span>`;
    const grp = `<p class="mute ml-grp">${mine ? `Du bist in der Gruppe <b>${esc(mine.emoji)} ${esc(mine.name)}</b>. Bei Posten reservierst du für die ganze Gruppe.` : "Du bist allein unterwegs. Eine Gruppe kannst du im Treffpunkt der Mondbasis gründen."}</p>`;
    const H = { main: `      <div class="mcat c-main"><h3 class="scr-sub"><i></i>Hauptmissionen <small>Planeten · für die ganze Klasse</small></h3>
      <div class="pmis big tutc"><span class="p-ic">🌍</span><div style="flex:1"><span class="tut-tag">TUTORIAL</span><b>Mission 1: Erde</b><small>Kosmo zeigt dir, wie Astrolab geht.</small></div>${m1Done() ? `<span class="ok-pill">✓ geschafft</span><button class="btn tutb" data-m1>Nochmal</button>` : `<button class="btn primary big tutb" data-m1>▶ Tutorial spielen</button>`}</div>
      ${D.all().filter(o => o.mission).map(o => `<div class="pmis big c-main lockd"><span class="p-ic"><span class="ic" style="display:block;width:40px;height:40px;border-radius:50%;${ballCss(o)}"></span></span><div style="flex:1"><b>${esc(o.mission)}</b><small>${esc(o.name)} · kommt bald</small></div><span class="ok-pill off">🔒 bald</span></div>`).join("")}</div>`, side: `      <div class="mcat c-side"><h3 class="scr-sub"><i></i>Nebenmissionen <small>allein · je ca. 5 Minuten</small></h3>
      <div class="pmis big side c-side"><span class="p-ic">${window.AL_HOLO.body({ probe: true })}</span><div style="flex:1"><b>Die verschollene Raumsonde</b><small>Finde die verirrte Sonde mit Funk-Hinweisen · bis 9 ⭐${probeDone() ? ` · ✓ ${probeDone()}× gefunden` : ""}</small></div>${!m1Done() ? lock : `<button class="btn primary big" data-probe>${probeState().active ? "▶️ Weiter" : probeDone() ? "🔁 Neue Sonde" : "▶️ Start"}</button>`}</div>
      <div class="pmis big side c-side"><span class="p-ic">${window.AL_HOLO.icon("planeten")}</span><div style="flex:1"><b>Sprung-Labor</b><small>Wie hoch springst du auf Mond, Mars und Jupiter? · 6 ⭐${jumpDone() ? " · ✓ geschafft" : ""}</small></div>${!m1Done() ? lock : `<button class="btn primary big" data-jumplab>${jumpDone() ? "🔁 Nochmal" : "▶️ Start"}</button>`}</div>
      ${(window.AL_SIDES || []).map(m => `<div class="pmis big side c-side"><span class="p-ic">${m.icon()}</span><div style="flex:1"><b>${esc(m.title)}</b><small>${esc(m.desc)} · ${m.stars} ⭐${S.prog["mission/side_" + m.id] > 0 ? " · ✓ geschafft" : ""}</small></div>${!m1Done() ? lock : `<button class="btn primary big" data-side="${m.id}">${S.prog["mission/side_" + m.id] > 0 ? "🔁 Nochmal" : "▶️ Start"}</button>`}</div>`).join("")}</div>`, post: `      <div class="mcat c-post"><h3 class="scr-sub"><i></i>Posten <small>im Schulzimmer · mit der Gruppe</small></h3>
      ${!built ? `<p class="mute">Posten gibt es, sobald eure Mondbasis steht.</p>` : posten.length ? posten.map(p => {
        const open = res.filter(r => r.posten === p.id && r.status !== "fertig"), my = res.filter(r => r.posten === p.id && r.mine).pop();
        const slots = +p.slots || 0, free = slots ? Math.max(0, slots - open.length) : null, done = S.prog["posten/" + p.id] > 0;
        let act = "";
        if (my && my.status === "wartet") act = `<div class="pstate wait">⏳ Warte auf ${esc(LP_NAME)}.</div><div class="row" style="margin-top:6px"><button class="btn small primary" data-code="${my.id}" data-act="aktiv">🔑 Code eingeben</button><button class="btn small" data-cancel="${my.id}">Abmelden</button></div>`;
        else if (my && my.status === "aktiv") act = `<div class="pstate go">✅ Los geht's! Geht zum Posten.</div><div class="row" style="margin-top:6px"><button class="btn small primary" data-code="${my.id}" data-act="fertig">🏁 Fertig (Code)</button><button class="btn small" data-cancel="${my.id}">Abmelden</button></div>`;
        else if (my && my.status === "fertig") act = `<div class="pstate done">🏆 Geschafft! +${+p.stars || 5} ⭐</div>`;
        else act = `<button class="btn small primary" data-res="${esc(p.id)}" ${free === 0 ? "disabled" : ""}>${free === 0 ? "Alle Plätze besetzt" : "Platz reservieren"}</button>`;
        return `<div class="pmis big c-post"><span class="p-ic">${esc(p.emoji || "🎯")}</span><div style="flex:1"><b>${esc(p.title)}</b>${done ? ` <span class="ok-pill">✓ schon gemacht</span>` : ""}<small>${esc(p.text || "")}</small>
          <div class="chips2">${slots ? `<span>👥 ${free} von ${slots} Plätzen frei</span>` : `<span>👥 für alle</span>`}${p.approval ? `<span>🧑‍🏫 ${esc(LP_NAME)} nötig</span>` : ""}<span>⭐ +${+p.stars || 5}</span></div>
          ${open.length ? `<small>Gerade dran: ${open.map(r => esc((r.names || []).join(", "))).join(" · ")}</small>` : ""}
          <div style="margin-top:8px">${act}</div></div></div>`;
      }).join("") : `<p class="mute">Noch keine Posten-Missionen. ${esc(LP_NAME)} richtet sie ein.</p>`}</div>` };
    if (MCAT && H[MCAT]) return `<button type="button" class="btn mback" data-catback>← Alle Missionen</button>${MCAT === "post" ? grp : ""}${H[MCAT]}`;
    const sides = 2 + (window.AL_SIDES || []).length, sdone = (probeDone() ? 1 : 0) + (jumpDone() ? 1 : 0) + (window.AL_SIDES || []).filter(m => S.prog["mission/side_" + m.id] > 0).length;
    const planets = D.all().filter(o => o.mission).length, myRes = res.filter(r => r.mine && r.status !== "fertig").length;
    const tile = (c, ic, t, sub, info) => `<button type="button" class="mtile ${c}" data-cat="${c.slice(2)}"><span class="mt-ic">${ic}</span><b>${t}</b><small>${sub}</small><span class="mt-info">${info}</span></button>`;
    return `${grp}<div class="mtiles">
      ${tile("c-main", window.AL_HOLO.icon("planeten"), "Hauptmissionen", "Planeten · ganze Klasse", m1Done() ? `✓ Mission 1 · ${planets} kommen bald` : "▶ Mission 1 wartet")}
      ${tile("c-side", window.AL_HOLO.icon("rakete"), "Nebenmissionen", "allein · ca. 5 Minuten", m1Done() ? `${sdone} von ${sides} geschafft` : "🔒 nach Mission 1")}
      ${tile("c-post", `<span class="mt-emo">🎯</span>`, "Posten", "im Schulzimmer", !built ? "🔒 wenn die Basis steht" : myRes ? "✅ Du bist angemeldet" : `${posten.length} Posten`)}
    </div>`;
  }
  /* leave = aktuelle Ansicht schliessen; after = Ansicht neu laden */
  function bindMissionList(root, leave, after) {
    const run = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg); } catch (e) { window.AL_SOUND.play("error"); toast(e.message); } after(); };
    $$("[data-cat]", root).forEach(x => x.onclick = () => { window.AL_SOUND.play("blip"); MCAT = x.dataset.cat; after(); });
    $$("[data-catback]", root).forEach(x => x.onclick = () => { window.AL_SOUND.play("blip"); MCAT = null; after(); });
    $$("[data-m1]", root).forEach(x => x.onclick = () => { leave(); tutStart(true); });
    $$("[data-probe]", root).forEach(x => x.onclick = () => { leave(); probeStart(); });
    $$("[data-jumplab]", root).forEach(x => x.onclick = () => { leave(); jumpStart(); });
    $$("[data-side]", root).forEach(x => x.onclick = () => { const m = (window.AL_SIDES || []).find(y => y.id === x.dataset.side); if (!m) return; leave(); m.start(API); });
    $$("[data-res]", root).forEach(x => x.onclick = () => run(async () => { const r = await S.be.reserve(S.token, x.dataset.res); window.AL_SOUND.play("chime"); toast(r.status === "wartet" ? `Platz reserviert! Warte auf ${LP_NAME}.` : "Platz reserviert! Los geht's! 🚀"); }));
    $$("[data-cancel]", root).forEach(x => x.onclick = async () => { if (await askYes("Platz abgeben?", "Dann kann eine andere Gruppe an diesen Posten.", "Ja, abgeben")) run(() => S.be.resCancel(S.token, x.dataset.cancel), "Platz abgegeben."); });
    $$("[data-code]", root).forEach(x => x.onclick = () => codePad(x.dataset.code, x.dataset.act, after));
  }

  /* Missionskontrolle: Bildschirm-Wand mit Missionen, Gruppe steht im Raum */
  async function missionRoom(B, startM1) {
    MCAT = null;
    const draw = b => {
      const e = ex(), g = b && b.mygroup ? (b.groups || []).find(x => x.id === b.mygroup) : null, here = new Set(((b && b.present) || []).map(p => p.id));
      const meId = S.me.student.id, others = g ? g.members.filter(m => m.id !== meId) : [];
      const ppl = `<div class="int-ppl">${others.slice(0, 2).map(m => person(m.avatar, m.first_name, here.has(m.id) ? "" : "holo")).join("")}${person(e.avatar, S.me.student.first_name + " (du)", "self")}${others.slice(2, 5).map(m => person(m.avatar, m.first_name, here.has(m.id) ? "" : "holo")).join("")}</div>`;
      const scr = intView(B, "zentrale", `<div class="scr-in">
        <div class="scr-h"><b>🎯 Missionskontrolle</b>${g ? `<span class="grp-pill">${esc(g.emoji || "👥")} Gruppe ${esc(g.name)} · ${g.members.length}</span>` : `<span class="grp-pill off">Keine Gruppe – auf der Mondbasis kannst du eine bilden</span>`}</div>
        ${missionListHtml(b)}
        ${g && others.some(m => !here.has(m.id)) ? `<p class="mute" style="font-size:14px;margin-top:10px">Durchsichtig = gerade nicht online.</p>` : ""}</div>`, ppl, "station");
      bindMissionList(scr, () => { const st = $("#station"); if (st) st.remove(); emit("stationClose"); }, async () => { try { S.base = await S.be.base(S.token); } catch (e) { } if ($(".int-zentrale", B)) draw(S.base); });
    };
    draw(S.base);
    try { const b = await S.be.base(S.token); S.base = b; if ($(".int-zentrale", B)) draw(b); } catch (e) { }
  }
  /* Ausbau als Bauplan (Blaupause): gelbe Plätze antippen, Modul anbauen */
  function build(B, sel) {
    const mine = myMods(), info = D.STATION_MODS.map(([id, n, p, ic]) => [id, n, p, ic]);
    B.innerHTML = `<div class="bp"><div class="bp-box">${window.AL_STATION.blueprint({ mods: mine, sel, info, className: S.me.class_name })}<div class="bp-card" id="bpc"></div></div></div>`;
    const card = $("#bpc", B), m = sel && D.STATION_MODS.find(x => x[0] === sel);
    if (!m) card.innerHTML = `<b class="bp-t">🔧 Station ausbauen</b><p>Tippe auf ein gelbes <b>＋</b>. Dort kannst du ein neues Modul anbauen.</p><p class="mute">Du hast <b>${balance()} ⭐</b>. Sterne brauchst du für deine Raumstation und für neue Kleider im Quartier. Die Mondbasis baut ihr mit Baumaterial aus Missionen.</p>`;
    else {
      const [id, n, p, ic, txt, use] = m, own = mine.includes(id), miss = p - balance();
      card.innerHTML = `<div class="bp-ic">${ic}</div><b class="bp-t">${esc(n)}</b><p>${esc(txt)}</p><div class="modd-use"><b>Das bringt dir das Modul:</b><p>${esc(use)}</p></div>
        ${own ? `<p class="ok-pill">✓ Schon angebaut</p>` : miss > 0 ? `<button class="btn big block" disabled>${p} ⭐ – dir fehlen noch ${miss} ⭐</button><p class="mute" style="font-size:14px">Entdecke mehr im All, dann bekommst du Sterne.</p>` : `<button class="btn big primary block" data-buy="${id}">🔧 Anbauen für ${p} ⭐</button>`}
        <button class="btn block" data-back style="margin-top:8px">Zurück</button>`;
      $("[data-back]", card).onclick = () => build(B, null);
      const bb = $("[data-buy]", card);
      if (bb) bb.onclick = () => {
        const e = ex(); if (balance() < p) return;
        e.owned.push("station:" + id); S.me.extras = e; saveEx(); window.AL_SOUND.play("coin"); setTimeout(() => window.AL_SOUND.play("chime"), 250);
        toast(`${ic} ${n} angebaut! Es hilft dir ab sofort.`); if (S.solar && S.solar.setTurbo) S.solar.setTurbo(hasMod("solar") ? .5 : 1); const sb = $("#stbal"); if (sb) sb.textContent = balance(); build(B, id);
        const g = $(`[data-slot="${id}"]`, B); if (g) g.classList.add("just");
      };
    }
    $$("[data-slot]", B).forEach(g => g.onclick = () => { window.AL_SOUND.play("blip"); build(B, g.dataset.slot); });
  }
  function logbook(B) {
    const r = rank(), t = starsTotal(), n = DISC.filter(o => found(o.id)).length;
    const pct = r.next ? (t - r.at) / (r.next[0] - r.at) * 100 : 100;
    intView(B, "log", `<div class="scr-in"><div class="scr-h"><b>📖 Logbuch</b><span class="grp-pill">🔭 ${n} / ${DISC.length} entdeckt</span></div><div class="rankbar"><div><p class="eyebrow" style="margin:0">Dein Rang</p><h2 style="margin:0">${esc(r.name)}</h2></div><div class="meter"><i style="width:${pct}%"></i></div><span class="mute">${r.next ? `noch ${r.next[0] - t} ⭐ bis ${esc(r.next[1])}` : "Höchster Rang!"}</span></div>
      <div class="logbook">${DISC.map(o => { const f = found(o.id), ic = iconOf(o); return `<button type="button" class="lb${f ? "" : " no"}" data-o="${o.id}">${f ? `<span class="stamp">✓</span>` : ""}<div class="ball" style="${ic ? "background:#0F1648;display:grid;place-items:center;font-size:30px" : ballCss(o)}">${ic}</div><b>${esc(o.name)}</b><small>${f ? esc(o.kind || "Mond") : "noch nicht entdeckt"}</small></button>`; }).join("")}</div></div>`);
    $$("[data-o]", B).forEach(b => b.onclick = () => { window.AL_SOUND.play("blip"); logPopup(b.dataset.o); });
  }
  /* Logbuch: Infos zu einem Objekt im Popup, mit Knopf zum Hinreisen */
  function logPopup(id) {
    const o = D.byId(id); if (!o) return; const f = found(id), ic = iconOf(o);
    const kind = o.kind || (o.host ? `Mond von ${esc((D.byId(o.host) || {}).name || "")}` : "");
    const ov = document.createElement("div"); ov.className = "overlay lbpop";
    ov.innerHTML = `<div class="sheet"><div class="lbp-h"><div class="ball" style="${ic ? "background:#0F1648;display:grid;place-items:center;font-size:40px" : ballCss(o)}">${ic}</div>
        <div><h2 style="margin:0">${esc(o.name)}</h2><span class="lbp-k">${kind ? esc(kind) + " · " : ""}${f ? "✓ entdeckt" : "noch nicht entdeckt"}</span></div></div>
      <p>${esc(o.text || "")}</p>
      ${(o.facts || []).length ? `<dl class="lbp-f">${o.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
      ${o.wow ? (f ? `<p class="lbp-wow">🤯 ${esc(o.wow)}</p>` : `<p class="mute">🔒 Ein verblüffender Fakt wartet auf dich, wenn du ${esc(o.name)} entdeckst.</p>`) : ""}
      <div class="row" style="margin-top:14px"><button type="button" class="btn" data-x>Schliessen</button><button type="button" class="btn primary big" data-go style="margin-left:auto">🚀 Hinreisen</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove(); ov.onclick = e => { if (e.target === ov) close(); }; $("[data-x]", ov).onclick = close;
    $("[data-go]", ov).onclick = () => { close(); const st = $("#station"); if (st) st.remove(); refreshMe(); flyOpen(id); };
  }
  function quarters(B) {
    const e = ex();
    const paint = () => {
      intView(B, "quarters", `<div class="scr-in locker"><div class="scr-h"><b>🛏️ Dein Schrank</b><span class="grp-pill" title="Sterne sind für deine Kleider und deine Raumstation">⭐ ${balance()}</span></div><p class="mute" style="margin:2px 0 6px;font-size:14px">⭐ Mit Sternen kaufst du Kleider und baust deine Raumstation aus.</p><div class="shop">${Object.entries(D.SHOP).map(([cat, c]) => `<h3>${esc(c.name)}</h3><div class="items">${c.items.map(([id, n, p, v, req]) => {
          const on = (e.outfit[cat] || c.items[0][0]) === id, own = owns(cat, id);
          if (req === "sonne" && !found("sonne")) return `<button type="button" class="item locked" data-sun="1"><span class="sw" style="background:linear-gradient(135deg,#FF9F1C,#E8590C,#7C1D06)">🔥</span>${esc(n)}<small>Sonne scannen!</small></button>`;
          if (req === "werk" && !own && !werkOpen()) return `<button type="button" class="item locked werk" data-werk="1"><span class="sw" style="background:#1C2560">🛠️</span>${esc(n)}<small>Werkstatt nötig</small></button>`;
          const sw = cat === "suit" ? `<span class="sw" style="background:${v === "galaxy" ? "linear-gradient(135deg,#2B1B6B,#6D3FD6,#1E3A8A)" : v}"></span>` : cat === "visor" ? `<span class="sw" style="background:${v === "mirror" ? "linear-gradient(135deg,#F8FAFC,#64748B)" : v}"></span>` : `<span class="sw" style="background:#1C2560">${v === "ch" ? "🇨🇭" : cat === "hat" ? ({ antenne: "📡", lampe: "🔦", ohren: "🐱", propeller: "🌀", krone: "👑" }[v] || "–") : cat === "pet" ? ({ robo: "🤖", alien: "👽", katze: "🐈", ufo: "🛸" }[v] || "–") : (v || "–")}</span>`;
          return `<button type="button" class="item${on ? " on" : ""}${own ? "" : " locked"}" data-c="${cat}" data-i="${id}">${sw}${esc(n)}<small>${on ? "angezogen" : own ? "gehört dir" : p + " ⭐"}</small></button>`;
        }).join("")}</div>`).join("")}</div></div>`, `<div class="int-me"><div class="fig">${A.svg(e.avatar, e.outfit)}</div></div>`);
      $$("[data-werk]", B).forEach(b => b.onclick = () => toast("Das gibt es erst, wenn eure Mondbasis eine Werkstatt hat. 🛠️"));
      $$("[data-sun]", B).forEach(b => b.onclick = () => toast("Flieg zur Sonne und scanne sie – dann gehört dir der Flammen-Anzug! 🔥"));
      $$("[data-c]", B).forEach(b => b.onclick = async () => {
        const cat = b.dataset.c, id = b.dataset.i;
        if (!owns(cat, id)) {
          const p = price(cat, id);
          if (balance() < p) return toast(`Dafür brauchst du ${p} ⭐. Entdecke mehr im All!`);
          if (!(await askYes("Kaufen?", `Das kostet <b>${p} ⭐</b>. Du hast ${balance()} ⭐.`, `Ja, für ${p} ⭐`))) return;
          e.owned.push(cat + ":" + id); toast("Gekauft! 🎉"); window.AL_SOUND.play("coin");
        }
        e.outfit[cat] = id; e.avatar = Object.assign({}, e.avatar, { outfit: e.outfit });
        S.me.extras = e; saveEx(); paint(); const sb = $("#stbal"); if (sb) sb.textContent = balance();
      });
    };
    paint();
  }

  /* ---------- Account komplett zurücksetzen (gedrückt halten, damit es nicht aus Versehen passiert) ---------- */
  function askReset() {
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet reset-sheet" style="text-align:center">
      <div style="font-size:54px">♻️</div><h2>Alles von vorne?</h2>
      <p>Das löscht <b>alles</b>: deine Sterne, Entdeckungen, Missionen, deine Figur und deine Gruppe.<br>Du startest wieder ganz am Anfang – mit dem Raketenstart.</p>
      <p class="mute" style="font-size:14px">Das kann man nicht rückgängig machen.</p>
      <button type="button" class="btn danger block hold" data-hold><i></i><span>Gedrückt halten zum Löschen</span></button>
      <button type="button" class="btn primary block" data-x style="margin-top:10px">Nein, alles behalten</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = ev => { if (ev.target === ov) close(); };
    $("[data-x]", ov).onclick = close;
    const hb = $("[data-hold]", ov), bar = $("i", hb); let t0 = 0, raf = 0, done = false;
    const stop = () => { cancelAnimationFrame(raf); t0 = 0; if (!done) bar.style.width = "0"; };
    const tick = now => { const k = Math.min(1, (now - t0) / 2000); bar.style.width = (k * 100) + "%"; if (k >= 1) { done = true; doReset(); } else raf = requestAnimationFrame(tick); };
    hb.addEventListener("pointerdown", e => { e.preventDefault(); if (done) return; t0 = performance.now(); raf = requestAnimationFrame(tick); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => hb.addEventListener(ev, stop));
    async function doReset() {
      $("span", hb).textContent = "Wird zurückgesetzt …";
      try {
        await S.be.reset(S.token);
        try { localStorage.removeItem("astrolab.spinhint"); } catch (e) { }
        await loadMe(); lastRank = rank().name; close(); toast("Alles zurückgesetzt. Bau dir eine neue Figur! 🚀", 4200); go("port");
      } catch (e) { done = false; stop(); $("span", hb).textContent = "Gedrückt halten zum Löschen"; toast(e.message); }
    }
  }

  /* =================================================================
     8) Bordcomputer Kosmo & Mission 1 «Erde» (Tutorial)
     ================================================================= */
  const BUS = {};
  const onEv = (ev, fn) => (BUS[ev] = BUS[ev] || []).push(fn);
  const offEv = (ev, fn) => { BUS[ev] = (BUS[ev] || []).filter(f => f !== fn); };
  const emit = (ev, a) => (BUS[ev] || []).slice().forEach(fn => fn(a));
  const m1Done = () => S.prog["mission/erde1"] > 0;
  const kosmoSvg = () => `<svg viewBox="0 0 100 100" class="kosmo-svg"><defs><radialGradient id="kb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#CBD5E1"/><stop offset="1" stop-color="#64748B"/></radialGradient></defs>
    <line x1="50" y1="16" x2="50" y2="6" stroke="#64748B" stroke-width="3"/><circle cx="50" cy="5" r="4" fill="#F43F5E"><animate attributeName="opacity" values="1;.3;1" dur="1.4s" repeatCount="indefinite"/></circle>
    <ellipse cx="14" cy="56" rx="7" ry="12" fill="#94A3B8"/><ellipse cx="86" cy="56" rx="7" ry="12" fill="#94A3B8"/>
    <circle cx="50" cy="54" r="38" fill="url(#kb)" stroke="#475569" stroke-width="2"/>
    <rect x="24" y="38" width="52" height="30" rx="14" fill="#0F172A"/>
    <g><ellipse cx="39" cy="53" rx="6" ry="7" fill="#38BDF8"><animate attributeName="ry" values="7;7;1;7;7" keyTimes="0;.45;.5;.55;1" dur="4s" repeatCount="indefinite"/></ellipse><ellipse cx="61" cy="53" rx="6" ry="7" fill="#38BDF8"><animate attributeName="ry" values="7;7;1;7;7" keyTimes="0;.45;.5;.55;1" dur="4s" repeatCount="indefinite"/></ellipse></g>
    <path d="M40 76 Q50 82 60 76" stroke="#38BDF8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  /* Kosmo spricht: zuerst die fertige Aufnahme (voice/…mp3), sonst die beste deutsche Gerätestimme */
  let VIDX = null;
  fetch("voice/index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).then(j => { VIDX = j || {}; }).catch(() => { VIDX = {}; });
  const talk = on => { KTALK = on; document.body.classList.toggle("k-talking", on); $$(".kmsg").forEach(k => k.classList.toggle("talk", on)); };
  /* ---------- Kosmos Sprech-Animation: Hologramm-Kern, der auf die Stimme reagiert ---------- */
  let KTALK = false, kAmp = 0;
  function kosmoCoreLoop(now) {
    requestAnimationFrame(kosmoCoreLoop);
    const boxes = $$(".kmsg"); if (!boxes.length) return;
    const sp = window.AL_SOUND.spectrum && window.AL_SOUND.spectrum(), N = 28, bars = new Array(N).fill(0);
    if (sp) { for (let i = 0; i < N; i++) bars[i] = sp[2 + Math.floor(i / N * 36)] / 255; }
    else if (KTALK) { for (let i = 0; i < N; i++) bars[i] = Math.max(0, .35 + .35 * Math.sin(now / 90 + i * 1.7) * Math.sin(now / 230 + i * .6) + .25 * Math.sin(now / 55 + i * 3.1)); }   // Gerätestimme: nachgeahmt
    const lvl = bars.reduce((a, b) => a + b, 0) / N; kAmp += ((KTALK || sp ? lvl : 0) - kAmp) * .25;
    boxes.forEach(k => {
      const h = $(".kmsg-h", k); if (!h) return;
      const Y = !!k.closest(".kosmo.tut"), C1 = Y ? "250,204,21" : "94,234,212", C2 = Y ? "254,249,195" : "207,255,248", C3 = Y ? "#FEF08A" : "#9FFFEF";
      let c = $(".kcore", h); if (!c) { c = document.createElement("canvas"); c.className = "kcore"; h.insertBefore(c, h.firstChild); const d = $(".kdot", h); if (d) d.remove(); }
      const dpr = Math.min(2, window.devicePixelRatio || 1), S = 64; if (c.width !== S * dpr) { c.width = c.height = S * dpr; }
      const g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, S, S);
      const cx = S / 2, cy = S / 2, a = kAmp, t = now / 1000, breath = .5 + .5 * Math.sin(t * 2);
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, 30); glow.addColorStop(0, `rgba(${C1},${.35 + a * .6})`); glow.addColorStop(1, `rgba(${C1},0)`);
      g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
      g.lineCap = "round";
      for (let i = 0; i < N; i++) { const ang = i / N * Math.PI * 2 - Math.PI / 2, v = Math.min(1, bars[i] * 1.3), r0 = 19, r1 = r0 + 2 + v * 11;
        g.strokeStyle = `rgba(${C2},${.35 + v * .65})`; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); g.stroke(); }
      g.strokeStyle = `rgba(${C1},.85)`; g.lineWidth = 1.6; g.setLineDash([5, 4]);
      g.beginPath(); g.arc(cx, cy, 16, t * (1 + a * 4), t * (1 + a * 4) + Math.PI * 1.5); g.stroke();
      g.setLineDash([2, 3]); g.beginPath(); g.arc(cx, cy, 12.5, -t * (1.6 + a * 5), -t * (1.6 + a * 5) + Math.PI * 1.2); g.stroke(); g.setLineDash([]);
      const cr = 6 + breath * 1 + a * 5; const cg = g.createRadialGradient(cx - 2, cy - 2, 0, cx, cy, cr); cg.addColorStop(0, "#FFFFFF"); cg.addColorStop(.5, C3); cg.addColorStop(1, `rgba(${C1},.2)`);
      g.fillStyle = cg; g.beginPath(); g.arc(cx, cy, cr, 0, Math.PI * 2); g.fill();
      $$(".kwave i", h).forEach((w, i) => w.style.height = (4 + Math.min(1, bars[(i * 3) % N] * 1.4) * 14) + "px");
    });
  }
  requestAnimationFrame(kosmoCoreLoop);
  function speakStop() { window.AL_SOUND.voiceStop(); try { speechSynthesis.cancel(); } catch (e) { } talk(false); }
  function bestVoice() {
    const v = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)), pick = re => v.find(x => re.test(x.name));
    return pick(/natural|neural|online/i) || pick(/premium|enhanced|erweitert/i) || pick(/Google/i) || pick(/Anna|Petra|Helena|Katja|Markus|Yannick|Conrad/i) || v.find(x => /CH/i.test(x.lang)) || v[0] || null;
  }
  /* Englische Wörter so schreiben, wie man sie ausspricht (nur für die Gerätestimme) */
  const SAYFIX = { computer: "kompjuter", scanner: "skänner", scannen: "skännen", scanne: "skänne", kuiper: "käuper", quiz: "kwis", laptop: "läptop", rover: "rower", voyager: "woijädscher" };
  const sayFix = t => Object.entries(SAYFIX).reduce((a, [w, r]) => a.replace(new RegExp(w, "gi"), m => m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r), t);
  const textOf = key => key && key.startsWith("g_") ? ((window.AL_GLOSSAR || {})[key.slice(2)] || {}).t : KT[key];
  function speak(t, auto, key) {
    if (!window.AL_SOUND.on) return;          // Ton aus: Kosmo zeigt nur den Text
    speakStop();
    const rec = key && VIDX && VIDX[key];
    if (rec && textOf(key) === rec.text) {
      window.AL_SOUND.voice("voice/" + rec.file, () => talk(true), ok => { talk(false); if (!ok) ttsSpeak(t, auto); });
      return;
    }
    ttsSpeak(t, auto);
  }
  function ttsSpeak(t, auto) {
    try {
      const u = new SpeechSynthesisUtterance(sayFix(String(t)).replace(/[«»]/g, "").replace(/[^\p{L}\p{N}\s.,!?:'’-]/gu, ""));
      u.lang = "de-DE"; u.voice = bestVoice(); u.rate = .92; u.pitch = 1;
      u.onstart = () => talk(true); u.onend = u.onerror = () => talk(false);
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { if (!auto) toast("Vorlesen geht auf diesem Gerät leider nicht."); }
  }
  /* ---------- Schwierige Wörter: antippen → Kosmo erklärt ---------- */
  const GL = window.AL_GLOSSAR || {};
  const GLMAP = {}; Object.entries(GL).forEach(([k, g]) => g.w.forEach(w => GLMAP[w.toLowerCase()] = k));
  const GLRE = new RegExp("(^|[^\\p{L}])(" + Object.keys(GLMAP).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\p{L}])", "giu");
  const TERM_ROOTS = ".panel-b, .kosmo-say, .moon-panel, .bp-card, .int-scr, .scan-data, .sheet p";
  function markTerms(root) {
    const used = new Set($$(".term", root).map(t => t.dataset.term));
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("button, a, input, textarea, select, .term, h1, h2, svg, script, style, .w-kid, .kpill") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(n => {
      const txt = n.nodeValue; GLRE.lastIndex = 0; let m, last = 0, frag = null;
      while ((m = GLRE.exec(txt))) {
        const w = m[2], at = m.index + m[1].length, k = GLMAP[w.toLowerCase()]; if (!k || used.has(k)) continue; used.add(k);
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(txt.slice(last, at)));
        const b = document.createElement("button"); b.type = "button"; b.className = "term"; b.dataset.term = k; b.textContent = w; b.title = "Antippen: Kosmo erklärt das Wort"; frag.appendChild(b);
        last = at + w.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); n.parentNode.replaceChild(frag, n); }
    });
  }
  let termRaf = 0;
  new MutationObserver(() => { if (termRaf) return; termRaf = requestAnimationFrame(() => { termRaf = 0; $$(TERM_ROOTS).forEach(markTerms); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".term"); if (!t) return; e.preventDefault(); e.stopPropagation(); showTerm(t.dataset.term, t.textContent); }, true);
  function showTerm(k, word) {
    const g = GL[k]; if (!g) return;
    let el = $("#kterm"); if (!el) { el = document.createElement("div"); el.id = "kterm"; document.body.appendChild(el); }
    const snd = window.AL_SOUND.on;
    el.className = "kterm";
    el.innerHTML = `<div class="kmsg"><div class="kmsg-h"><span class="kdot"></span><b>KOSMO ERKLÄRT</b>${snd ? `<span class="kwave">${"<i></i>".repeat(9)}</span>` : ""}<button type="button" class="kmin" data-x title="Schliessen">✕</button></div>
      <p class="kterm-w">${esc(word.charAt(0).toUpperCase() + word.slice(1))}</p><p class="kosmo-say kterm-t"><span class="term" data-term="${k}" hidden></span>${esc(g.t)}</p>
      <div class="kosmo-btns">${snd ? `<button type="button" class="kbtn ghost" data-again>🔁 Nochmal hören</button>` : ""}<button type="button" class="kbtn" data-x>Verstanden ✓</button></div></div>`;
    window.AL_SOUND.play("blip");
    const close = () => { speakStop(); el.remove(); };
    $$("[data-x]", el).forEach(b => b.onclick = close);
    const ag = $("[data-again]", el); if (ag) ag.onclick = () => speak(g.t, false, "g_" + k);
    speak(g.t, false, "g_" + k);
  }
  const elRect = sel => () => {
    const e = $(sel); if (!e) return null;
    let r = e.getBoundingClientRect(); if (!r.width) return null;
    const sc = e.closest(".panel-b, .goto-list, .st-body, .moon-panel");   // Knopf sichtbar machen, falls er im Fenster unten versteckt ist
    if (sc) { const b = sc.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) { e.scrollIntoView({ block: "center" }); r = e.getBoundingClientRect(); } }
    return { x: r.left - 6, y: r.top - 6, w: r.width + 12, h: r.height + 12 };
  };
  const objRect = id => () => { const p = S.solar && S.solar.screen(id); if (!p) return null; const r = Math.max(p.r, 8) + 14; return { x: p.x - r, y: p.y - r, w: 2 * r, h: 2 * r, round: true }; };
  const KT = window.AL_KOSMO || {};
  const T1 = [
    { v: "hallo", say: () => `Hallo ${S.me.student.first_name}! ` + KT.hallo.replace(/^Hallo!\s*/, ""), btn: "Los geht's! 🚀" },
    { v: "erde", target: objRect("erde"), wait: "panel", ok: id => id === "erde", prep: () => { closePanel(); S.solar && S.solar.goLevel(1); } },
    { v: "scan_erde", target: elRect("#discBtn"), wait: "disc", ok: id => id === "erde", skipIf: () => found("erde") },
    { v: "lesen", say: () => KT.lesen.replace("dem Kreuz", "dem ✕"), target: elRect("#panelHost .x"), wait: "close", skipIf: () => !$("#panelHost .panel") },
    { v: "planeten", target: elRect('[data-l="2"]'), wait: "level", ok: i => i >= 2 },
    { v: "ziele", target: elRect("#goto"), wait: "goto" },
    { v: "mond", target: elRect('[data-g="mond"]'), wait: "panel", ok: id => id === "mond" },
    { v: "scan_mond", target: elRect("#discBtn"), wait: "disc", ok: id => id === "mond", skipIf: () => found("mond") },
    { quiz: [["Wie viele Monde hat die Erde?", ["1", "2", "10"], 0], ["Was ist die Sonne?", ["Ein Stern ⭐", "Ein Planet 🪐", "Ein Mond 🌙"], 0], ["Wie lange dauert ein Erdjahr in Astrolab?", ["1 Minute", "1 Stunde", "1 Tag"], 1]], prep: () => closePanel() },
    { v: "station", target: elRect("#st"), wait: "station" },
    { v: "station2", target: elRect("#station .x"), wait: "stationClose" },
    { finish: true }
  ];
  const TUT = { i: 0, h: null, ev: null, raf: 0, active: false };
  function tutStart(fromStart) { if (!S.me || !$("#sky")) return; TUT.active = true; TUT.i = fromStart ? 0 : Math.min(ex().tut || 0, T1.length - 1); tutStep(); }
  function tutClear() { if (TUT.h) offEv(TUT.ev, TUT.h); TUT.h = null; cancelAnimationFrame(TUT.raf); const r = $("#kring"); if (r) r.remove(); }
  /* Gelber Knopf «Tutorial spielen» – erscheint, wenn man im All angekommen ist */
  function tutButton() { if (!$("#sky") || TUT.active) return; bubble("", { min: true, start: true }); }
  function tutStop() { tutClear(); TUT.active = false; const k = $("#kosmo"); if (k) k.remove(); speakStop(); }
  function tutNext() { tutClear(); TUT.i++; const e = ex(); e.tut = TUT.i; S.me.extras = e; saveEx(); setTimeout(tutStep, 380); }
  /* Helm-Display (HUD): Rahmen + Meldung von Kosmo */
  function hudFrame(on) {
    let f = $("#khud");
    if (!on) { if (f) { f.classList.remove("on"); setTimeout(() => f && f.remove(), 400); } return; }
    if (!f) { f = document.createElement("div"); f.id = "khud"; f.className = "khud"; f.innerHTML = `<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><div class="khud-top">◉ HELM-DISPLAY · KOSMO BEREIT</div>`; document.body.appendChild(f); requestAnimationFrame(() => f.classList.add("on")); }
  }
  let typeT = 0;
  function typeInto(el, text, done) {
    clearInterval(typeT); el.textContent = ""; let i = 0;
    typeT = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typeT); done && done(); } }, 24);
  }
  function bubble(html, opts) {
    let k = $("#kosmo"); if (!k) { k = document.createElement("div"); k.id = "kosmo"; document.body.appendChild(k); }
    opts = opts || {};
    k.className = "kosmo tut" + (opts.min ? " min" : "");
    if (opts.min) { k.innerHTML = `<button class="kpill${opts.start ? " big" : ""}" type="button"><span class="kdot"></span>${opts.start ? (ex().tut > 0 ? "▶ Tutorial fortsetzen" : "▶ Tutorial spielen") : "KOSMO · Tutorial fortsetzen"}</button>`; $(".kpill", k).onclick = () => { window.AL_SOUND.play("blip"); TUT.active ? tutStep() : tutStart(false); }; return k; }
    k.innerHTML = `<div class="kmsg"><div class="kmsg-h"><span class="kdot"></span><b>KOSMO</b><span class="kwave">${"<i></i>".repeat(9)}</span><span class="kstep">TUTORIAL · ${Math.min(TUT.i + 1, T1.length)}/${T1.length}</span><button type="button" class="kmin" title="Ausblenden">—</button></div>${html}</div>`;
    $(".kmin", k).onclick = () => { tutClear(); speakStop(); bubble("", { min: true }); };
    $$("[data-say]", k).forEach(b => b.onclick = () => speak(b.dataset.say, false, b.dataset.v));
    return k;
  }
  function tutStep() {
    tutClear();
    const st = T1[TUT.i]; if (!st) return tutStop();
    if (st.skipIf && st.skipIf()) return tutNext();
    if (st.prep) st.prep();
    if (st.finish) return tutFinish();
    if (st.quiz) return tutQuiz(st.quiz, 0);
    const txt = typeof st.say === "function" ? st.say() : st.say || KT[st.v];
    const k = bubble(`<p class="kosmo-say" id="ksay"></p><div class="kosmo-btns">${window.AL_SOUND.on ? `<button type="button" class="kbtn ghost" data-say="${esc(txt)}" data-v="${st.v || ""}">🔁 Nochmal hören</button>` : ""}${st.btn ? `<button type="button" class="kbtn" data-next>${esc(st.btn)}</button>` : ""}</div>`);
    typeInto($("#ksay", k), txt); window.AL_SOUND.play("radio"); speak(txt, true, st.v);
    const nb = $("[data-next]", k); if (nb) nb.onclick = () => { window.AL_SOUND.play("blip"); tutNext(); };
    if (st.wait) { TUT.ev = st.wait; TUT.h = a => { if (!st.ok || st.ok(a)) tutNext(); }; onEv(st.wait, TUT.h); }
    if (st.target) {
      const ring = document.createElement("div"); ring.id = "kring"; ring.className = "kret"; ring.innerHTML = `<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><span class="kret-o"></span><b class="kret-l">ZIEL</b>`; document.body.appendChild(ring);
      const loop = () => { const r = st.target(); if (r) { ring.style.display = "block"; ring.style.left = r.x + "px"; ring.style.top = r.y + "px"; ring.style.width = r.w + "px"; ring.style.height = r.h + "px"; ring.classList.toggle("round", !!r.round); ring.classList.toggle("low", r.y < 60); } else ring.style.display = "none"; TUT.raf = requestAnimationFrame(loop); };
      loop();
    }
  }
  function tutQuiz(Q, n) {
    const [q, opts, ok] = Q[n];
    const k = bubble(`<p class="kosmo-say"><span class="kq">QUIZ ${n + 1}/${Q.length}</span> ${esc(q)}</p><div class="kosmo-quiz">${opts.map((o, i) => `<button type="button" class="kbtn opt" data-a="${i}"><span>${"ABC"[i]}</span>${esc(o)}</button>`).join("")}</div><div class="kosmo-btns">${window.AL_SOUND.on ? `<button type="button" class="kbtn ghost" data-say="${esc(q + " " + opts.join(", oder "))}" data-v="quiz${n + 1}">🔁 Nochmal hören</button>` : ""}<span class="kosmo-fb" id="kfb"></span></div>`);
    speak(q + " " + opts.join(", oder "), true, "quiz" + (n + 1));
    $$("[data-a]", k).forEach(b => b.onclick = () => {
      if (+b.dataset.a === ok) { window.AL_SOUND.play("chime"); b.classList.add("right"); $("#kfb").textContent = "Richtig! 🎉"; speak("Richtig!", true, "richtig"); setTimeout(() => n + 1 < Q.length ? tutQuiz(Q, n + 1) : tutNext(), 900); }
      else { window.AL_SOUND.play("error"); b.classList.add("wrong"); $("#kfb").textContent = "Fast! Versuch es nochmal."; speak("Fast! Versuch es nochmal.", true, "fast"); }
    });
  }
  async function tutFinish() {
    try { const st = await S.be.award(S.token, "mission", "erde1", 10, { name: "Mission 1: Erde" }); S.prog["mission/erde1"] = st; } catch (e) { return toast(e.message); }
    refreshMe(); window.AL_SOUND.play("fanfare"); checkRank(); checkClass();
    let b = null; try { b = await S.be.base(S.token); } catch (e) { b = null; }
    const fin = `Mission 1 geschafft! Du bekommst 10 Sterne. ${b ? `Schon ${b.m1} von ${b.kids} Kindern deiner Klasse sind fertig.` : ""} Wenn alle es geschafft haben, baut ihr zusammen eine Basis auf dem Mond!`;
    const k = bubble(`<p class="kosmo-say"><b class="kok">✓ MISSION 1 ABGESCHLOSSEN · +10 ⭐</b><br>${b ? `Schon <b>${b.m1} von ${b.kids}</b> Kindern deiner Klasse sind fertig.` : ""} Wenn alle es geschafft haben, baut ihr zusammen eine Basis auf dem Mond!</p>
      <div class="kosmo-btns"><button type="button" class="kbtn ghost" data-x>Fertig</button><button type="button" class="kbtn" data-moon>🌙 Zur Mondbasis</button></div>`);
    speak(fin, true, "fertig");
    $("[data-x]", k).onclick = tutStop; $("[data-moon]", k).onclick = () => { tutStop(); openMoon(); };
  }

  /* =================================================================
     9) Mondbasis der Klasse
     ================================================================= */
  let MB = null;
  const today = () => { const d = new Date(); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); };
  const baseBuilt = b => !!b && (b.force || (b.kids > 0 && b.m1 >= b.kids));
  const moonUnlocked = m => new Set(D.MOON.filter(x => x[3] > 0 && matsOk(m, x[3])).map(x => x[0]));
  const werkOpen = () => !!(S.base && baseBuilt(S.base) && moonUnlocked(S.mission).has("werk"));
  async function openMoon(sel) {
    closePanel(); closeGoto(); if (MB) closeMoon();
    const el = document.createElement("div"); el.className = "station moon"; el.id = "moonview";
    el.innerHTML = `<div class="st-head"><span style="font-size:30px">🌙</span><h2>Mondbasis</h2><span class="pill" id="mstones" style="margin-left:12px"></span><button class="pill sndbtn ico" type="button" id="snd3" style="margin-left:auto"></button><button class="btn x" type="button" style="margin-left:8px">🌌 Zurück ins All</button></div>
      <div class="moon-wrap"><div class="moon-map" id="mmap"><p class="mute" style="padding:20px">Funkverbindung zum Mond …</p></div><aside class="moon-panel" id="mpanel"></aside></div>`;
    document.body.appendChild(el);
    sndBtn($("#snd3", el));
    $(".x", el).onclick = closeMoon;
    MB = { el, sel: sel || "treff", key: "", pkey: "", busy: false };
    window.AL_SOUND.play("radio");
    S.be.ping(S.token, "basis").catch(() => { });
    MB.ping = setInterval(() => S.be.ping(S.token, "basis").catch(() => { }), 15000);
    MB.timer = setInterval(() => refreshMoon(), 6000);
    await refreshMoon(true);
  }
  /* Landeanflug: Kamera zoomt auf die Basis, dann Überblendung; der Vorhang bleibt, bis die 3D-Basis bereit ist */
  function landOnMoon() {
    if ($("#landing")) return;
    const L = document.createElement("div"); L.id = "landing"; L.className = "landing";
    L.innerHTML = `<div class="ld-in"><div class="ld-ring"></div><b>Landeanflug auf die Mondbasis …</b><small>Schubdüsen bremsen · Landebeine ausgefahren</small></div>`;
    document.body.appendChild(L); window.AL_SOUND.play("radio");
    setTimeout(() => L.classList.add("on"), 1050);
    setTimeout(async () => {
      await openMoon();
      const t0 = Date.now();
      const wait = () => { const ready = !MB || MB.m3 || MB.no3d || !MB.m3p; if (ready || Date.now() - t0 > 6000) { L.classList.add("off"); setTimeout(() => L.remove(), 700); } else setTimeout(wait, 120); };
      wait();
    }, 1700);
  }
  /* Missionszentrum im Treffpunkt: Kuppel von innen, Terminal mit allen Missionen, anwesende Kinder stehen im Raum */
  function openCenter() {
    if (!MB) return; const old = $("#mcenter"); if (old) old.remove(); MCAT = null;
    const el = document.createElement("div"); el.className = "station center"; el.id = "mcenter";
    el.innerHTML = `<div class="st-head"><span style="font-size:30px">🏠</span><h2>Missionszentrum</h2><span class="pill" style="margin-left:12px">Treffpunkt · Mondbasis</span><button class="btn x" type="button" style="margin-left:auto">🌙 Zurück zur Mondbasis</button></div><div class="st-body" id="mcb"></div>`;
    document.body.appendChild(el); window.AL_SOUND.play("radio");
    const B = $("#mcb", el); let key = "", tm = 0, lastCat = null;
    const close = () => { clearInterval(tm); el.remove(); };
    $(".x", el).onclick = () => { close(); if (MB) { MB.pkey = ""; renderMoonPanel(); } };
    const draw = b => {
      const meId = S.me.student.id, others = (b.present || []).filter(p => p.id !== meId), g = b.mygroup ? (b.groups || []).find(x => x.id === b.mygroup) : null;
      const k = JSON.stringify([others.map(p => p.id + JSON.stringify(p.avatar || {})), b.res, b.groups, b.mygroup, b.posten]); if (k === key) return; key = k;
      const sc = $(".int-scr", B), top = sc ? sc.scrollTop : 0, L = others.slice(0, 6), half = Math.ceil(L.length / 2);
      const ppl = `<div class="int-ppl">${L.slice(0, half).map(p => person(p.avatar, p.first_name)).join("")}${person(ex().avatar, S.me.student.first_name + " (du)", "self")}${L.slice(half).map(p => person(p.avatar, p.first_name)).join("")}</div>${others.length > 6 ? `<div class="int-more">+ ${others.length - 6} weitere Kinder</div>` : ""}`;
      const scr = intView(B, "zentrale", `<div class="scr-in"><div class="scr-h"><b>🖥️ Missionsterminal</b>${g ? `<span class="grp-pill">${esc(g.emoji || "👥")} Gruppe ${esc(g.name)} · ${g.members.length}</span>` : `<button type="button" class="grp-pill off" data-groups>👥 Gruppe bilden</button>`}<span class="grp-pill">🧑‍🚀 ${others.length + 1} hier</span></div>
        ${missionListHtml(b)}</div>`, ppl, "mond");
      scr.scrollTop = MCAT === lastCat ? top : 0; lastCat = MCAT;
      const gb = $("[data-groups]", scr); if (gb) gb.onclick = () => { close(); if (MB) { MB.sel = "treff"; MB.pkey = ""; renderMoonPanel(); } };
      bindMissionList(scr, () => { close(); closeMoon(); }, async () => { try { S.base = await S.be.base(S.token); key = ""; if ($("#mcenter")) draw(S.base); } catch (e) { } });
    };
    draw(S.base || {});
    const upd = async () => { try { const b = await S.be.base(S.token); S.base = b; if ($("#mcenter")) draw(b); else clearInterval(tm); } catch (e) { } };
    upd(); tm = setInterval(upd, 6000);
  }
  /* Lehrperson: einem Kind Sterne und Baumaterial schenken (z.B. für Tests oder als Belohnung) */
  function giftDlg(k, c, K) {
    const goal = +((c.settings || {}).goal) || 300, have = window.AL_MATS(K.flatMap(x => x.progress)), m = { goal, mats: have };
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet" style="max-width:520px"><h2>🎁 Geschenk für ${esc(k.first_name)}</h2>
      <label class="f">⭐ Sterne <small class="mute">(für Raumstation und Kleider)</small><input class="input" id="gS" type="number" min="0" max="10000" value="1000"></label>
      <div class="row" style="gap:6px;margin:-4px 0 12px">${[100, 1000, 10000].map(v => `<button type="button" class="btn small" data-sv="${v}">${v}</button>`).join("")}</div>
      <p style="margin:6px 0"><b>🧱 Baumaterial für die Mondbasis</b> <small class="mute">(zählt für die ganze Klasse)</small></p>
      ${D.MATS.map(([key, n, ic]) => `<label class="f">${ic} ${n} <small class="mute">Klasse hat ${have[key] || 0} von ${matFull(m, key)}</small><input class="input" data-m="${key}" type="number" min="0" max="100000" value="0"></label>`).join("")}
      <button type="button" class="btn block" data-all>🏗️ Genau so viel, dass die ganze Mondbasis gebaut werden kann</button>
      <div class="row" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn" data-x>Abbrechen</button><button type="button" class="btn primary" data-go>🎁 Geben</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove(); ov.onclick = e => { if (e.target === ov) close(); }; $("[data-x]", ov).onclick = close;
    $$("[data-sv]", ov).forEach(b => b.onclick = () => { $("#gS", ov).value = b.dataset.sv; });
    $("[data-all]", ov).onclick = () => $$("[data-m]", ov).forEach(i => { i.value = Math.max(0, matFull(m, i.dataset.m) - (have[i.dataset.m] || 0)); });
    $("[data-go]", ov).onclick = async () => {
      const stars = Math.max(0, Math.min(10000, +$("#gS", ov).value || 0)), mats = {}; $$("[data-m]", ov).forEach(i => mats[i.dataset.m] = Math.max(0, Math.min(100000, +i.value || 0)));
      try { await S.be.lpGift(k.id, stars, mats); close(); toast(`🎁 ${k.first_name} hat ${stars} ⭐ bekommen${Object.values(mats).some(v => v) ? " – und die Klasse Baumaterial" : ""}.`); lpClass(); } catch (e) { toast(e.message); }
    };
  }
  function closeMoon() { const c = $("#mcenter"); if (c) c.remove(); if (!MB) return; clearInterval(MB.timer); clearInterval(MB.ping); if (MB.m3) { try { MB.m3.dispose(); } catch (e) { } } MB.el.remove(); MB = null; refreshMe(); }
  async function refreshMoon(force) {
    if (!MB) return;
    let b, m;
    try { [b, m] = await Promise.all([S.be.base(S.token), loadMission()]); } catch (e) { if (force) $("#mpanel").innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    if (!MB) return;
    S.base = b;
    const built = baseBuilt(b), U = moonUnlocked(m);
    $("#mstones").innerHTML = m ? matPills(m) : "";
    const key = JSON.stringify([built, [...U], b.present.map(p => p.id + JSON.stringify(p.avatar || {}))]);
    if (force || key !== MB.key) {
      MB.key = key;
      const o3 = { built, unlocked: U, present: b.present, className: S.me.class_name };
      const pick = id => { if (!MB) return; window.AL_SOUND.play("blip"); if (MB.sel !== id) MB.rq = null; MB.sel = id; MB.pkey = ""; renderMoonPanel(); if (id === "treff" && baseBuilt(S.base)) openCenter(); };
      const svgDraw = () => { $("#mmap").innerHTML = window.AL_MOON.scene(o3); $$("#mmap [data-mod]").forEach(g => g.onclick = () => pick(g.dataset.mod)); };
      if (MB.m3) MB.m3.update(o3);
      else if (MB.m3p) MB.m3next = o3;
      else if (!MB.no3d && window.AL_MOON3D && window.AL_MOON3D.webglOk()) {
        const host = $("#mmap"); host.innerHTML = `<div class="moon3-view"><div class="st3-load">Mondbasis wird geladen …</div></div>`; const V3 = host.firstChild, mine = MB;
        MB.m3p = window.AL_MOON3D.mount(V3, o3, pick).then(c => { if (MB !== mine || !V3.isConnected) { c.dispose(); return; } MB.m3 = c; MB.m3p = null; if (MB.m3next) { c.update(MB.m3next); MB.m3next = null; } })
          .catch(() => { if (MB !== mine) return; MB.m3p = null; MB.no3d = true; svgDraw(); });
      } else svgDraw();
    }
    if (!MB.busy) renderMoonPanel();
  }
  function stoneBar(m, need) { const pct = m ? Math.min(100, m.count / need * 100) : 0; return `<div class="cm-bar" style="margin:10px 0"><i style="width:${pct}%"></i></div>`; }
  function renderMoonPanel() {
    if (!MB || !S.base) return;
    const b = S.base, m = S.mission, built = baseBuilt(b), U = moonUnlocked(m), sel = MB.sel, P = $("#mpanel");
    const mod = D.MOON.find(x => x[0] === (sel === "terminal" ? "treff" : sel)) || D.MOON[0];
    let h = "";
    if (!built) {
      const pct = b.kids ? b.m1 / b.kids * 100 : 0;
      h = `<h2>🚧 Hier entsteht eure Mondbasis</h2><p>Sobald <b>alle Kinder</b> deiner Klasse <b>Mission 1</b> geschafft haben, wird hier euer <b>Treffpunkt</b> gebaut.</p>
        <div class="big-count">✅ ${b.m1} von ${b.kids} Kindern</div><div class="cm-bar" style="margin:10px 0 16px"><i style="width:${pct}%"></i></div>
        ${m1Done() ? `<p class="mute">Du hast Mission 1 schon geschafft. Hilf den anderen, damit ihr bald bauen könnt! 🤝</p>` : `<button class="btn primary block tutb" data-m1>▶ Tutorial spielen (Mission 1)</button>`}`;
    } else if (sel !== "treff" && sel !== "terminal" && !U.has(sel)) {
      h = `<h2>🔒 ${esc(mod[1])}</h2><p>${esc(mod[4])}</p><p style="margin:10px 0 4px"><b>So viel Baumaterial braucht eure Klasse dafür:</b></p>${matBars(m, mod[3])}
        <p class="mute">🔴 Posten bringen Mondgestein, 🟣 Hauptmissionen Sternenkristalle und 🔵 Nebenmissionen Metallteile. Zusammen schafft ihr das!</p>`;
    } else if (sel === "treff") {
      const mine = b.groups.find(g => g.id === b.mygroup);
      h = `<h2>🏠 Treffpunkt</h2><p class="mute">Hier trefft ihr euch und bildet Gruppen.</p>
        <h3>Gerade hier (${b.present.length})</h3><div class="here">${b.present.length ? b.present.map(k => `<span class="here-kid"><span class="face">${A.head(k.avatar || { model: "m", skin: 1 }, (k.avatar || {}).outfit || {})}</span>${esc(k.first_name)}</span>`).join("") : `<span class="mute">Noch niemand da.</span>`}</div>
        <h3>Gruppen</h3>
        ${mine ? `<div class="grp mine"><span class="g-ic">${esc(mine.emoji)}</span><div><b>${esc(mine.name)}</b><small>${mine.members.map(x => esc(x.first_name)).join(", ")}</small></div><button class="btn small danger" data-leave>Verlassen</button></div>` : `<p class="mute">Du bist noch in keiner Gruppe.</p>`}
        ${b.groups.filter(g => g.id !== b.mygroup).map(g => `<div class="grp"><span class="g-ic">${esc(g.emoji)}</span><div><b>${esc(g.name)}</b><small>${g.members.map(x => esc(x.first_name)).join(", ")} · ${g.members.length}/${b.gmax}</small></div><button class="btn small" data-join="${g.id}" ${g.members.length >= b.gmax ? "disabled" : ""}>${g.members.length >= b.gmax ? "voll" : "Beitreten"}</button></div>`).join("")}
        <button class="btn block" data-newg style="margin-top:8px">➕ Neue Gruppe gründen</button>
        <button class="btn primary block big" data-term style="margin-top:16px">🖥️ Ins Missionszentrum</button>`;
    } else if (sel === "terminal") {
      h = `<button class="link" data-back style="padding:0">← Treffpunkt</button><h2>🖥️ Missionsterminal</h2>${missionListHtml(b)}`;
    } else if (sel === "garten") {
      const C = cyc(2), done = ("basis/giessen-c" + C.k) in S.prog;
      h = `<h2>🌱 Gewächshaus</h2><p>${esc(mod[4])}</p><div class="plants">🌱🥬🍅🌻🥕</div>
        ${done ? `<div class="pstate done">💧 Gegossen! Nach ${stepTxt(C.left)} haben die Pflanzen wieder Durst.</div>` : `<button class="btn primary block big" data-water>💧 Pflanzen giessen (+1 ⭐)</button>`}`;
    } else if (sel === "obs") {
      const pool = DISC.filter(o => (o.facts || []).length >= 2), C = cyc(2), seed = (C.k * 7919 + 17) % 9973, o = pool[seed % pool.length];
      const others = pool.filter(x => x.id !== o.id); const a1 = others[(seed * 7) % others.length], a2 = others.filter(x => x.id !== a1.id)[(seed * 13) % (others.length - 1)];
      const opts = [o, a1, a2].sort((x, y) => (hashS(x.id + seed) - hashS(y.id + seed)));
      const done = ("basis/raetsel-c" + C.k) in S.prog;
      h = `<h2>🔭 Observatorium</h2><p class="mute">Himmels-Rätsel Nr. ${C.k + 1}:</p>
        <div class="riddle"><p>💡 Ich bin ${esc(o.host ? "ein Mond" : (o.kind ? "ein" + (/^(Galaxie|Wolke|Sonde|Raumsonde|Galaxiengruppe|Zwerggalaxie)$/.test(o.kind) ? "e" : "") + " " + o.kind : "ein Himmelskörper"))}.</p><p>💡 ${esc(o.facts[0][0])}: ${esc(o.facts[0][1])}</p><p>💡 ${esc(o.facts[1][0])}: ${esc(o.facts[1][1])}</p><p><b>Wer bin ich?</b></p></div>
        ${done ? `<div class="pstate done">✅ Gelöst: ${esc(o.name)}! Nach ${stepTxt(C.left)} wartet das nächste Rätsel.</div>` : `<div class="kosmo-quiz">${opts.map(x => `<button class="btn" data-guess="${x.id}" data-right="${x.id === o.id ? 1 : 0}">${esc(x.name)}</button>`).join("")}</div><p class="kosmo-fb" id="rfb"></p>`}`;
    } else if (sel === "werk") {
      h = `<h2>🛠️ Werkstatt</h2><p>${esc(mod[4])}</p><div class="riddle"><p>✨ Mond-Silber-Anzug</p><p>✨ Mondgold-Visier</p><p>✨ Mondbasis-Abzeichen 🌕</p></div><button class="btn primary block" data-q>👕 Zum Quartier</button>`;
    } else if (sel === "tank") {
      const C = cyc(3), done = ("basis/tanken-c" + C.k) in S.prog, fill = Math.round(matFrac(m) * 100);
      h = `<h2>⛽ Treibstofflager</h2><p>${esc(mod[4])}</p>
        <div class="tanks"><div class="tk o2"><i style="height:${fill}%"></i><b>Sauerstoff</b></div><div class="tk h2"><i style="height:${fill}%"></i><b>Wasserstoff</b></div></div>
        <p class="mute">Die Tanks sind zu <b>${fill} %</b> voll. Bei 100 % reicht der Treibstoff für die Startrampe!</p>
        ${done ? `<div class="pstate done">✅ Alles kontrolliert! Nach ${stepTxt(C.left)} ist die nächste Kontrolle fällig.</div>` : `<button class="btn primary block big" data-tank>🔧 Tanks kontrollieren (+1 ⭐)</button>`}`;
    } else if (sel === "rampe") {
      const C = cyc(4), key = "basis/start-c" + C.k, done = key in S.prog, R = MB.rq;
      if (done && !R) h = `<h2>🚀 Startrampe</h2><p>${esc(mod[4])}</p><div class="pstate done">✅ Gestartet (${S.prog[key]} ⭐)! Nach ${stepTxt(C.left)} gibt es ein neues Countdown-Quiz.</div><button class="btn go block" data-launch style="margin-top:10px">🚀 Nochmal starten (ohne Sterne)</button>`;
      else if (!R) h = `<h2>🚀 Startrampe</h2><p>${esc(mod[4])}</p><p class="mute">Die Rakete startet nur, wenn die Crew bereit ist. Beantworte 3 Fragen zu Himmelskörpern, die du schon entdeckt hast.</p><button class="btn primary block big" data-rq>⏱️ Countdown-Quiz starten</button>`;
      else if (R.i < R.qs.length) { const Q = R.qs[R.i];
        h = `<h2>🚀 Countdown ${3 - R.i} …</h2><div class="rq-dots">${R.qs.map((x, i) => `<i class="${i < R.i ? (R.ok[i] ? "y" : "n") : i === R.i ? "c" : ""}"></i>`).join("")}</div>
          <div class="riddle"><p><b>${esc(Q.o.name)}</b></p><p>${esc(Q.k)} …</p></div><div class="kosmo-quiz">${Q.opts.map((v, i) => `<button class="btn" data-ra="${i}">${esc(v)}</button>`).join("")}</div><p class="kosmo-fb" id="rqfb"></p>`; }
      else h = `<h2>🚀 Start!</h2><div class="pstate done">${R.n} von 3 richtig – ${R.n ? `+${R.n} ⭐` : "keine Sterne, aber beim nächsten Mal klappt es bestimmt!"}</div><button class="btn block" data-rqx style="margin-top:10px">Fertig</button>`;
    }
    if (h === MB.pkey) return; MB.pkey = h; P.innerHTML = h;
    const mw = P.closest(".moon-wrap"); if (mw) mw.classList.toggle("term", sel === "terminal" && built);
    const q = s => $(s, P), qa = s => $$(s, P);
    const run = async (fn, okMsg) => { MB.busy = true; try { await fn(); if (okMsg) toast(okMsg); } catch (e) { window.AL_SOUND.play("error"); toast(e.message); } MB.busy = false; MB.pkey = ""; refreshMoon(); };
    bindMissionList(P, closeMoon, () => { MB.pkey = ""; refreshMoon(); });
    if (q("[data-term]")) q("[data-term]").onclick = () => { window.AL_SOUND.play("blip"); openCenter(); };
    if (q("[data-back]")) q("[data-back]").onclick = () => { MB.sel = "treff"; MB.pkey = ""; renderMoonPanel(); };
    if (q("[data-leave]")) q("[data-leave]").onclick = () => run(() => S.be.groupLeave(S.token), "Du hast die Gruppe verlassen.");
    qa("[data-join]").forEach(x => x.onclick = () => run(() => S.be.groupJoin(S.token, x.dataset.join), "Willkommen in der Gruppe! 🤝"));
    if (q("[data-newg]")) q("[data-newg]").onclick = () => pickTeam(b);
    if (q("[data-tank]")) q("[data-tank]").onclick = () => run(async () => { const st = await S.be.award(S.token, "basis", "tanken-c" + cyc(3).k, 1, {}); S.prog["basis/tanken-c" + cyc(3).k] = st; window.AL_SOUND.play("chime"); refreshMe(); }, "🔧 Alles dicht! Die Tanks sind in Ordnung. +1 ⭐");
    if (q("[data-water]")) q("[data-water]").onclick = () => run(async () => { const st = await S.be.award(S.token, "basis", "giessen-c" + cyc(2).k, 1, {}); S.prog["basis/giessen-c" + cyc(2).k] = st; window.AL_SOUND.play("chime"); refreshMe(); }, "💧 Die Pflanzen freuen sich! +1 ⭐");
    qa("[data-guess]").forEach(x => x.onclick = () => {
      if (x.dataset.right === "1") run(async () => { const st = await S.be.award(S.token, "basis", "raetsel-c" + cyc(2).k, 2, {}); S.prog["basis/raetsel-c" + cyc(2).k] = st; window.AL_SOUND.play("fanfare"); refreshMe(); }, "Richtig! +2 ⭐");
      else { window.AL_SOUND.play("error"); x.classList.add("wrong"); $("#rfb").textContent = "Leider nicht. Versuch es nochmal!"; }
    });
    if (q("[data-q]")) q("[data-q]").onclick = () => { closeMoon(); openStation("quarters"); };
    if (q("[data-rq]")) q("[data-rq]").onclick = () => { window.AL_SOUND.play("blip"); MB.rq = { qs: rampQs(), i: 0, ok: [], n: 0 }; MB.pkey = ""; renderMoonPanel(); };
    if (q("[data-rqx]")) q("[data-rqx]").onclick = () => { MB.rq = null; MB.pkey = ""; renderMoonPanel(); };
    qa("[data-ra]").forEach(x => x.onclick = () => {
      const R = MB.rq, Q = R.qs[R.i], ok = +x.dataset.ra === Q.ok; qa("[data-ra]").forEach(b => b.disabled = true);
      x.classList.add(ok ? "right" : "wrong"); if (!ok) qa("[data-ra]")[Q.ok].classList.add("right");
      $("#rqfb").textContent = ok ? "Richtig! 🎉" : `Leider nicht. Richtig ist: ${Q.opts[Q.ok]}`; window.AL_SOUND.play(ok ? "chime" : "error");
      R.ok.push(ok); if (ok) R.n++;
      setTimeout(async () => {
        R.i++;
        if (R.i >= R.qs.length) { try { const st = await S.be.award(S.token, "basis", "start-c" + cyc(4).k, R.n, {}); S.prog["basis/start-c" + cyc(4).k] = st; } catch (e) { toast(e.message); } refreshMe(); window.AL_SOUND.play("launch"); if (MB.m3) MB.m3.launch(); else { const r = $("#mmap .mrocket"); if (r) { r.classList.remove("fly"); void r.getBoundingClientRect(); r.classList.add("fly"); } } }
        MB.pkey = ""; renderMoonPanel();
      }, ok ? 900 : 1900);
    });
    if (q("[data-launch]")) q("[data-launch]").onclick = () => { if (MB && MB.m3) { window.AL_SOUND.play("launch"); MB.m3.launch(); return; } const r = $("#mmap .mrocket"); if (!r) return; window.AL_SOUND.play("launch"); r.classList.remove("fly"); void r.getBoundingClientRect(); r.classList.add("fly"); };
  }
  /* Countdown-Quiz der Startrampe: 3 Fragen zu schon entdeckten Objekten (Wiederholung) */
  function rampQs() {
    const all = DISC.filter(o => (o.facts || []).length), mine = all.filter(o => found(o.id)), pool = mine.length >= 3 ? mine : all, seed = cyc(4).k * 131 + 7, out = [], used = new Set();
    for (let k = 0; out.length < 3 && k < 60; k++) {
      const o = pool[Math.abs(hashS(seed + "o" + k)) % pool.length]; if (used.has(o.id)) continue;
      const [key, val] = o.facts[Math.abs(hashS(seed + "f" + k)) % o.facts.length];
      const wrong = [...new Set(all.filter(x => x.id !== o.id).flatMap(x => x.facts.filter(f => f[0] === key && f[1] !== val).map(f => f[1])))];
      if (wrong.length < 2) continue;
      const w1 = wrong[Math.abs(hashS(seed + "a" + k)) % wrong.length], w2 = wrong.filter(v => v !== w1)[Math.abs(hashS(seed + "b" + k)) % (wrong.length - 1)];
      const opts = [val, w1, w2].sort((a, b) => hashS(a + seed) - hashS(b + seed));
      used.add(o.id); out.push({ o, k: key, opts, ok: opts.indexOf(val) });
    }
    return out;
  }
  const hashS = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
  function pickTeam(b) {
    const used = new Set(b.groups.map(g => g.name));
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet"><h2>Neue Gruppe</h2><p class="mute">Wähle einen Namen für eure Gruppe.</p><div class="teams">${D.TEAMS.filter(t => !used.has(t[0])).map(([n, e]) => `<button class="team" data-t="${esc(n)}" data-e="${e}"><span>${e}</span>${esc(n)}</button>`).join("")}</div><div class="row" style="justify-content:flex-end"><button class="btn" data-x>Abbrechen</button></div></div>`;
    document.body.appendChild(ov); MB.busy = true;
    const close = () => { ov.remove(); if (MB) { MB.busy = false; MB.pkey = ""; refreshMoon(); } };
    $("[data-x]", ov).onclick = close;
    $$("[data-t]", ov).forEach(x => x.onclick = async () => { try { await S.be.groupCreate(S.token, x.dataset.t, x.dataset.e); window.AL_SOUND.play("chime"); toast(`${x.dataset.e} ${x.dataset.t} gegründet!`); } catch (e) { toast(e.message); } close(); });
  }
  function codePad(resId, action, after) {
    let code = "";
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet" style="text-align:center"><h2>🔑 Code von ${esc(LP_NAME)}</h2><p class="mute">${action === "fertig" ? `${esc(LP_NAME)} schaut eure Arbeit an und tippt den Code ein.` : `${esc(LP_NAME)} gibt euch frei und tippt den Code ein.`}</p>
      <div class="slots">${[0, 1, 2, 3].map(i => `<span class="slot" id="cs${i}"></span>`).join("")}</div><p class="err" id="cerr"></p>
      <div class="pad num">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✕"].map(d => `<button class="pic" data-d="${d}">${d}</button>`).join("")}</div></div>`;
    document.body.appendChild(ov); if (MB) MB.busy = true;
    const close = () => { ov.remove(); if (MB) MB.busy = false; if (after) after(); else if (MB) { MB.pkey = ""; refreshMoon(); } };
    const paint = () => [0, 1, 2, 3].forEach(i => { const s = $("#cs" + i, ov); s.textContent = code[i] ? "●" : ""; s.classList.toggle("full", !!code[i]); });
    $$("[data-d]", ov).forEach(x => x.onclick = async () => {
      const d = x.dataset.d;
      if (d === "✕") return close();
      if (d === "⌫") { code = code.slice(0, -1); return paint(); }
      if (code.length >= 4) return; code += d; paint(); window.AL_SOUND.play("blip");
      if (code.length < 4) return;
      try { const r = await S.be.resCode(S.token, resId, code, action); window.AL_SOUND.play(r === "fertig" ? "fanfare" : "chime"); toast(r === "fertig" ? "🏆 Mission geschafft! Sterne für alle in der Gruppe." : "✅ Freigegeben! Los geht's!"); if (r === "fertig") { await loadMe(); refreshMe(); checkClass(); } close(); }
      catch (e) { window.AL_SOUND.play("error"); $("#cerr", ov).textContent = e.message; code = ""; paint(); }
    });
  }

  /* =================================================================
     7) Lehrpersonen
     ================================================================= */
  const LP = { cls: null, kids: [], tab: "kids" };
  async function viewLP() {
    let user = null; try { user = await S.be.lpUser(); } catch (e) { user = null; }
    app.innerHTML = `<div class="lp"><div class="lp-wrap" id="lpw"></div></div>${S.be.mode === "demo" ? `<span class="demo-pill">Demo-Modus · nur dieses Gerät</span>` : ""}`;
    if (!user) return lpLogin();
    if (LP.cls) return lpClass();
    lpHome(user);
  }
  const lpTop = (extra) => `<div class="lp-top"><div class="logo">${logoSvg()}<div><b>Astrolab</b><small>Bereich für Lehrpersonen</small></div></div><span class="sp"></span>${extra || ""}<button class="btn small" data-kidview>Zur Kinder-Ansicht</button></div>`;
  const bindTop = () => { $$("[data-kidview]").forEach(b => b.onclick = () => { LP.cls = null; boot(); }); $$("[data-logout]").forEach(b => b.onclick = async () => { await S.be.lpSignOut(); LP.cls = null; viewLP(); }); };
  function lpLogin(mode) {
    mode = mode || "in";
    $("#lpw").innerHTML = `${lpTop()}<div class="card" style="margin:30px auto">
      <h1>${mode === "up" ? "Konto erstellen" : mode === "reset" ? "Passwort vergessen" : "Anmelden"}</h1>
      <form id="lf"><label class="f">E-Mail<input class="input" id="em" type="email" required autocomplete="email"></label>
      ${mode !== "reset" ? `<label class="f">Passwort<input class="input" id="pw" type="password" required minlength="6" autocomplete="${mode === "up" ? "new-password" : "current-password"}"></label>` : ""}
      <p class="err" id="lerr"></p><button class="btn primary block" type="submit">${mode === "up" ? "Konto erstellen" : mode === "reset" ? "Link schicken" : "Anmelden"}</button></form>
      <div class="row" style="justify-content:space-between">${mode !== "in" ? `<button class="link" data-mode="in">Anmelden</button>` : `<button class="link" data-mode="up">Neues Konto</button>`}${mode !== "reset" ? `<button class="link" data-mode="reset">Passwort vergessen?</button>` : ""}</div></div>`;
    bindTop();
    $$("[data-mode]").forEach(b => b.onclick = () => lpLogin(b.dataset.mode));
    $("#lf").onsubmit = async e => {
      e.preventDefault(); const em = $("#em").value.trim(), pw = $("#pw") ? $("#pw").value : ""; $("#lerr").textContent = "";
      try {
        if (mode === "in") { await S.be.lpSignIn(em, pw); viewLP(); }
        else if (mode === "up") { const now = await S.be.lpSignUp(em, pw); if (now) viewLP(); else $("#lerr").textContent = "Fast geschafft! Bestätige deine E-Mail-Adresse mit dem Link im Mail und melde dich dann an."; }
        else { await S.be.lpReset(em); $("#lerr").textContent = "Wenn es das Konto gibt, ist ein Link unterwegs."; }
      } catch (err) { $("#lerr").textContent = err.message; }
    };
  }
  async function lpHome(user) {
    const w = $("#lpw"); w.innerHTML = `${lpTop(`<span class="mute">${esc(user.email)}</span><button class="btn small" data-logout>Abmelden</button>`)}<h1>Deine Klassen</h1><div class="cls-grid" id="cg"><p class="mute">Lade …</p></div>
      <div class="box"><h3>Neue Klasse</h3><form id="nc" class="row" style="margin:0"><input class="input" id="cn" placeholder="z. B. 6i Gartenhof" maxlength="40" style="flex:1;min-width:200px" required><button class="btn primary">Klasse erstellen</button></form></div>
      <div class="box"><h3>So funktioniert's</h3><p class="mute" style="margin:0">1. Klasse erstellen · 2. Kinder eintragen (jedes Kind bekommt automatisch ein Emoji-Passwort) · 3. Login-Karten als PDF drucken · 4. Die Kinder melden sich mit Klassencode und Emojis an. Beim ersten Mal erstellen sie ihre Figur im Weltraumhafen und fliegen mit der Rakete ins All.</p></div>`;
    bindTop();
    $("#nc").onsubmit = async e => { e.preventDefault(); try { LP.cls = await S.be.lpCreateClass($("#cn").value); lpClass(); } catch (err) { toast(err.message); } };
    try {
      const cs = await S.be.lpClasses();
      $("#cg").innerHTML = cs.length ? cs.map(c => `<button class="cls" data-c="${c.id}"><b>${esc(c.name)}</b><span class="code-pill">${esc(c.code)}</span></button>`).join("") : `<p class="mute">Noch keine Klasse. Erstelle unten deine erste.</p>`;
      $$("[data-c]").forEach(b => b.onclick = () => { LP.cls = cs.find(c => c.id === b.dataset.c); lpClass(); });
      const wq = new URLSearchParams(location.search).get("wand"), wc = wq && cs.find(c => c.id === wq);
      if (wc && !$("#wand")) { LP.cls = wc; await lpClass(); openWand(wc); }
    } catch (e) { $("#cg").innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  }
  /* =================================================================
     Nebenmission «Die verschollene Raumsonde» (allein spielbar)
     Hinweise kommen nach und nach; das Kind fliegt zu einem Planeten und sucht dort.
     ================================================================= */
  const PROBE_CASES = ["mars", "saturn", "merkur", "jupiter", "venus", "neptun", "uranus"];
  const probeState = () => { const e = ex(); e.side = e.side || {}; e.side.sonde = e.side.sonde || { done: [] }; return e.side.sonde; };
  const probeDone = () => (probeState().done || []).length;
  const probeBtn = o => probeState().active && o.kind === "Planet" ? `<button class="btn block big probe-btn" type="button" id="probeBtn" style="margin-top:10px">📡 Nach der Sonde suchen</button>` : "";
  function probeStart() {
    const p = probeState();
    if (!p.active) {
      const free = PROBE_CASES.filter(c => !(p.done || []).includes(c)), pool = free.length ? free : PROBE_CASES;
      p.case = pool[Math.floor(Math.random() * pool.length)]; p.n = 1; p.tries = 0; p.active = true; S.me.extras = ex(); saveEx();
      probeBubble("intro");
    } else probeBubble();
  }
  function probeBubble(say) {
    const p = probeState(); if (!p.active && say !== "found") return;
    let k = $("#kside"); if (!k) { k = document.createElement("div"); k.id = "kside"; document.body.appendChild(k); }
    k.className = "kosmo kside";
    const clues = Array.from({ length: p.n || 1 }, (_, i) => KT[`s_${p.case}_${i + 1}`]);
    const done = say === "found";
    k.innerHTML = `<div class="kmsg"><div class="kmsg-h"><span class="kdot"></span><b>NEBENMISSION</b>${window.AL_SOUND.on ? `<span class="kwave">${"<i></i>".repeat(9)}</span>` : ""}<span class="kstep">${done ? "RAUMSONDE" : `RAUMSONDE · HINWEISE ${clues.length}/3`}</span><button type="button" class="kmin" title="Ausblenden">—</button></div>
      ${done ? `<div class="probe-found">${window.AL_HOLO.body({ probe: true })}<p class="kosmo-say"><b class="kok">✓ GEFUNDEN · +${p.lastStars} ⭐</b><br>${esc(KT.s_found)} Kolibri 7 war beim <b>${esc(D.byId(p.lastCase).name)}</b>.</p></div>`
        : `<p class="kosmo-say">${say === "intro" ? esc(KT.s_intro) : say === "wrong" ? esc(KT.s_wrong) : "Wo ist Kolibri 7? Lies die Hinweise und flieg zum passenden Planeten."}</p>
      <div class="probe-clues">${clues.map((c, i) => `<div class="probe-clue${i === clues.length - 1 && (say === "new" || say === "wrong") && i > 0 ? " fresh" : ""}"><span>📡 Hinweis ${i + 1}</span>«${esc(c)}»</div>`).join("")}</div>`}
      <div class="kosmo-btns">${done ? `<button type="button" class="kbtn" data-x>Super! ✓</button>` : `${p.n < 3 ? `<button type="button" class="kbtn ghost" data-more>📡 Noch ein Hinweis</button>` : ""}<button type="button" class="kbtn" data-goto>🚀 Reiseziele</button><button type="button" class="kbtn ghost" data-stop>Abbrechen</button>`}</div></div>`;
    window.AL_SOUND.play("radio");
    $(".kmin", k).onclick = () => { speakStop(); if (done) k.remove(); else probePill(); };
    const x = $("[data-x]", k); if (x) x.onclick = () => { speakStop(); k.remove(); };
    const mo = $("[data-more]", k); if (mo) mo.onclick = () => { p.n = Math.min(3, p.n + 1); saveEx(); probeBubble("new"); };
    const gt = $("[data-goto]", k); if (gt) gt.onclick = () => { speakStop(); probePill(); if (!$(".goto-list")) toggleGoto(); };
    const sp = $("[data-stop]", k); if (sp) sp.onclick = async () => { if (await askYes("Nebenmission abbrechen?", "Du kannst sie später in der Missionskontrolle neu starten.", "Ja, abbrechen")) { p.active = false; saveEx(); speakStop(); k.remove(); } };
    if (say === "intro") speak(KT.s_intro, true, "s_intro");
    else if (say === "wrong") speak(KT.s_wrong, true, "s_wrong");
    else if (say === "new") speak(clues[clues.length - 1], true, `s_${p.case}_${clues.length}`);
    else if (say === "found") speak(KT.s_found, true, "s_found");
  }
  function probePill() {
    let k = $("#kside"); if (!k) { k = document.createElement("div"); k.id = "kside"; document.body.appendChild(k); }
    k.className = "kosmo kside min"; k.innerHTML = `<button class="kpill" type="button"><span class="kdot"></span>NEBENMISSION · Raumsonde</button>`;
    $(".kpill", k).onclick = () => probeBubble();
  }
  async function probeSearch(id) {
    const p = probeState(), o = D.byId(id); if (!p.active || !o) return;
    const b = $("#probeBtn"); if (b) { b.disabled = true; b.textContent = "📡 Suche läuft …"; }
    probePill();
    await scan(id, Object.assign({}, o, { name: "Suche: Kolibri 7", kind: o.name, facts: [["Funksignal", id === p.case ? "STARK" : "keins"]] }));
    if (id === p.case) {
      const stars = [9, 7, 5][Math.max(0, Math.min(2, (p.n || 1) - 1))];
      try { const st = await S.be.award(S.token, "mission", "sonde_" + id, stars, { name: "Nebenmission: Raumsonde" }); S.prog["mission/sonde_" + id] = st; } catch (e) { toast(e.message); }
      p.done = Array.from(new Set([...(p.done || []), id])); p.active = false; p.lastStars = stars; p.lastCase = id; saveEx(true);
      refreshMe(); window.AL_SOUND.play("fanfare"); checkRank(); checkClass(); closePanel(); probeBubble("found");
    } else {
      p.tries = (p.tries || 0) + 1; if (p.n < 3) p.n++; saveEx(); window.AL_SOUND.play("error");
      if (b) { b.disabled = false; b.textContent = "📡 Nach der Sonde suchen"; }
      probeBubble("wrong");
    }
  }

  /* =================================================================
     Nebenmission «Sprung-Labor» (allein, ca. 5 Minuten)
     Die eigene Figur springt auf Erde, Mond, Mars und Jupiter. Höhe = 40 cm × (Erd-Schwerkraft / Schwerkraft dort)
     ================================================================= */
  const JUMP = [["erde", "Erde", 9.81], ["mond", "Mond", 1.62], ["mars", "Mars", 3.71], ["jupiter", "Jupiter", 24.79]];
  const jumpH = g => .4 * 9.81 / g;
  const fmtH = h => h >= 1 ? h.toFixed(1).replace(".", ",") + " m" : Math.round(h * 100) + " cm";
  const jumpDone = () => S.prog["mission/sprung"] > 0;
  function jumpScene(place) {
    const id = "js" + Date.now() % 100000, PX = 105, G = 392;        // 1 m = 105 Bildpunkte, Boden bei y=392
    const sky = { erde: ["#5BA8F0", "#CDE8FF"], mond: ["#02030A", "#0B0F1E"], mars: ["#C9925A", "#E8C49A"], jupiter: ["#2A1A10", "#5A3A22"] }[place];
    const ground = { erde: ["#4CAF50", "#2E7D32"], mond: ["#9C978F", "#4A4641"], mars: ["#C1440E", "#7A2A0A"], jupiter: ["#8A94A3", "#4B5563"] }[place];
    const marks = [0, .5, 1, 1.5, 2, 2.5].map(m => `<line x1="96" y1="${G - m * PX}" x2="${m % 1 ? 108 : 116}" y2="${G - m * PX}" stroke="#fff" stroke-width="${m % 1 ? 2 : 3}"/>${m % 1 ? "" : `<text x="122" y="${G - m * PX + 6}" font-size="17" font-weight="800" fill="#fff" stroke="#0B0F1A" stroke-width="3" paint-order="stroke">${m} m</text>`}`).join("");
    return `<svg viewBox="0 0 800 450" class="jump-scene" xmlns="http://www.w3.org/2000/svg">
      <defs>${window.AL_FX ? window.AL_FX.defs(id) : ""}<linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
        <linearGradient id="${id}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground[0]}"/><stop offset="1" stop-color="${ground[1]}"/></linearGradient>
        ${place === "jupiter" ? `<pattern id="${id}jp" patternUnits="userSpaceOnUse" width="1600" height="800" x="-300" y="-250"><image href="tex/2k_jupiter.jpg" width="1600" height="800" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-1600 0" dur="200s" repeatCount="indefinite"/></pattern>` : ""}</defs>
      <rect width="800" height="450" fill="url(#${id}sk)"/>
      ${place === "mond" ? `<circle cx="640" cy="90" r="46" fill="url(#${id}gr)" opacity="0"/><circle cx="650" cy="86" r="40" fill="#3B82F6"/><path d="M630 70 q14 -8 26 2 q-4 14 -18 12Z M652 96 q12 -4 18 6 q-8 10 -16 4Z" fill="#22A35A"/><circle cx="650" cy="86" r="40" fill="none" stroke="#93C5FD" stroke-width="3" opacity=".6"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % 800}" cy="${(i * 71) % 300}" r="${i % 3 ? .8 : 1.4}" fill="#fff" opacity=".7"/>`).join("")}` : ""}
      ${place === "erde" ? `<circle cx="680" cy="70" r="34" fill="#FFE27A"/><ellipse cx="300" cy="90" rx="70" ry="20" fill="#fff" opacity=".85"/><ellipse cx="560" cy="150" rx="50" ry="14" fill="#fff" opacity=".7"/>` : ""}
      ${place === "mars" ? `<circle cx="660" cy="80" r="18" fill="#F8F0E0" opacity=".9"/><path d="M0 330 L120 300 L240 318 L380 290 L520 316 L680 296 L800 312 L800 400 L0 400Z" fill="#A8522A" opacity=".7"/>` : ""}
      ${place === "jupiter" ? `<rect width="800" height="450" fill="url(#${id}jp)" opacity=".95"/><rect width="800" height="450" fill="#000" opacity=".15"/>` : ""}
      ${place === "jupiter" ? `<g filter="url(#${id}v3s)"><rect x="40" y="${G}" width="720" height="26" rx="8" fill="url(#${id}gr)"/></g><path d="M120 ${G + 26} L150 ${G + 70} M680 ${G + 26} L650 ${G + 70}" stroke="#6B7280" stroke-width="6"/><text x="400" y="${G + 19}" font-size="14" font-weight="800" text-anchor="middle" fill="#E5E7EB" letter-spacing="2">MESSPLATTFORM</text>`
        : `<rect x="0" y="${G}" width="800" height="${450 - G}" fill="url(#${id}gr)"/><rect x="0" y="${G}" width="800" height="${450 - G}" fill="url(#${id}grain)" opacity=".6"/>${place === "mond" ? `<ellipse cx="620" cy="${G + 30}" rx="70" ry="12" fill="#4A4641"/><ellipse cx="200" cy="${G + 40}" rx="40" ry="7" fill="#4A4641"/>` : ""}`}
      <!-- Messwand mit Tür (2 m) zum Vergleichen -->
      <g filter="url(#${id}v3f)"><rect x="92" y="${G - 2.75 * PX}" width="8" height="${2.75 * PX}" fill="#E5E7EB"/></g>${marks}
      <g opacity=".85"><rect x="610" y="${G - 2 * PX}" width="${.9 * PX}" height="${2 * PX}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/><text x="${610 + .45 * PX}" y="${G - 2 * PX - 10}" font-size="15" font-weight="800" text-anchor="middle" fill="#fff" stroke="#0B0F1A" stroke-width="3" paint-order="stroke">Tür 2 m</text></g>
      <line id="jmark" x1="100" x2="560" y1="${G}" y2="${G}" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 5" opacity="0"/>
      <text id="jlabel" x="560" y="${G}" font-size="24" font-weight="800" text-anchor="end" fill="#FDE047" stroke="#0B0F1A" stroke-width="4" paint-order="stroke" opacity="0"></text>
      <ellipse id="jshadow" cx="360" cy="${G + 4}" rx="44" ry="8" fill="#000" opacity=".35"/>
      <g id="jfig" transform="translate(315 ${G - 1.3 * PX})"><svg width="${1.3 * PX * 200 / 320}" height="${1.3 * PX}" viewBox="0 0 200 320">${A.svg(ex().avatar, ex().outfit, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")}</svg></g>
      <g id="jdust" opacity="0">${Array.from({ length: 10 }, (_, i) => `<circle cx="${360 + (i - 5) * 9}" cy="${G - 2}" r="${3 + i % 3}" fill="${place === "erde" ? "#A3A3A3" : ground[0]}"/>`).join("")}</g>
    </svg>`;
  }
  function jumpStart() {
    const el = document.createElement("div"); el.className = "station lab"; el.id = "lab";
    const res = {}, J = { guess: null, place: "erde", busy: false };
    el.innerHTML = `<div class="st-head"><span class="lab-ic">${window.AL_HOLO.icon("planeten")}</span><h2>Sprung-Labor</h2><span class="pill">Nebenmission · ca. 5 Min</span><button class="btn x" type="button" style="margin-left:auto">✕ Schliessen</button></div>
      <div class="lab-body"><div class="lab-stage" id="jstage"></div><div class="lab-side"><div class="kmsg lab-k"><div class="kmsg-h"><span class="kdot"></span><b>KOSMO</b></div><p class="kosmo-say" id="jsay"></p></div><div id="jctl"></div></div></div>`;
    document.body.appendChild(el);
    $(".x", el).onclick = () => { speakStop(); el.remove(); };
    const say = (key, extra) => { $("#jsay", el).textContent = KT[key] + (extra || ""); speak(KT[key], true, key); };
    const stage = () => { $("#jstage", el).innerHTML = jumpScene(J.place); };
    const ctl = () => {
      const C = $("#jctl", el);
      if (!J.guess) { C.innerHTML = `<p class="lab-q">Wo springst du am höchsten?</p><div class="lab-places">${JUMP.slice(1).map(([id, n]) => `<button class="lab-pl" data-g="${id}">${window.AL_HOLO.body(D.byId(id))}<b>${n}</b></button>`).join("")}</div>`;
        $$("[data-g]", C).forEach(b => b.onclick = () => { J.guess = b.dataset.g; window.AL_SOUND.play("blip"); say("j_guess"); ctl(); }); return; }
      const all = JUMP.every(([id]) => res[id] != null);
      C.innerHTML = `<div class="lab-places">${JUMP.map(([id, n]) => `<button class="lab-pl${J.place === id ? " on" : ""}${res[id] != null ? " ok" : ""}" data-p="${id}">${window.AL_HOLO.body(D.byId(id))}<b>${n}</b><small>${res[id] != null ? fmtH(res[id]) : "?"}</small></button>`).join("")}</div>
        <button class="btn primary big block lab-go" data-jump ${J.busy ? "disabled" : ""}>🦘 Springen!</button>
        <div class="lab-bars">${JUMP.map(([id, n]) => `<div class="lab-bar"><span>${n}</span><i style="width:${res[id] != null ? Math.max(3, res[id] / 2.5 * 100) : 0}%"></i><em>${res[id] != null ? fmtH(res[id]) : ""}</em></div>`).join("")}</div>
        ${all ? `<button class="btn big block" data-quiz style="margin-top:10px">Weiter zur letzten Frage ➜</button>` : `<p class="mute" style="font-size:14px;margin:8px 0 0">Teste alle vier Orte.</p>`}`;
      $$("[data-p]", C).forEach(b => b.onclick = () => { if (J.busy) return; J.place = b.dataset.p; window.AL_SOUND.play("blip"); stage(); ctl(); });
      $("[data-jump]", C).onclick = jump;
      const q = $("[data-quiz]", C); if (q) q.onclick = quiz;
    };
    function jump() {
      if (J.busy) return; J.busy = true; ctl();
      const [id, , g] = JUMP.find(x => x[0] === J.place), h = jumpH(g), T = Math.max(.45, 2 * Math.sqrt(2 * h / g)) * 1000, PX = 105, G = 392;
      const fig = $("#jfig", el), sh = $("#jshadow", el), y0 = G - 1.3 * PX, t0 = performance.now();
      window.AL_SOUND.play("go");
      const step = now => {
        const t = Math.min(1, (now - t0) / T), y = 4 * h * t * (1 - t);       // Wurfparabel
        fig.setAttribute("transform", `translate(315 ${y0 - y * PX})`); sh.setAttribute("rx", 44 - Math.min(30, y * 14)); sh.setAttribute("opacity", .35 - Math.min(.25, y * .1));
        if (t < 1) return requestAnimationFrame(step);
        res[id] = Math.max(res[id] || 0, h); J.busy = false;
        const mk = $("#jmark", el), lb = $("#jlabel", el), yy = G - h * PX;   // Fuss-Höhe am höchsten Punkt
        mk.setAttribute("y1", yy); mk.setAttribute("y2", yy); mk.setAttribute("opacity", 1); lb.setAttribute("y", yy - 8); lb.setAttribute("opacity", 1); lb.textContent = fmtH(h);
        const du = $("#jdust", el); du.setAttribute("opacity", 1); du.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 700, fill: "forwards" });
        window.AL_SOUND.play("blip"); say("j_" + id); ctl();
      };
      requestAnimationFrame(step);
    }
    function quiz() {
      say("j_end");
      const C = $("#jctl", el), right = J.guess === "mond";
      C.innerHTML = `<p class="lab-q">${right ? "✓ Deine Vermutung «Mond» war richtig!" : `Deine Vermutung war «${esc(D.byId(J.guess).name)}». Am höchsten springt man auf dem <b>Mond</b>.`}</p>
        <p class="lab-q" style="margin-top:12px">${esc(KT.j_quiz)}</p><div class="lab-places">${JUMP.map(([id, n]) => `<button class="lab-pl" data-a="${id}">${window.AL_HOLO.body(D.byId(id))}<b>${n}</b></button>`).join("")}</div><p id="jfb" class="lab-q"></p>`;
      setTimeout(() => speak(KT.j_quiz, true, "j_quiz"), 9000);
      $$("[data-a]", C).forEach(b => b.onclick = async () => {
        if (b.dataset.a !== "jupiter") { window.AL_SOUND.play("error"); b.classList.add("wrong"); $("#jfb", C).textContent = "Fast! Schau nochmal: Wo bist du am wenigsten hoch gesprungen?"; return; }
        b.classList.add("right"); window.AL_SOUND.play("fanfare"); say("j_done");
        const first = !jumpDone();
        try { const st = await S.be.award(S.token, "mission", "sprung", 6, { name: "Nebenmission: Sprung-Labor" }); S.prog["mission/sprung"] = st; } catch (e) { toast(e.message); }
        refreshMe(); checkRank(); checkClass();
        C.innerHTML = `<p class="lab-q">🏆 <b>Sprung-Test bestanden!</b>${first ? " +6 ⭐ und 1 🔩 Metallteil für eure Mondbasis." : ""}</p><p class="mute">Merke: <b>Starke Schwerkraft</b> → du springst wenig hoch. <b>Schwache Schwerkraft</b> → du springst hoch.</p><button class="btn primary big block" data-end>Fertig ✓</button>`;
        $("[data-end]", C).onclick = () => { speakStop(); el.remove(); };
      });
    }
    stage(); ctl(); setTimeout(() => say("j_intro"), 300);
  }

  /* Schnittstelle für die Nebenmissionen in side.js */
  const API = window.AL_API = {
    KT, esc, A, D, ballCss, ex, speakStop,
    say: (t, key) => speak(t, true, key),
    sound: n => window.AL_SOUND.play(n),
    done: id => S.prog["mission/side_" + id] > 0,
    async award(id, stars) {
      const m = (window.AL_SIDES || []).find(x => x.id === id) || {};
      try { const st = await S.be.award(S.token, "mission", "side_" + id, stars, { name: "Nebenmission: " + (m.title || id) }); S.prog["mission/side_" + id] = st; refreshMe(); checkRank(); checkClass(); return st; } catch (e) { toast(e.message); return 0; }
    }
  };

  /* =================================================================
     Wandtafel-Ansicht (Beamer): Fortschritt der Mondbasis, wer an welchem Posten arbeitet
     Direktlink: ?wand=<Klassen-ID> (nach dem Anmelden als Lehrperson)
     ================================================================= */
  const STONE_MODS = ["entdeckt", "mission", "posten"];
  async function openWand(c) {
    if ($("#wand")) return;
    const el = document.createElement("div"); el.className = "wand"; el.id = "wand";
    el.innerHTML = `<div class="w-top">${logoSvg().replace("<svg ", '<svg width="46" height="46" ')}<div><b>Mondbasis der Klasse</b><span>${esc(c.name)}</span></div>
      <span class="w-live"><i></i> live · <span id="wt">…</span></span><button class="btn" data-fs>⛶ Vollbild</button><button class="btn" data-close>✕ Schliessen</button></div>
      <div class="w-body"><div class="w-left"><div class="w-map" id="wmap"></div><div class="w-prog" id="wprog"></div></div><div class="w-right" id="wright"><p class="mute">Lade …</p></div></div>`;
    document.body.appendChild(el);
    let timer = 0, key = "";
    const close = () => { clearInterval(timer); el.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
    $("[data-close]", el).onclick = close;
    $("[data-fs]", el).onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); else el.requestFullscreen && el.requestFullscreen().catch(() => { }); };
    const load = async () => {
      if (!document.body.contains(el)) return clearInterval(timer);
      let K, groups, res, on;
      try { K = await S.be.lpKids(c.id); [groups, res, on] = await Promise.all([S.be.lpGroups(c.id), S.be.lpRes(c.id), S.be.lpPresence(K.map(k => k.id))]); }
      catch (e) { $("#wright", el).innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
      const set = c.settings || {}, online = new Set(on), name = id => (K.find(k => k.id === id) || {}).first_name || "?";
      const count = K.reduce((n, k) => n + k.progress.filter(p => STONE_MODS.includes(p.module_id)).length, 0), goal = +set.goal || 300, m = { count, goal, mats: window.AL_MATS(K.flatMap(k => k.progress)) };
      const m1 = K.filter(k => k.progress.some(p => p.module_id === "mission" && p.activity_id === "erde1")), built = !!set.baseForce || (K.length > 0 && m1.length >= K.length);
      const U = moonUnlocked(m), next = D.MOON.find(x => x[3] > 0 && !matsOk(m, x[3]));
      const present = K.filter(k => online.has(k.id)).map(k => ({ id: k.id, first_name: k.first_name, avatar: k.extras.avatar || null }));
      $("#wt", el).textContent = new Date().toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const k2 = JSON.stringify([built, [...U], present.map(p => p.id)]);
      if (k2 !== key) { key = k2; $("#wmap", el).innerHTML = window.AL_MOON.scene({ built, unlocked: U, present, className: c.name }); }
      const pct = Math.min(100, count / goal * 100);
      $("#wprog", el).innerHTML = !built ? `<div class="w-big">🚧 Mission 1: <b>${m1.length} von ${K.length}</b> Kindern geschafft</div>
          <div class="w-bar"><i style="width:${K.length ? m1.length / K.length * 100 : 0}%"></i></div>
          <p class="w-sub">${K.length - m1.length ? `Noch nicht fertig: ${K.filter(k => !m1.includes(k)).map(k => esc(k.first_name)).join(", ")}` : ""}<br>Wenn alle fertig sind, wird der <b>Treffpunkt</b> gebaut.</p>`
        : `<div class="w-big">🧱 Baumaterial der Klasse <span class="matps">${matPills(m)}</span></div>
          ${next ? `<p class="w-next">Nächster Bauabschnitt: ${next[2]} <b>${esc(next[1])}</b></p>${matBars(m, next[3])}` : `<p class="w-next">🎉 Die ganze Mondbasis ist gebaut!</p>`}
          <p class="w-sub">🔴 Posten → Mondgestein · 🟣 Hauptmissionen → Sternenkristalle · 🔵 Nebenmissionen → Metallteile</p>`;
      const P = set.posten || [], recent = r => r.status !== "fertig" || Date.now() - new Date(r.updated_at || r.created_at).getTime() < 12 * 3600e3;
      const kids = ids => ids.map(id => `<span class="w-kid${online.has(id) ? " on" : ""}">${esc(name(id))}</span>`).join("");
      $("#wright", el).innerHTML = `<h2>🎯 Posten</h2>
        ${P.length ? P.map(p => { const R = res.filter(r => r.posten === p.id && recent(r)), act = R.filter(r => r.status === "aktiv"), wait = R.filter(r => r.status === "wartet"), fin = R.filter(r => r.status === "fertig");
          return `<div class="w-post"><div class="w-ph"><span class="w-pe">${esc(p.emoji)}</span><b>${esc(p.title)}</b><span class="w-slots">${+p.slots ? `${act.length + wait.length} / ${p.slots} Plätze` : "offen"}</span></div>
            ${act.map(r => `<div class="w-row a"><span class="w-st">arbeitet</span>${kids(r.members)}</div>`).join("")}
            ${wait.map(r => `<div class="w-row w"><span class="w-st">wartet auf Freigabe</span>${kids(r.members)}</div>`).join("")}
            ${fin.map(r => `<div class="w-row f"><span class="w-st">✓ fertig</span>${kids(r.members)}</div>`).join("")}
            ${R.length ? "" : `<div class="w-row e">noch niemand</div>`}</div>`; }).join("") : `<p class="mute">Noch keine Posten-Missionen. Du kannst sie im Lehrpersonen-Bereich anlegen.</p>`}
        <h2>👥 Gruppen</h2>
        ${groups.length ? `<div class="w-groups">${groups.map(g => `<div class="w-g"><b>${esc(g.emoji)} ${esc(g.name)}</b>${kids(g.members)}</div>`).join("")}</div>` : `<p class="mute">Noch keine Gruppen.</p>`}
        <p class="w-online"><i></i> <b>${online.size}</b> von ${K.length} Kindern gerade in Astrolab</p>`;
    };
    await load(); timer = setInterval(load, 10000);
  }
  async function lpClass() {
    clearInterval(LP.timer);
    const c = LP.cls, w = $("#lpw");
    w.innerHTML = `${lpTop(`<button class="btn small" data-back>← Alle Klassen</button>`)}
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1 style="margin:0">${esc(c.name)}</h1><span class="code-pill" style="font-size:20px">${esc(c.code)}</span><button class="btn small" data-ren>Umbenennen</button></div>
      <div class="row"><button class="btn primary" data-cards>🪪 Login-Karten (PDF)</button><button class="btn" data-add>➕ Kinder eintragen</button><button class="btn" data-tab="${LP.tab === "kids" ? "mx" : "kids"}">${LP.tab === "kids" ? "🔭 Entdeckungen anzeigen" : "👩‍🚀 Kinderliste anzeigen"}</button><button class="btn" data-reload>↻ Aktualisieren</button></div>
      <div id="lpb"><p class="mute">Lade …</p></div>
      <div class="box" id="lpbase"><p class="mute">Lade Mondbasis …</p></div>
      <div class="box" id="lpm"></div>
      <div class="box"><h3>Klasse löschen</h3><p class="mute">Löscht alle Kinder und ihren Fortschritt. Das kann nicht rückgängig gemacht werden.</p><button class="btn danger small" data-del>Klasse löschen</button></div>`;
    bindTop();
    $("[data-back]").onclick = () => { LP.cls = null; viewLP(); };
    $("[data-reload]").onclick = lpClass;
    $("[data-tab]").onclick = e => { LP.tab = e.currentTarget.dataset.tab; lpClass(); };
    $("[data-ren]").onclick = async () => { const n = prompt("Neuer Name der Klasse:", c.name); if (!n) return; await S.be.lpRenameClass(c.id, n); c.name = n.trim(); lpClass(); };
    $("[data-del]").onclick = async () => { if (!confirm(`Klasse «${c.name}» mit allen Kindern wirklich löschen?`)) return; await S.be.lpDeleteClass(c.id); LP.cls = null; viewLP(); };
    $("[data-add]").onclick = addKids;
    $("[data-cards]").onclick = () => cardsPdf(c, LP.kids);
    try { LP.kids = await S.be.lpKids(c.id); } catch (e) { $("#lpb").innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    const K = LP.kids;
    lpBase(c, K);
    LP.timer = setInterval(() => { if ($("#lpbase") && LP.cls === c) lpBase(c, LP.kids, true); else clearInterval(LP.timer); }, 15000);
    { const set = c.settings || {}, goal = +set.goal || 300, cnt = K.reduce((a, k) => a + k.progress.filter(p => ["entdeckt", "mission", "posten"].includes(p.module_id)).length, 0);
      $("#lpm").innerHTML = `${missionBox({ count: cnt, goal, mats: window.AL_MATS(K.flatMap(k => k.progress)) }, false)}
        <div class="row"><label class="f" style="margin:0">Ziel (Grösse der Mondbasis: Material der ganzen Klasse) <input class="input" id="goal" type="number" min="10" max="5000" value="${goal}" style="width:140px;display:inline-block;margin-left:8px"></label>
        <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="soff" ${set.soundOff ? "checked" : ""}> Ton für die ganze Klasse ausschalten</label>
        <button class="btn small primary" id="savSet">Speichern</button></div>
        <p class="mute" style="font-size:13.5px">Für die ganze Mondbasis braucht die Klasse ${D.MATS.map(([k, n, ic, from]) => `${ic} ${Math.ceil(goal * D.MATS.find(x => x[0] === k)[5])} ${n} (aus ${from})`).join(", ")}. Jede Entdeckung und Mission 1 bringt 1 Sternenkristall, jede Nebenmission 1 Metallteil, jeder abgeschlossene Posten 1 Mondgestein pro Kind. Es gibt ${DISC.length} Objekte zu entdecken.</p>`;
      $("#savSet").onclick = async () => { const ns = Object.assign({}, c.settings || {}, { goal: Math.max(10, Math.min(5000, +$("#goal").value || 300)), soundOff: $("#soff").checked }); try { await S.be.lpSaveSettings(c.id, ns); c.settings = ns; toast("Gespeichert."); lpClass(); } catch (e) { toast(e.message); } };
    }
    if (!K.length) { $("#lpb").innerHTML = `<div class="box"><p>Noch keine Kinder. Tipp auf «Kinder eintragen».</p></div>`; return; }
    const st = k => k.progress.reduce((a, p) => a + p.stars, 0);
    const disc = k => k.progress.filter(p => p.module_id === "entdeckt").length;
    const last = k => { const d = [...k.progress.map(p => p.updated_at), (k.extras || {}).updated_at].filter(Boolean).sort().pop(); return d ? new Date(d).toLocaleDateString("de-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–"; };
    if (LP.tab === "mx") {
      $("#lpb").innerHTML = `<div class="mx"><table><thead><tr><th>Kind</th>${DISC.map(o => `<th class="rot">${esc(o.name)}</th>`).join("")}<th>Total</th></tr></thead><tbody>
        ${K.map(k => { const ids = new Set(k.progress.filter(p => p.module_id === "entdeckt").map(p => p.activity_id)); return `<tr><td>${esc(k.first_name)}</td>${DISC.map(o => ids.has(o.id) ? `<td class="y">✓</td>` : `<td class="n">·</td>`).join("")}<td><b>${ids.size}</b></td></tr>`; }).join("")}
        <tr><td><b>Klasse</b></td>${DISC.map(o => `<td>${K.filter(k => k.progress.some(p => p.module_id === "entdeckt" && p.activity_id === o.id)).length}</td>`).join("")}<td></td></tr></tbody></table></div>`;
      return;
    }
    $("#lpb").innerHTML = `<table class="kids"><thead><tr><th>Kind</th><th>Emoji-Passwort</th><th>Rang</th><th>⭐</th><th>Entdeckt</th><th>Mission 1</th><th>Zuletzt aktiv</th><th></th></tr></thead><tbody>
      ${K.map(k => { const a = (k.extras || {}).avatar; const t = st(k); let r = D.RANKS[0][1]; D.RANKS.forEach(x => { if (t >= x[0]) r = x[1]; });
        return `<tr><td><span class="kn"><span class="face">${a ? A.head(a, (k.extras || {}).outfit || {}) : "👩‍🚀"}</span>${esc(k.first_name)}</span></td><td class="pinv">${pinPics(k.pin)}</td><td>${a ? esc(r) : `<span class="mute">noch nicht gestartet</span>`}</td><td>${t}</td><td>${disc(k)} / ${DISC.length}</td><td>${k.progress.some(p => p.module_id === "mission" && p.activity_id === "erde1") ? "✅" : "–"}</td><td>${last(k)}</td>
        <td style="white-space:nowrap"><button class="btn small" data-k="${k.id}" data-a="pin" title="Neues Emoji-Passwort">🔄</button> <button class="btn small" data-k="${k.id}" data-a="ren" title="Umbenennen">✏️</button> <button class="btn small" data-k="${k.id}" data-a="gift" title="Sterne und Baumaterial geben">🎁</button> <button class="btn small" data-k="${k.id}" data-a="reset" title="Account zurücksetzen (alles von vorne)">♻️</button> <button class="btn small danger" data-k="${k.id}" data-a="del" title="Löschen">🗑️</button></td></tr>`; }).join("")}</tbody></table>`;
    $$("[data-a]").forEach(b => b.onclick = async () => {
      const k = K.find(x => x.id === b.dataset.k), a = b.dataset.a;
      try {
        if (a === "pin") { if (!confirm(`${k.first_name} bekommt ein neues Emoji-Passwort. Die alte Login-Karte gilt dann nicht mehr.`)) return; await S.be.lpNewPin(k.id); }
        if (a === "ren") { const n = prompt("Neuer Name:", k.first_name); if (!n) return; await S.be.lpRenameKid(k.id, n); }
        if (a === "gift") { giftDlg(k, c, K); return; }
        if (a === "reset") { if (!confirm(`Account von ${k.first_name} komplett zurücksetzen?\n\nSterne, Entdeckungen, Missionen, Figur und Gruppe werden gelöscht. Name und Emoji-Passwort bleiben.`)) return; await S.be.lpResetKid(k.id); toast(`${k.first_name} startet wieder von vorne.`); }
        if (a === "del") { if (!confirm(`${k.first_name} mit allem Fortschritt löschen?`)) return; await S.be.lpDeleteKid(k.id); }
        lpClass();
      } catch (e) { toast(e.message); }
    });
  }
  /* ---------- Mondbasis, Gruppen, Posten (Lehrperson) ---------- */
  const PEMO = ["🎯", "🧪", "🔭", "🪐", "🚀", "🌋", "🧲", "💡", "🌍", "🌙", "☄️", "📏", "✂️", "🎨", "🧩", "📖"];
  async function lpBase(c, K, quiet) {
    const box = $("#lpbase"); if (!box) return;
    const set = c.settings = c.settings || {};
    if (!set.code) { set.code = String(Math.floor(1000 + Math.random() * 9000)); try { await S.be.lpSaveSettings(c.id, set); } catch (e) { } }
    let groups = [], res = [];
    try { [groups, res] = await Promise.all([S.be.lpGroups(c.id), S.be.lpRes(c.id)]); } catch (e) { box.innerHTML = `<h3>🌙 Mondbasis</h3><p class="err">${esc(e.message)}</p>`; return; }
    if (quiet && (document.activeElement && box.contains(document.activeElement))) return;   // nicht stören, während getippt wird
    const name = id => (K.find(k => k.id === id) || {}).first_name || "?";
    const done = K.filter(k => k.progress.some(p => p.module_id === "mission" && p.activity_id === "erde1"));
    const missing = K.filter(k => !done.includes(k)), built = set.baseForce || (K.length && !missing.length);
    const P = set.posten || [];
    const stPill = st => st === "wartet" ? `<span class="spill w">⏳ wartet</span>` : st === "aktiv" ? `<span class="spill a">✅ läuft</span>` : `<span class="spill f">🏆 fertig</span>`;
    box.innerHTML = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">🌙 Mondbasis der Klasse</h3><button class="btn primary" id="wandBtn" style="margin-left:auto">📺 Auf der Wandtafel zeigen</button></div>
      <p>Mission 1 geschafft: <b>${done.length} von ${K.length}</b> ${missing.length ? `<span class="mute">– noch nicht: ${missing.map(k => esc(k.first_name)).join(", ")}</span>` : ""}</p>
      <p>${built ? "✅ <b>Das Grundmodul «Treffpunkt» steht.</b>" : "🚧 Das Grundmodul wird gebaut, sobald alle Mission 1 geschafft haben."}</p>
      ${(() => { const mm = { mats: window.AL_MATS(K.flatMap(k => k.progress || [])), goal: set.goal }; return `<div><b>🧱 Baumaterial der Klasse</b> ${matPills(mm)}</div>`; })()}
      <div class="row"><label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="bforce" ${set.baseForce ? "checked" : ""}> Grundmodul sofort bauen (auch wenn noch nicht alle fertig sind)</label></div>
      <div class="row"><label class="f" style="margin:0">Max. Kinder pro Gruppe <input class="input" id="gmax" type="number" min="2" max="10" value="${+set.groupMax || 4}" style="width:90px;display:inline-block;margin-left:8px"></label>
        <span class="codebox">🔑 Freigabe-Code: <b>${esc(set.code)}</b></span><button class="btn small" id="newcode">Neuer Code</button><button class="btn small primary" id="savBase">Speichern</button></div>
      <p class="mute" style="font-size:13.5px">Mit dem Freigabe-Code gibst du Posten-Missionen direkt auf dem Gerät der Kinder frei oder bestätigst, dass sie fertig sind. Verrate ihn nicht. 😉</p>
      <h3 style="margin-top:20px">👥 Gruppen (${groups.length})</h3>
      ${groups.length ? `<div class="lp-groups">${groups.map(g => `<div class="lp-g"><b>${esc(g.emoji)} ${esc(g.name)}</b><div>${g.members.map(m => `<span class="kchip">${esc(name(m))} <button class="link" data-kick="${m}" title="Aus der Gruppe nehmen">✕</button></span>`).join("")}</div><button class="btn small danger" data-gdel="${g.id}">Auflösen</button></div>`).join("")}</div>` : `<p class="mute">Noch keine Gruppen. Die Kinder gründen sie im Treffpunkt auf der Mondbasis.</p>`}
      <h3 style="margin-top:20px">🎯 Posten-Missionen</h3>
      <p class="mute" style="font-size:13.5px">Für Aufgaben im Schulzimmer: z. B. ein Posten mit Material für nur 2 Gruppen oder eine Aufgabe, bei der du dabei sein musst. Die Kinder reservieren am Missionsterminal einen Platz.</p>
      ${P.map(p => { const R = res.filter(r => r.posten === p.id && (r.status !== "fertig" || Date.now() - new Date(r.updated_at || r.created_at).getTime() < 12 * 3600e3)); const open = R.filter(r => r.status !== "fertig").length;
        return `<div class="lp-p"><div class="lp-p-h"><span style="font-size:26px">${esc(p.emoji)}</span><div style="flex:1"><b>${esc(p.title)}</b><small class="mute" style="display:block">${esc(p.text || "")}</small>
          <small>${+p.slots ? `👥 ${open} von ${p.slots} Plätzen belegt` : "👥 unbegrenzt"} · ${p.approval ? "🧑‍🏫 Freigabe nötig" : "startet sofort"} · ⭐ ${+p.stars || 5}</small></div><button class="btn small danger" data-pdel="${esc(p.id)}">Löschen</button></div>
          ${R.length ? R.map(r => `<div class="lp-r">${stPill(r.status)} <span>${r.members.map(name).map(esc).join(", ")}</span><span style="margin-left:auto;display:flex;gap:6px">${r.status === "wartet" ? `<button class="btn small" data-rs="${r.id}" data-st="aktiv">Freigeben</button>` : ""}${r.status !== "fertig" ? `<button class="btn small primary" data-rs="${r.id}" data-st="fertig">Fertig ✓</button>` : ""}<button class="btn small" data-rdel="${r.id}">✕</button></span></div>`).join("") : `<p class="mute" style="margin:6px 0 0;font-size:13.5px">Keine Reservationen.</p>`}</div>`; }).join("")}
      <details class="lp-new"><summary class="btn small">➕ Neue Posten-Mission</summary>
        <div class="row"><select class="input" id="pemo" style="width:80px">${PEMO.map(e => `<option>${e}</option>`).join("")}</select><input class="input" id="ptit" placeholder="Titel, z. B. «Planeten-Modell bauen»" maxlength="40" style="flex:1;min-width:200px"></div>
        <input class="input" id="ptxt" placeholder="Kurze Beschreibung für die Kinder" maxlength="140" style="margin-top:8px">
        <div class="row"><label class="f" style="margin:0">Plätze (0 = unbegrenzt) <input class="input" id="pslots" type="number" min="0" max="30" value="2" style="width:80px;display:inline-block;margin-left:6px"></label>
          <label class="f" style="margin:0">⭐ <input class="input" id="pstars" type="number" min="1" max="30" value="5" style="width:70px;display:inline-block;margin-left:6px"></label>
          <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="pappr" checked> Ich muss freigeben</label>
          <button class="btn small primary" id="padd">Hinzufügen</button></div></details>
      <div class="row"><button class="btn small" id="lpbRe">↻ Aktualisieren</button><span class="mute" style="font-size:13px">Aktualisiert sich alle 15 Sekunden.</span></div>`;
    const save = async (ns, msg) => { try { await S.be.lpSaveSettings(c.id, ns); c.settings = ns; if (msg) toast(msg); lpBase(c, K); } catch (e) { toast(e.message); } };
    $("#savBase").onclick = () => save(Object.assign({}, c.settings, { baseForce: $("#bforce").checked, groupMax: Math.max(2, Math.min(10, +$("#gmax").value || 4)) }), "Gespeichert.");
    $("#wandBtn").onclick = () => openWand(c);
    $("#newcode").onclick = () => { if (confirm("Neuen Freigabe-Code erstellen? Der alte gilt dann nicht mehr.")) save(Object.assign({}, c.settings, { code: String(Math.floor(1000 + Math.random() * 9000)) }), "Neuer Code erstellt."); };
    $("#lpbRe").onclick = async () => { LP.kids = await S.be.lpKids(c.id); lpBase(c, LP.kids); };
    $("#padd").onclick = () => { const t = $("#ptit").value.trim(); if (!t) return toast("Bitte einen Titel eingeben."); save(Object.assign({}, c.settings, { posten: [...(c.settings.posten || []), { id: "p" + Date.now().toString(36), emoji: $("#pemo").value, title: t, text: $("#ptxt").value.trim(), slots: Math.max(0, +$("#pslots").value || 0), stars: Math.max(1, Math.min(30, +$("#pstars").value || 5)), approval: $("#pappr").checked }] }), "Posten-Mission hinzugefügt."); };
    $$("[data-pdel]", box).forEach(b => b.onclick = () => { if (confirm("Diese Posten-Mission löschen?")) save(Object.assign({}, c.settings, { posten: (c.settings.posten || []).filter(p => p.id !== b.dataset.pdel) }), "Gelöscht."); });
    $$("[data-gdel]", box).forEach(b => b.onclick = async () => { if (!confirm("Gruppe auflösen?")) return; try { await S.be.lpGroupDelete(b.dataset.gdel); lpBase(c, K); } catch (e) { toast(e.message); } });
    $$("[data-kick]", box).forEach(b => b.onclick = async () => { try { await S.be.lpGroupKick(b.dataset.kick); lpBase(c, K); } catch (e) { toast(e.message); } });
    $$("[data-rs]", box).forEach(b => b.onclick = async () => { try { await S.be.lpResSet(b.dataset.rs, b.dataset.st); toast(b.dataset.st === "fertig" ? "Fertig – die Kinder bekommen ihre Sterne." : "Freigegeben."); LP.kids = await S.be.lpKids(c.id); lpBase(c, LP.kids); } catch (e) { toast(e.message); } });
    $$("[data-rdel]", box).forEach(b => b.onclick = async () => { if (!confirm("Reservation löschen?")) return; try { await S.be.lpResDelete(b.dataset.rdel); lpBase(c, K); } catch (e) { toast(e.message); } });
  }
  function addKids() {
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet"><h2>Kinder eintragen</h2><p class="mute">Ein Vorname pro Zeile. Jedes Kind bekommt automatisch ein Emoji-Passwort.</p><textarea class="input" id="kn" rows="10" placeholder="Lena&#10;Noah&#10;Mia"></textarea><div class="row" style="justify-content:flex-end"><button class="btn" data-x>Abbrechen</button><button class="btn primary" data-ok>Eintragen</button></div></div>`;
    document.body.appendChild(ov);
    $("[data-x]", ov).onclick = () => ov.remove();
    $("[data-ok]", ov).onclick = async () => {
      const names = $("#kn", ov).value.split(/\n|,/).map(s => s.trim()).filter(Boolean); if (!names.length) return;
      try { await S.be.lpAddKids(LP.cls.id, names); ov.remove(); toast(`${names.length} Kinder eingetragen.`); lpClass(); } catch (e) { toast(e.message); }
    };
    setTimeout(() => $("#kn", ov).focus(), 30);
  }
  /* Login-Karten: 8 Karten pro A4, mit QR-Code zum direkten Öffnen der Klasse */
  function loadJs(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Bibliothek konnte nicht geladen werden.")); document.head.appendChild(s); }); }
  const svgImg = svg => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
  async function cardsPdf(c, kids) {
    if (!kids.length) return toast("Noch keine Kinder in dieser Klasse.");
    toast("PDF wird erstellt …");
    try {
      if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      if (!window.qrcode) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js");
    } catch (e) { return toast(e.message); }
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const W = 92, Hc = 66, GX = 6, GY = 5, X0 = 10, Y0 = 9, PX = 10;
    const base = location.origin + location.pathname.replace(/index\.html$/, ""), link = base + "?code=" + encodeURIComponent(c.code);
    const q = window.qrcode(0, "M"); q.addData(link); q.make();
    const qimg = await svgImg(q.createSvgTag({ cellSize: 6, margin: 1, scalable: true }).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
    const logo = await svgImg(logoSvg({ still: true }).replace("<svg ", '<svg width="120" height="120" '));
    const card = async k => {
      const cv = document.createElement("canvas"); cv.width = W * PX; cv.height = Hc * PX; const x = cv.getContext("2d");
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
      x.fillStyle = "#fff"; rr(4, 4, cv.width - 8, cv.height - 8, 40); x.fill(); x.lineWidth = 6; x.strokeStyle = "#2B2F7A"; x.stroke();
      x.save(); rr(4, 4, cv.width - 8, 130, 40); x.clip(); const gr = x.createLinearGradient(0, 0, cv.width, 0); gr.addColorStop(0, "#0B1038"); gr.addColorStop(1, "#5B3B9A"); x.fillStyle = gr; x.fillRect(4, 4, cv.width - 8, 130);
      x.fillStyle = "#fff"; for (let i = 0; i < 40; i++) x.fillRect((i * 97) % cv.width, 10 + (i * 53) % 120, 2, 2); x.restore();
      if (logo) x.drawImage(logo, 26, 14, 104, 104);
      x.fillStyle = "#fff"; x.font = "800 38px system-ui, sans-serif"; x.fillText("Astrolab", 140, 66);
      x.font = "600 24px system-ui, sans-serif"; x.fillStyle = "#D9CCFF"; x.fillText(c.name, 140, 104);
      x.fillStyle = "#0B1038"; x.font = "900 60px system-ui, sans-serif"; x.fillText(k.first_name, 40, 218);
      x.fillStyle = "#5A6088"; x.font = "700 21px system-ui, sans-serif"; x.fillText("KLASSENCODE", 40, 276); x.fillText("MEIN GEHEIMES EMOJI-PASSWORT", 40, 418);
      x.fillStyle = "#EEF0FF"; rr(36, 292, 420, 74, 16); x.fill(); x.fillStyle = "#0B1038"; x.font = "800 44px ui-monospace, Menlo, monospace"; x.fillText(c.code, 54, 344);
      String(k.pin).split("-").forEach((p, i) => { const bx = 40 + i * 150; x.fillStyle = "#FFF8E1"; rr(bx, 436, 130, 130, 22); x.fill(); x.strokeStyle = "#E3A300"; x.lineWidth = 4; x.stroke();
        x.fillStyle = "#0B1038"; x.font = "800 22px system-ui, sans-serif"; x.fillText(String(i + 1), bx + 10, 464);
        x.font = "80px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText((PICS[+p] || ["?"])[0], bx + 65, 506); x.textAlign = "left"; x.textBaseline = "alphabetic"; });
      if (qimg) x.drawImage(qimg, 560, 220, 300, 300);
      x.fillStyle = "#5A6088"; x.font = "600 19px system-ui, sans-serif"; x.fillText("Scannen oder öffnen:", 560, 552);
      x.font = "700 16px ui-monospace, monospace"; x.fillStyle = "#5B3B9A"; (base.replace(/^https?:\/\//, "").match(/.{1,30}/g) || []).slice(0, 2).forEach((w, i) => x.fillText(w, 560, 578 + i * 22));
      x.fillStyle = "#B42318"; x.font = "700 18px system-ui, sans-serif"; x.fillText("Geheim halten!", 560, 200);
      return cv.toDataURL("image/png");
    };
    for (let i = 0; i < kids.length; i++) {
      const n = i % 8; if (i && !n) doc.addPage();
      const cx = X0 + (n % 2) * (W + GX), cy = Y0 + Math.floor(n / 2) * (Hc + GY);
      doc.addImage(await card(kids[i]), "PNG", cx, cy, W, Hc);
      doc.setDrawColor(190); doc.setLineDashPattern([1.5, 1.5], 0); doc.rect(cx - 1.5, cy - 1.5, W + 3, Hc + 3);
    }
    const name = "Login-Karten Astrolab " + c.name.replace(/[^\wäöüÄÖÜ -]+/g, " ").trim() + ".pdf";
    const blob = doc.output("blob");
    let dl = null; try { dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; } catch (e) { dl = null; }
    if (dl) await dl.save({ filename: name, data: blob });
    else { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    toast(`PDF mit ${kids.length} Karten erstellt.`);
  }

  /* =================================================================
     Start
     ================================================================= */
  async function boot() {
    const P = new URLSearchParams(location.search);
    if (P.has("lp")) return go("lp");
    const pc = P.get("code");
    if (pc && pc.toUpperCase() !== S.code) { S.code = pc.toUpperCase(); store.set("astrolab.code", S.code); S.cls = null; S.token = null; store.del("astrolab.token"); }
    if (pc) history.replaceState(null, "", location.pathname + (P.has("demo") ? "?demo=1" : ""));
    if (S.token) {
      try { await loadMe(); lastRank = rank().name; return go(ex().avatar ? "main" : "port"); }
      catch (e) { store.del("astrolab.token"); S.token = null; }
    }
    go(S.code ? "names" : "code");
  }
  if (S.be.sb) S.be.sb.auth.onAuthStateChange(async ev => {
    if (ev !== "PASSWORD_RECOVERY") return;
    const pw = prompt("Neues Passwort (mindestens 6 Zeichen):");
    if (pw && pw.length >= 6) { const { error } = await S.be.sb.auth.updateUser({ password: pw }); toast(error ? error.message : "Passwort geändert."); go("lp"); }
  });
  if (S.be.mode === "demo") { const d = document.createElement("span"); d.className = "demo-pill"; d.textContent = "Demo-Modus · nur dieses Gerät"; document.body.appendChild(d); }
  boot();
})();
