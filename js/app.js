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
  const towerSvg = () => `<svg viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#3A3F5C" stroke-width="5" fill="none"><path d="M14 330 V30 M54 330 V30"/>${Array.from({ length: 10 }, (_, i) => `<path d="M14 ${330 - i * 30} L54 ${300 - i * 30} M54 ${330 - i * 30} L14 ${300 - i * 30}"/>`).join("")}<path d="M54 120 H82 M54 200 H82"/></g>
      <rect x="6" y="18" width="56" height="14" rx="3" fill="#E5484D"/><circle cx="34" cy="10" r="6" fill="#FF5A5A"/>
      <g transform="translate(80 10)">${rocketSvg(false).replace('<svg viewBox="0 0 120 320" xmlns="http://www.w3.org/2000/svg">', '<svg viewBox="0 0 120 320" width="120" height="320">')}</g>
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
    app.innerHTML = `<div class="launch"><div class="sky2"></div><div class="streaks">${Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i * .13) % .5}s"></i>`).join("")}</div><div class="ground"></div><div class="rocket">${rocketSvg(true)}</div></div>`;
    const L = $(".launch");
    let n = 3;
    const tick = () => {
      $$(".count").forEach(c => c.remove());
      if (n > 0) { window.AL_SOUND.play("beep"); const c = document.createElement("div"); c.className = "count"; c.textContent = n; L.appendChild(c); if (n === 1) L.classList.add("shake"); n--; setTimeout(tick, 900); return; }
      const c = document.createElement("div"); c.className = "count"; c.textContent = "Start!"; c.style.fontSize = "14vh"; L.appendChild(c);
      L.classList.add("go"); window.AL_SOUND.play("go"); window.AL_SOUND.play("launch");
      for (let i = 0; i < 8; i++) setTimeout(() => { const p = document.createElement("div"); p.className = "smoke"; p.style.left = `calc(50% + ${(i - 4) * 50}px - 60px)`; L.appendChild(p); }, i * 90);
      setTimeout(() => { S.me.extras.seenLaunch = true; saveEx(); go("main"); S.solar && S.solar.intro(); toast("Willkommen im All! Tipp auf Planeten, um sie zu entdecken.", 4200); }, 4300);
    };
    setTimeout(tick, 500);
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
        <div class="pill clock" title="In Astrolab dauert ein Erdjahr genau eine Stunde."><span>🌍 Erdrunde</span><span class="bar"><i id="yrbar" style="width:0"></i></span><span id="yr" class="mute" style="min-width:86px"></span><button type="button" id="spd" title="Zeitraffer">1×</button></div>
        <button class="pill sndbtn" type="button" id="snd" title="Ton an/aus"></button>
        <div class="hint">Abstände sind echt, Planeten sind vergrössert gezeichnet. 1 Erdjahr = 1 Stunde.</div>
      </div>
      <div class="hud hud-tr"><button class="me" id="me" type="button"><span class="face" id="myface">${A.head(e.avatar, e.outfit)}</span><div><b>${esc(S.me.student.first_name)}</b><small>⭐ <span id="bal">${balance()}</span></small></div></button></div>
      <div class="hud hud-bc"><div class="zoombar">
        <div class="zoom-top"><button class="zb" type="button" id="zin" aria-label="Hineinzoomen">+</button>
          <div class="ztrack"><div class="rail"></div>${D.LEVELS.map((L, i) => `<span class="tick" data-t="${i}"></span>`).join("")}<span class="knob" id="knob"></span><input type="range" id="zr" min="0" max="1000" value="500" aria-label="Zoom"></div>
          <button class="zb" type="button" id="zout" aria-label="Hinauszoomen">−</button></div>
        <div class="chips">${D.LEVELS.map((L, i) => `<button type="button" class="chip" data-l="${i}" title="${esc(L.name)}">${esc(L.short)}</button>`).join("")}</div>
      </div></div>
      <button class="btn goto-btn" type="button" id="goto">🔭 Ziele</button>
      <div class="hud hud-br"><button class="station-btn" type="button" id="st">${window.AL_STATION.icon()}Raumstation</button></div>
      <div id="panelHost"></div>`;
    loadMission();
    const solar = S.solar = window.AL_SOLAR.create($("#sky"), { onPick: id => openPanel(id), onView: updHud });
    const sl = $("#zr");
    // Zoomleiste: links = nah, rechts = weit
    const zOf = v => { const i = solar.info(); return i.zMin + v / 1000 * (i.zMax - i.zMin); };
    const vOf = z => { const i = solar.info(); return (z - i.zMin) / (i.zMax - i.zMin) * 1000; };
    $$(".tick").forEach(t => t.style.left = vOf(solar.levelZ(+t.dataset.t)) / 10 + "%");
    sl.oninput = () => solar.setZ(zOf(+sl.value));
    $("#zin").onclick = () => solar.zoomBy(2.2); $("#zout").onclick = () => solar.zoomBy(1 / 2.2);
    $$("[data-l]").forEach(b => b.onclick = () => { closePanel(); solar.goLevel(+b.dataset.l); });
    const speeds = [1, 60, 600]; let si = 0;
    $("#spd").onclick = () => { si = (si + 1) % speeds.length; solar.setSpeed(speeds[si]); $("#spd").textContent = speeds[si] + "×"; toast(si ? `Zeitraffer: ${speeds[si] === 60 ? "1 Jahr = 1 Minute" : "1 Jahr = 6 Sekunden"}` : "Echtzeit: 1 Jahr = 1 Stunde (wieder wie bei allen anderen)"); };
    $("#st").onclick = () => { window.AL_SOUND.play("blip"); openStation("map"); };
    sndBtn($("#snd"));
    $("#me").onclick = openProfile;
    $("#goto").onclick = toggleGoto;
    lastInfo = {};
    function updHud(i) {
      if (Math.abs((lastInfo.z || 0) - i.z) > .002 || lastInfo.level !== i.level || lastInfo.sel !== i.sel) {
        $("#knob").style.left = vOf(i.z) / 10 + "%";
        if (document.activeElement !== sl) sl.value = vOf(i.z);
        const fo = i.sel && i.selNear ? D.byId(i.sel) : i.follow && i.level <= 1 && i.follow !== "erde" ? D.byId(i.follow) : null;
        const lt = fo ? fo.name + " – Nahansicht" : D.LEVELS[i.level].name;
        if ($("#lvl").textContent !== lt) $("#lvl").textContent = lt;
        if (lastInfo.level !== i.level) { $$("[data-l]").forEach(b => b.classList.toggle("on", +b.dataset.l === i.level)); }
      }
      i.left = Math.ceil((1 - i.frac) * 60);
      if (lastInfo.left !== i.left || lastInfo.speed !== i.speed) $("#yr").textContent = i.speed > 1 ? "Zeitraffer" : `noch ${i.left} min`;
      if (Math.abs((lastInfo.frac || 0) - i.frac) > .001) $("#yrbar").style.width = (i.frac * 100).toFixed(1) + "%";
      lastInfo = i;
    }
    solar.goLevel(1, 10);
  }
  function sndBtn(b) {
    if (!b) return;
    const paint = () => { const S2 = window.AL_SOUND; b.textContent = S2.classOff ? "🔇 Ton aus (Klasse)" : S2.on ? "🔊 Ton an" : "🔇 Ton aus"; b.disabled = S2.classOff; };
    paint(); b.onclick = () => { window.AL_SOUND.setOn(!window.AL_SOUND.on); paint(); window.AL_SOUND.play("blip"); };
  }
  const refreshMe = () => { const b = $("#bal"); if (b) b.textContent = balance(); const f = $("#myface"); if (f) f.innerHTML = A.head(ex().avatar, ex().outfit); };

  /* ---------- Info-Panel ---------- */
  const ballCss = o => o.color ? `background:radial-gradient(circle at 35% 30%, ${A.shade(o.color, .45)}, ${o.color} 55%, ${A.shade(o.color, -.45)})` : "background:radial-gradient(circle at 40% 35%, #C4B5FD, #4C1D95)";
  const iconOf = o => o.galaxy || o.id === "laniakea" || o.id === "lokalegruppe" ? "🌌" : o.cluster ? "✨" : o.probe ? "🛰️" : o.id === "universum" ? "🕸️" : o.ring ? "🪨" : o.size ? "⭐" : "";
  function openPanel(id) {
    const o = D.byId(id); if (!o) return;
    closeGoto(); window.AL_SOUND.play("radio");
    const ic = iconOf(o), f = found(id);
    $("#panelHost").innerHTML = `<aside class="panel" role="dialog" aria-label="${esc(o.name)}">
      <div class="panel-h"><span class="pic" style="${ic ? "background:#0F1648" : ballCss(o)}">${ic}</span><div><p class="eyebrow" style="margin:0">${esc(o.kind || (o.host ? "Mond von " + D.byId(o.host).name : ""))}</p><h2>${esc(o.name)}</h2></div><button class="x" type="button" aria-label="Schliessen">✕</button></div>
      <div class="panel-b">
        <p>${esc(o.text)}</p>
        <div class="facts">${(o.facts || []).map(([k, v]) => `<div class="fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("")}</div>
        ${o.wow ? `<div class="wow"><b>Wusstest du?</b> ${esc(o.wow)}</div>` : ""}
        <div id="disc">${f ? `<div class="found"><span class="stamp">✓</span>Im Logbuch eingetragen</div>` : `<button class="btn primary block" type="button" id="discBtn">🔭 Entdeckt! Ins Logbuch eintragen (+${o.stars} ⭐)</button><p class="mute" style="font-size:13px;text-align:center;margin:6px 0 0">Lies zuerst die Infos oben.</p>`}</div>
        ${o.mission ? `<h3 style="margin-top:18px">Missionen</h3><div class="mission"><span class="ic">🛰️</span><div><b>${esc(o.mission)}</b><small>Kommt bald – ${esc(LP_NAME)} schaltet sie frei.</small></div></div>` : ""}
        <div class="row"><button class="btn small" type="button" id="flyBtn">🎯 Hinfliegen</button></div>
        ${["sonne","merkur","venus","erde","mond","mars","jupiter","saturn","uranus","neptun"].includes(id) ? `<p class="mute" style="font-size:11.5px;margin-top:14px">Oberflächenbild: Solar System Scope (CC BY 4.0), nach NASA-Daten. Lichtseite und Schatten zeigen, wo die Sonne gerade steht.</p>` : ""}
      </div></aside>`;
    $("#panelHost .x").onclick = closePanel;
    $("#flyBtn").onclick = () => S.solar && S.solar.focus(id);
    const db = $("#discBtn");
    if (db) db.onclick = async () => {
      db.disabled = true;
      try { const st = await S.be.award(S.token, "entdeckt", id, o.stars, { name: o.name }); S.prog["entdeckt/" + id] = st; refreshMe(); $("#disc").innerHTML = `<div class="found"><span class="stamp">✓</span>Im Logbuch eingetragen</div>`; toast(`+${o.stars} ⭐ · ${o.name} entdeckt!`); window.AL_SOUND.play("chime"); checkRank(); checkClass(); }
      catch (e) { db.disabled = false; toast(e.message); }
    };
    S.solar && (S.solar.select(id), S.solar.setShift(innerWidth > 760 ? -Math.min(210, innerWidth * .16) : 0));
  }
  function closePanel() { const h = $("#panelHost"); if (h) h.innerHTML = ""; S.solar && (S.solar.unselect(), S.solar.setShift(0)); }
  let lastRank = null;
  function checkRank() { const r = rank().name; if (lastRank && r !== lastRank) { toast(`🎉 Neuer Rang: ${r}!`, 4000); setTimeout(() => window.AL_SOUND.play("fanfare"), 500); } lastRank = r; }
  /* ---------- Klassen-Mission ---------- */
  S.mission = null;
  const stagesOf = m => m ? D.CLASS_STAGES.filter(st => m.count >= Math.ceil(m.goal * st[0])).length : 0;
  async function loadMission() { try { S.mission = await S.be.classMission(S.token); } catch (e) { S.mission = S.mission || null; } return S.mission; }
  async function checkClass() {
    const m = await loadMission(); if (!m) return;
    const n = stagesOf(m), e = ex(), seen = e.clsSeen || 0;
    if (n > seen) { const st = D.CLASS_STAGES[n - 1]; e.clsSeen = n; S.me.extras = e; saveEx(); if (seen > 0 || n > 0) { window.AL_SOUND.play("fanfare"); toast(`🎉 Klassen-Mission: Eure Klasse hat «${st[1]}» freigeschaltet!`, 5000); } }
  }
  function missionBox(m, compact) {
    if (!m) return "";
    const n = stagesOf(m), pct = Math.min(100, m.count / m.goal * 100), next = D.CLASS_STAGES[n];
    return `<div class="cm${compact ? " compact" : ""}"><div class="cm-h"><b>🤝 Klassen-Mission</b><span>${m.count} / ${m.goal} Entdeckungen</span></div>
      <div class="cm-bar"><i style="width:${pct}%"></i>${D.CLASS_STAGES.map(st => `<span class="cm-mark${m.count >= Math.ceil(m.goal * st[0]) ? " ok" : ""}" style="left:${st[0] * 100}%" title="${esc(st[1])}">${st[2]}</span>`).join("")}</div>
      <p class="mute">${next ? `Nächste Belohnung bei ${Math.ceil(m.goal * next[0])}: <b>${next[2]} ${esc(next[1])}</b>` : "Mission erfüllt! Eure Station ist komplett ausgebaut. 🎉"}${m.mine != null ? ` · Du hast ${m.mine} beigetragen.` : ""}</p>
      ${compact ? "" : `<div class="cm-list">${D.CLASS_STAGES.map(st => { const ok = m.count >= Math.ceil(m.goal * st[0]); return `<div class="cm-st${ok ? " ok" : ""}"><span class="ic">${ok ? st[2] : "🔒"}</span><div><b>${esc(st[1])}</b><small>${ok ? esc(st[3]) : `bei ${Math.ceil(m.goal * st[0])} Entdeckungen`}</small></div></div>`; }).join("")}</div>`}</div>`;
  }

  /* ---------- Ziel-Liste ---------- */
  function closeGoto() { const g = $(".goto-list"); if (g) g.remove(); }
  function toggleGoto() {
    if ($(".goto-list")) return closeGoto();
    const grp = [["Sonnensystem", D.BODIES.concat(D.DEEP.filter(o => o.ring || o.probe))], ["Monde", D.MOONS], ["Sterne", D.DEEP.filter(o => o.size)], ["Galaxien & mehr", D.DEEP.filter(o => !o.ring && !o.probe && !o.size)]];
    const el = document.createElement("div"); el.className = "goto-list";
    el.innerHTML = grp.map(([n, l]) => `<h4>${n}</h4>${l.map(o => `<button type="button" data-g="${o.id}"><span class="dot" style="${o.color ? ballCss(o) : "background:#8B5CF6"}"></span>${esc(o.name)}${found(o.id) ? `<span class="ok">✓</span>` : ""}</button>`).join("")}`).join("");
    document.body.appendChild(el);
    $$("[data-g]", el).forEach(b => b.onclick = () => { S.solar.focus(b.dataset.g); openPanel(b.dataset.g); });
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
      <div class="row" style="justify-content:center"><button class="btn danger" data-out>Abmelden</button><button class="btn primary" data-x>Schliessen</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.onclick = ev => { if (ev.target === ov) close(); };
    $("[data-x]", ov).onclick = close;
    $("[data-q]", ov).onclick = () => { close(); openStation("quarters"); };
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
    el.innerHTML = `<div class="st-head">${logoSvg().replace("<svg ", '<svg width="40" height="40" ')}<h2>Raumstation</h2><span class="pill" style="margin-left:12px">⭐ <b id="stbal">${balance()}</b></span><button class="pill sndbtn" type="button" id="snd2" style="margin-left:auto"></button><button class="btn x" type="button" style="margin-left:8px">🌌 Zurück ins All</button></div>
      <div class="tabs" role="tablist">${[["map", "🛰️ Übersicht"], ["build", "🔧 Ausbau"], ["quarters", "🛏️ Quartier"], ["missions", "🎯 Missionskontrolle"], ["log", "📖 Logbuch"]].map(([k, n]) => `<button class="tab" role="tab" data-tab="${k}">${n}</button>`).join("")}</div>
      <div class="st-body" id="stb"></div>`;
    document.body.appendChild(el);
    $(".x", el).onclick = () => { el.remove(); refreshMe(); };
    sndBtn($("#snd2", el));
    const show = t => {
      $$(".tab", el).forEach(b => b.setAttribute("aria-selected", b.dataset.tab === t));
      el.classList.toggle("dark", t === "map");
      const B = $("#stb", el);
      if (t === "map") { B.innerHTML = `<div class="st-map">${window.AL_STATION.scene({ mods: myMods(), stages: stagesOf(S.mission), className: S.me.class_name })}<div class="st-overlay">${missionBox(S.mission, true)}<button class="btn small" type="button" data-go="build">🔧 Station ausbauen</button></div></div>`;
        $$(".mod, .tag", B).forEach(m => m.onclick = () => { window.AL_SOUND.play("blip"); show(m.dataset.tab); }); $$("[data-go]", B).forEach(b => b.onclick = () => show(b.dataset.go)); }
      if (t === "quarters") quarters(B);
      if (t === "build") build(B, () => show("build"));
      if (t === "missions") B.innerHTML = `<div class="missions"><h2>Missionskontrolle</h2><p class="mute">Hier startest du bald Missionen auf Planeten, Monden und Kometen. ${esc(LP_NAME)} schaltet sie nach und nach frei.</p>
        ${D.all().filter(o => o.mission).map(o => `<div class="mission"><span class="ic" style="width:40px;height:40px;border-radius:50%;${ballCss(o)}"></span><div><b>${esc(o.mission)}</b><small>${esc(o.name)} · kommt bald</small></div><span style="margin-left:auto">🔒</span></div>`).join("")}</div>`;
      if (t === "log") logbook(B);
    };
    $$(".tab", el).forEach(b => b.onclick = () => show(b.dataset.tab));
    show(tab || "map");
  }
  const myMods = () => D.STATION_MODS.filter(m => ex().owned.includes("station:" + m[0])).map(m => m[0]);
  function build(B, again) {
    const e = ex(), mine = myMods();
    B.innerHTML = `<div class="build"><div class="build-l"><h2>Deine Station ausbauen</h2><p class="mute">Kaufe mit deinen Sternen neue Module. Sie erscheinen sofort auf deiner Station.</p>
      <div class="bmods">${D.STATION_MODS.map(([id, n, p, ic, txt]) => { const own = mine.includes(id); return `<div class="bmod${own ? " own" : ""}"><span class="ic">${ic}</span><div><b>${esc(n)}</b><small>${esc(txt)}</small></div>${own ? `<span class="ok">✓ gebaut</span>` : `<button class="btn small primary" data-buy="${id}" ${balance() < p ? "disabled" : ""}>${p} ⭐ bauen</button>`}</div>`; }).join("")}</div></div>
      <div class="build-r">${missionBox(S.mission, false)}<p class="mute" style="font-size:13.5px">Die Klassen-Belohnungen erscheinen bei allen Kindern der Klasse auf der Station. Jede Entdeckung im Logbuch zählt mit!</p></div></div>`;
    $$("[data-buy]", B).forEach(b => b.onclick = () => {
      const m = D.STATION_MODS.find(x => x[0] === b.dataset.buy); if (!m || balance() < m[2]) return;
      if (!confirm(`«${m[1]}» für ${m[2]} ⭐ bauen?`)) return;
      e.owned.push("station:" + m[0]); S.me.extras = e; saveEx(); window.AL_SOUND.play("coin"); setTimeout(() => window.AL_SOUND.play("chime"), 250);
      toast(`${m[3]} ${m[1]} gebaut!`); const sb = $("#stbal"); if (sb) sb.textContent = balance(); again();
    });
  }
  function logbook(B) {
    const r = rank(), t = starsTotal(), n = DISC.filter(o => found(o.id)).length;
    const pct = r.next ? (t - r.at) / (r.next[0] - r.at) * 100 : 100;
    B.innerHTML = `<div class="rankbar"><div><p class="eyebrow" style="margin:0">Dein Rang</p><h2 style="margin:0">${esc(r.name)}</h2></div><div class="meter"><i style="width:${pct}%"></i></div><span class="mute">${r.next ? `noch ${r.next[0] - t} ⭐ bis ${esc(r.next[1])}` : "Höchster Rang!"}</span><span class="pill">🔭 ${n} / ${DISC.length} entdeckt</span></div>
      <div class="logbook">${DISC.map(o => { const f = found(o.id), ic = iconOf(o); return `<button type="button" class="lb${f ? "" : " no"}" data-o="${o.id}">${f ? `<span class="stamp">✓</span>` : ""}<div class="ball" style="${ic ? "background:#0F1648;display:grid;place-items:center;font-size:30px" : ballCss(o)}">${ic}</div><b>${esc(o.name)}</b><small>${f ? esc(o.kind || "Mond") : "noch nicht entdeckt"}</small></button>`; }).join("")}</div>`;
    $$("[data-o]", B).forEach(b => b.onclick = () => { $("#station").remove(); refreshMe(); S.solar.focus(b.dataset.o); openPanel(b.dataset.o); });
  }
  function quarters(B) {
    const e = ex();
    const paint = () => {
      B.innerHTML = `<div class="quarters"><div class="room">${window.AL_STATION.room()}<span class="pill bal">⭐ ${balance()}</span><div class="who">${A.svg(e.avatar, e.outfit)}</div></div>
        <div class="shop">${Object.entries(D.SHOP).map(([cat, c]) => `<h3>${esc(c.name)}</h3><div class="items">${c.items.map(([id, n, p, v]) => {
          const on = (e.outfit[cat] || c.items[0][0]) === id, own = owns(cat, id);
          const sw = cat === "suit" ? `<span class="sw" style="background:${v === "galaxy" ? "linear-gradient(135deg,#2B1B6B,#6D3FD6,#1E3A8A)" : v}"></span>` : cat === "visor" ? `<span class="sw" style="background:${v === "mirror" ? "linear-gradient(135deg,#F8FAFC,#64748B)" : v}"></span>` : `<span class="sw" style="background:#1C2560">${v === "ch" ? "🇨🇭" : cat === "hat" ? ({ antenne: "📡", lampe: "🔦", ohren: "🐱", propeller: "🌀", krone: "👑" }[v] || "–") : cat === "pet" ? ({ robo: "🤖", alien: "👽", katze: "🐈", ufo: "🛸" }[v] || "–") : (v || "–")}</span>`;
          return `<button type="button" class="item${on ? " on" : ""}${own ? "" : " locked"}" data-c="${cat}" data-i="${id}">${sw}${esc(n)}<small>${on ? "angezogen" : own ? "gehört dir" : p + " ⭐"}</small></button>`;
        }).join("")}</div>`).join("")}</div></div>`;
      $$("[data-c]", B).forEach(b => b.onclick = () => {
        const cat = b.dataset.c, id = b.dataset.i;
        if (!owns(cat, id)) {
          const p = price(cat, id);
          if (balance() < p) return toast(`Dafür brauchst du ${p} ⭐. Entdecke mehr im All!`);
          if (!confirm(`Für ${p} ⭐ kaufen?`)) return;
          e.owned.push(cat + ":" + id); toast("Gekauft! 🎉"); window.AL_SOUND.play("coin");
        }
        e.outfit[cat] = id; e.avatar = Object.assign({}, e.avatar, { outfit: e.outfit });
        S.me.extras = e; saveEx(); paint(); const sb = $("#stbal"); if (sb) sb.textContent = balance();
      });
    };
    paint();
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
    } catch (e) { $("#cg").innerHTML = `<p class="err">${esc(e.message)}</p>`; }
  }
  async function lpClass() {
    const c = LP.cls, w = $("#lpw");
    w.innerHTML = `${lpTop(`<button class="btn small" data-back>← Alle Klassen</button>`)}
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><h1 style="margin:0">${esc(c.name)}</h1><span class="code-pill" style="font-size:20px">${esc(c.code)}</span><button class="btn small" data-ren>Umbenennen</button></div>
      <div class="row"><button class="btn primary" data-cards>🪪 Login-Karten (PDF)</button><button class="btn" data-add>➕ Kinder eintragen</button><button class="btn" data-tab="${LP.tab === "kids" ? "mx" : "kids"}">${LP.tab === "kids" ? "🔭 Entdeckungen anzeigen" : "👩‍🚀 Kinderliste anzeigen"}</button><button class="btn" data-reload>↻ Aktualisieren</button></div>
      <div id="lpb"><p class="mute">Lade …</p></div>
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
    { const set = c.settings || {}, goal = +set.goal || 300, cnt = K.reduce((a, k) => a + k.progress.filter(p => p.module_id === "entdeckt").length, 0);
      $("#lpm").innerHTML = `${missionBox({ count: cnt, goal }, false)}
        <div class="row"><label class="f" style="margin:0">Ziel (Entdeckungen der ganzen Klasse) <input class="input" id="goal" type="number" min="10" max="5000" value="${goal}" style="width:140px;display:inline-block;margin-left:8px"></label>
        <label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="soff" ${set.soundOff ? "checked" : ""}> Ton für die ganze Klasse ausschalten</label>
        <button class="btn small primary" id="savSet">Speichern</button></div>
        <p class="mute" style="font-size:13.5px">Tipp: Es gibt ${DISC.length} Objekte zu entdecken. Bei ${K.length} Kindern wären das maximal ${DISC.length * K.length} Entdeckungen.</p>`;
      $("#savSet").onclick = async () => { const ns = Object.assign({}, set, { goal: Math.max(10, Math.min(5000, +$("#goal").value || 300)), soundOff: $("#soff").checked }); try { await S.be.lpSaveSettings(c.id, ns); c.settings = ns; toast("Gespeichert."); lpClass(); } catch (e) { toast(e.message); } };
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
    $("#lpb").innerHTML = `<table class="kids"><thead><tr><th>Kind</th><th>Emoji-Passwort</th><th>Rang</th><th>⭐</th><th>Entdeckt</th><th>Zuletzt aktiv</th><th></th></tr></thead><tbody>
      ${K.map(k => { const a = (k.extras || {}).avatar; const t = st(k); let r = D.RANKS[0][1]; D.RANKS.forEach(x => { if (t >= x[0]) r = x[1]; });
        return `<tr><td><span class="kn"><span class="face">${a ? A.head(a, (k.extras || {}).outfit || {}) : "👩‍🚀"}</span>${esc(k.first_name)}</span></td><td class="pinv">${pinPics(k.pin)}</td><td>${a ? esc(r) : `<span class="mute">noch nicht gestartet</span>`}</td><td>${t}</td><td>${disc(k)} / ${DISC.length}</td><td>${last(k)}</td>
        <td style="white-space:nowrap"><button class="btn small" data-k="${k.id}" data-a="pin" title="Neues Emoji-Passwort">🔄</button> <button class="btn small" data-k="${k.id}" data-a="ren" title="Umbenennen">✏️</button> <button class="btn small danger" data-k="${k.id}" data-a="del" title="Löschen">🗑️</button></td></tr>`; }).join("")}</tbody></table>`;
    $$("[data-a]").forEach(b => b.onclick = async () => {
      const k = K.find(x => x.id === b.dataset.k), a = b.dataset.a;
      try {
        if (a === "pin") { if (!confirm(`${k.first_name} bekommt ein neues Emoji-Passwort. Die alte Login-Karte gilt dann nicht mehr.`)) return; await S.be.lpNewPin(k.id); }
        if (a === "ren") { const n = prompt("Neuer Name:", k.first_name); if (!n) return; await S.be.lpRenameKid(k.id, n); }
        if (a === "del") { if (!confirm(`${k.first_name} mit allem Fortschritt löschen?`)) return; await S.be.lpDeleteKid(k.id); }
        lpClass();
      } catch (e) { toast(e.message); }
    });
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
