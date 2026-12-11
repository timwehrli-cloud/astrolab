/* =====================================================================
   Astrolab · Nebenmissionen (allein spielbar, je ca. 5 Minuten)
   Jede Mission meldet sich in window.AL_SIDES an: { id, title, desc, stars, icon(), start(api) }
   api kommt aus app.js (window.AL_API): say, speakStop, award, done, esc, A, D, holo, ex, sound
   ===================================================================== */
(function () {
  const SIDES = window.AL_SIDES = window.AL_SIDES || [];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Gemeinsamer Rahmen: Bühne links, Kosmo + Bedienung rechts */
  function shell(api, m) {
    const el = document.createElement("div"); el.className = "station lab"; el.id = "lab";
    el.innerHTML = `<div class="st-head"><span class="lab-ic">${m.icon()}</span><h2>${api.esc(m.title)}</h2><span class="pill">Nebenmission · ca. 5 Min</span><button class="btn x" type="button" style="margin-left:auto">✕ Schliessen</button></div>
      <div class="lab-body"><div class="lab-stage" id="sstage"></div><div class="lab-side"><div class="kmsg lab-k"><div class="kmsg-h"><span class="kdot"></span><b>KOSMO</b></div><p class="kosmo-say" id="ssay"></p></div><div id="sctl"></div></div></div>`;
    document.body.appendChild(el);
    const close = () => { api.speakStop(); el.remove(); };
    $(".x", el).onclick = close;
    return {
      el, close, stage: $("#sstage", el), ctl: $("#sctl", el),
      say(key, text) { $("#ssay", el).textContent = text || api.KT[key] || ""; api.say(text || api.KT[key], key); },
      async finish(msg) {
        const first = !api.done(m.id), st = await api.award(m.id, m.stars);
        api.sound("fanfare");
        this.ctl.innerHTML = `<p class="lab-q">🏆 <b>${api.esc(m.title)} geschafft!</b>${first && st ? ` +${m.stars} ⭐ und 1 🔩 Metallteil für eure Mondbasis.` : ""}</p>${msg ? `<p class="mute">${msg}</p>` : ""}<button class="btn primary big block" data-end>Fertig ✓</button>`;
        $("[data-end]", this.ctl).onclick = close;
      }
    };
  }
  /* Antippen in der richtigen Reihenfolge (für Planeten, Mondphasen, Raketenteile) */
  function orderGame(S, items, render, opts) {
    let next = 0;
    const draw = () => {
      S.ctl.innerHTML = `<p class="lab-q">${opts.q}</p><div class="lab-cards">${shuffle(items).map(it => `<button class="lab-card${it.placed ? " used" : ""}" data-it="${it.id}" ${it.placed ? "disabled" : ""}>${it.pic}<b>${it.name}</b></button>`).join("")}</div><p class="lab-fb" id="sfb"></p>`;
      $$("[data-it]", S.ctl).forEach(b => b.onclick = () => {
        const it = items.find(x => x.id === b.dataset.it);
        if (it.id === opts.order[next]) { it.placed = true; next++; opts.ok && opts.ok(it, next); render(); if (next >= opts.order.length) opts.done(); else draw(); }
        else { b.classList.add("wrong"); setTimeout(() => b.classList.remove("wrong"), 500); opts.wrong && opts.wrong(items.find(x => x.id === opts.order[next]), $("#sfb", S.ctl)); }
      });
    };
    draw();
  }

  /* ---------------- 1) Planeten-Parade: Reihenfolge von der Sonne aus ---------------- */
  SIDES.push({
    id: "parade", title: "Planeten-Parade", desc: "Stell die acht Planeten in die richtige Reihenfolge", stars: 5, icon: () => window.AL_HOLO.icon("planeten"),
    start(api) {
      const S = shell(api, this), m = this;
      const P = [["merkur", "der kleinste, ganz nah an der Sonne"], ["venus", "der heisseste, mit dicken Wolken"], ["erde", "unser Zuhause"], ["mars", "der rote Planet"], ["jupiter", "der grösste Planet"], ["saturn", "der mit den schönen Ringen"], ["uranus", "der hellblaue, der auf der Seite liegt"], ["neptun", "der tiefblaue, ganz aussen"]];
      const items = P.map(([id]) => { const o = api.D.byId(id); return { id, name: o.name, pic: `<span class="lab-ball" style="${api.ballCss(o)}"></span>` }; });
      const render = () => {
        const placed = items.filter(i => i.placed).map(i => i.id);
        S.stage.innerHTML = `<svg viewBox="0 0 800 450" class="jump-scene" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="450" fill="#03040E"/>
          ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 800}" cy="${(i * 89) % 450}" r="${i % 4 ? .8 : 1.5}" fill="#fff" opacity=".6"/>`).join("")}
          <defs><radialGradient id="psun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".5" stop-color="#FDB813"/><stop offset="1" stop-color="#F97316"/></radialGradient></defs>
          <circle cx="-60" cy="225" r="150" fill="url(#psun)"/><circle cx="-60" cy="225" r="180" fill="#FDB813" opacity=".15"/>
          ${P.map(([id], i) => { const x = 150 + i * 82, o = api.D.byId(id), ok = placed.includes(id), r = { jupiter: 26, saturn: 22, uranus: 16, neptun: 16, erde: 12, venus: 12, mars: 9, merkur: 7 }[id];
            return `<line x1="${x}" y1="120" x2="${x}" y2="330" stroke="#5EEAD4" stroke-width="1" stroke-dasharray="3 6" opacity=".3"/>
              ${ok ? `${id === "saturn" ? `<ellipse cx="${x}" cy="225" rx="${r * 1.9}" ry="${r * .5}" fill="none" stroke="#E9CF8B" stroke-width="4" opacity=".8"/>` : ""}<circle cx="${x}" cy="225" r="${r}" fill="${o.color}"/><circle cx="${x - r * .3}" cy="${225 - r * .3}" r="${r * .45}" fill="#fff" opacity=".25"/><text x="${x}" y="${225 + r + 24}" font-size="15" font-weight="800" text-anchor="middle" fill="#E6FFFB">${o.name}</text>`
                : `<circle cx="${x}" cy="225" r="14" fill="none" stroke="#5EEAD4" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/><text x="${x}" y="231" font-size="16" font-weight="800" text-anchor="middle" fill="#5EEAD4">${i + 1}</text>`}`; }).join("")}
          <text x="20" y="40" font-size="18" font-weight="800" fill="#FDE68A">☀️ Sonne</text></svg>`;
      };
      render(); S.say("pp_intro");
      orderGame(S, items, render, {
        q: "Tippe den Planeten an, der als Nächstes kommt:", order: P.map(p => p[0]),
        ok: it => api.sound("blip"),
        wrong: (want, fb) => { api.sound("error"); fb.textContent = `Fast! Tipp: Gesucht ist ${P.find(p => p[0] === want.id)[1]}.`; },
        done: () => { S.say("pp_done"); setTimeout(() => S.finish("Merksatz: <b>M</b>ein <b>V</b>ater <b>e</b>rklärt <b>m</b>ir <b>j</b>eden <b>S</b>onntag <b>u</b>nseren <b>N</b>achthimmel."), 400); }
      });
    }
  });

  /* ---------------- 2) Sternbilder verbinden ---------------- */
  const CONST = [
    { id: "wagen", name: "Grosser Wagen", key: "sb_wagen", stars: [[235, 300], [310, 245], [385, 222], [465, 212], [480, 282], [575, 258], [560, 178]], close: [6, 3], extra: [] },
    { id: "kass", name: "Kassiopeia", key: "sb_kass", stars: [[230, 200], [320, 280], [400, 215], [485, 285], [570, 190]], close: null, extra: [] },
    { id: "orion", name: "Orion", key: "sb_orion", stars: [[330, 120], [470, 135], [440, 250], [485, 370], [315, 360], [370, 262]], close: [5, 0], extra: [[[370, 262], [405, 256], [440, 250]]] }
  ];
  SIDES.push({
    id: "sternbild", title: "Sternbilder verbinden", desc: "Verbinde die Sterne zu Bildern am Himmel", stars: 5, icon: () => window.AL_HOLO.icon("sterne"),
    start(api) {
      const S = shell(api, this); let c = 0, n = 0;
      const draw = () => {
        const C = CONST[c], pts = C.stars, done = n >= pts.length;
        const lines = pts.slice(0, n).map((p, i) => i ? `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="#5EEAD4" stroke-width="3" stroke-linecap="round"/>` : "").join("")
          + (done && C.close ? `<line x1="${pts[C.close[0]][0]}" y1="${pts[C.close[0]][1]}" x2="${pts[C.close[1]][0]}" y2="${pts[C.close[1]][1]}" stroke="#5EEAD4" stroke-width="3"/>` : "")
          + (done ? C.extra.map(seg => `<polyline points="${seg.map(p => p.join(",")).join(" ")}" fill="none" stroke="#FDE68A" stroke-width="3"/>`).join("") : "");
        S.stage.innerHTML = `<svg viewBox="0 0 800 450" class="jump-scene" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sky" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#1E2A5A"/><stop offset="1" stop-color="#03040E"/></radialGradient></defs>
          <rect width="800" height="450" fill="url(#sky)"/>${Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 157) % 800}" cy="${(i * 61) % 420}" r="${i % 5 ? .7 : 1.2}" fill="#fff" opacity="${.3 + (i % 3) * .15}"/>`).join("")}
          <path d="M0 430 Q120 400 240 420 T480 415 T800 425 L800 450 L0 450Z" fill="#050810"/>
          ${lines}
          ${pts.map((p, i) => `<g class="sb-star${i < n ? " on" : ""}" data-s="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="26" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="${i === n ? 9 : 6}" fill="#FFFBEB"><animate attributeName="opacity" values="1;.6;1" dur="${1.4 + i * .2}s" repeatCount="indefinite"/></circle>${i >= n ? `<text x="${p[0] + 14}" y="${p[1] - 12}" font-size="20" font-weight="800" fill="${i === n ? "#FDE68A" : "#94A3B8"}">${i + 1}</text>` : ""}</g>`).join("")}
          <text x="20" y="38" font-size="20" font-weight="800" fill="#CFFAF4">${c + 1} / 3 · ${done ? C.name : "Welches Sternbild ist das?"}</text></svg>`;
        $$("[data-s]", S.stage).forEach(g => g.onclick = () => {
          const i = +g.dataset.s; if (i !== n) { if (i > n) { api.sound("error"); } return; }
          n++; api.sound("blip"); draw();
          if (n >= pts.length) { S.say(C.key); S.ctl.innerHTML = `<p class="lab-q">⭐ <b>${C.name}</b></p><button class="btn primary big block" data-next>${c < CONST.length - 1 ? "Nächstes Sternbild ➜" : "Abschliessen ➜"}</button>`;
            $("[data-next]", S.ctl).onclick = () => { if (c < CONST.length - 1) { c++; n = 0; S.ctl.innerHTML = `<p class="lab-q">Tippe die Sterne der Reihe nach an: 1, 2, 3 …</p>`; draw(); } else { S.say("sb_done"); S.finish("Schau heute Abend in den Himmel: Findest du den Grossen Wagen im Norden?"); } }; }
        });
      };
      S.say("sb_intro"); S.ctl.innerHTML = `<p class="lab-q">Tippe die Sterne der Reihe nach an: 1, 2, 3 …</p>`; draw();
    }
  });

  /* ---------------- 3) Mondphasen ---------------- */
  /* f: 0 = Neumond, .5 = Vollmond, 1 = wieder Neumond. Zunehmend ist rechts hell (bei uns). */
  function moonPic(f, size) {
    const r = 40, cx = 50, cy = 50, rx = Math.abs(Math.cos(2 * Math.PI * f)) * r;
    let d = "";
    if (f > .001 && f < .999) d = f <= .5 ? `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${f < .25 ? 0 : 1} ${cx} ${cy - r}Z` : `M${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx} ${cy + r} A${rx} ${r} 0 0 ${f > .75 ? 1 : 0} ${cx} ${cy - r}Z`;
    const id = "mp" + Math.round(f * 1000) + Math.floor(Math.random() * 1e5);
    return `<svg viewBox="0 0 100 100" width="${size || 70}" height="${size || 70}" class="moonpic"><defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="160" height="80" x="-30" y="10"><image href="tex/2k_moon.jpg" width="160" height="80" preserveAspectRatio="none"/></pattern></defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#15161D" stroke="#2A2D3A"/>${d ? `<path d="${d}" fill="url(#${id})"/><path d="${d}" fill="#FFF8E7" opacity=".18"/>` : ""}</svg>`;
  }
  SIDES.push({
    id: "mondphasen", title: "Mondphasen", desc: "Warum sieht der Mond jeden Abend anders aus?", stars: 5, icon: () => window.AL_HOLO.body({ id: "mond", color: "#D4D4D8" }),
    start(api) {
      const S = shell(api, this);
      const PH = [["neu", "Neumond", 0], ["zs", "zunehmende Sichel", .13], ["zh", "zunehmender Halbmond", .25], ["voll", "Vollmond", .5], ["ah", "abnehmender Halbmond", .75], ["as", "abnehmende Sichel", .87]];
      const items = PH.map(([id, name, f]) => ({ id, name, pic: moonPic(f, 64) }));
      const render = () => {
        const placed = items.filter(i => i.placed);
        S.stage.innerHTML = `<div class="mp-stage"><div class="mp-row">${PH.map(([id, name, f], i) => { const p = placed.find(x => x.id === id); return `<div class="mp-slot${p ? " ok" : ""}">${p ? moonPic(f, 92) : `<span>${i + 1}</span>`}<small>${p ? name : ""}</small></div>`; }).join("")}</div>
          <p class="mp-hint">${placed.length < PH.length ? "Von Neumond bis abnehmende Sichel – in etwa 4 Wochen ist der Mond einmal um die Erde gekreist." : "🌑 → 🌕 → 🌑 : einmal rundherum in etwa 4 Wochen"}</p></div>`;
      };
      const quiz = () => {
        S.say("mp_rule");
        const Q = shuffle([["zs", .13, "zu"], ["ah", .75, "ab"], ["as", .87, "ab"], ["zh", .25, "zu"]]).slice(0, 3); let k = 0;
        const ask = () => {
          if (k >= Q.length) { S.say("mp_done"); return S.finish("Merke: <b>rechts hell = zunehmend</b>, <b>links hell = abnehmend</b>. Der Mond leuchtet nicht selbst – die Sonne beleuchtet ihn."); }
          const [id, f, ans] = Q[k];
          S.ctl.innerHTML = `<p class="lab-q">Frage ${k + 1} von ${Q.length}: Nimmt dieser Mond zu oder ab?</p><div class="mp-big">${moonPic(f, 130)}</div>
            <div class="lab-places"><button class="lab-pl" data-a="zu"><b>zunehmend</b><small>wird voller</small></button><button class="lab-pl" data-a="ab"><b>abnehmend</b><small>wird weniger</small></button></div><p class="lab-fb" id="sfb"></p>`;
          $$("[data-a]", S.ctl).forEach(b => b.onclick = () => { if (b.dataset.a === ans) { api.sound("chime"); b.classList.add("right"); k++; setTimeout(ask, 700); } else { api.sound("error"); b.classList.add("wrong"); $("#sfb", S.ctl).textContent = "Schau, auf welcher Seite der Mond hell ist!"; } });
        };
        ask();
      };
      render(); S.say("mp_intro");
      orderGame(S, items, render, { q: "Tippe die Mondformen der Reihe nach an – beginne mit dem Neumond:", order: PH.map(p => p[0]), ok: () => api.sound("blip"), wrong: (want, fb) => { api.sound("error"); fb.textContent = `Gesucht: ${want.name}.`; }, done: () => setTimeout(quiz, 500) });
    }
  });

  /* ---------------- 4) Astronauten-Rucksack ---------------- */
  const PACK = [
    ["o2", "Sauerstoff", "🫧", 1, "Auf dem Mond gibt es keine Luft zum Atmen."], ["wasser", "Trinkwasser", "💧", 1, "Ohne Wasser hält es niemand lange aus. Auf dem Mond gibt es kein flüssiges Wasser."],
    ["essen", "Astronauten-Essen", "🥫", 1, "Astronautennahrung ist leicht und hält sehr lange."], ["funk", "Funkgerät", "📻", 1, "Ohne Luft gibt es keinen Schall. Ihr hört euch nur über Funk!"],
    ["lampe", "Taschenlampe", "🔦", 1, "Im Schatten der Krater ist es stockdunkel."], ["werkzeug", "Werkzeug", "🔧", 1, "Damit reparierst du Geräte und deinen Anzug."],
    ["schirm", "Regenschirm", "☂️", 0, "Auf dem Mond regnet es nie. Es gibt ja keine Luft und keine Wolken."], ["flossen", "Schwimmflossen", "🤿", 0, "Auf dem Mond gibt es keine Seen und kein Meer zum Schwimmen."],
    ["kompass", "Kompass", "🧭", 0, "Der Mond hat kein Magnetfeld. Ein Kompass zeigt dort nicht nach Norden."], ["ballon", "Luftballon", "🎈", 0, "Ohne Luft kann ein Ballon nicht schweben."],
    ["drachen", "Drachen", "🪁", 0, "Ohne Luft gibt es keinen Wind. Der Drachen würde nicht fliegen."], ["brille", "Sonnenbrille", "🕶️", 0, "Brauchst du nicht: Dein Helmvisier schützt dich schon vor der Sonne."]
  ];
  SIDES.push({
    id: "rucksack", title: "Astronauten-Rucksack", desc: "Pack für einen Ausflug auf dem Mond", stars: 5, icon: () => window.AL_HOLO.icon("rakete"),
    start(api) {
      const S = shell(api, this), packed = new Set(), tried = new Set();
      const need = PACK.filter(p => p[3]).length;
      const render = (msg, ok) => {
        const e = api.ex();
        S.stage.innerHTML = `<div class="rs-stage"><div class="rs-fig">${api.A.svg(e.avatar, e.outfit, { noPet: true })}</div>
          <div class="rs-bag"><b>🎒 Rucksack (${packed.size} / ${need})</b><div class="rs-in">${PACK.filter(p => packed.has(p[0])).map(p => `<span title="${api.esc(p[1])}">${p[2]}</span>`).join("") || `<small>noch leer</small>`}</div></div>
          ${msg ? `<div class="rs-msg ${ok ? "ok" : "no"}">${msg}</div>` : ""}</div>`;
        S.ctl.innerHTML = `<p class="lab-q">Was brauchst du auf dem Mond? Tippe die Dinge an.</p><div class="lab-cards rs">${PACK.map(p => `<button class="lab-card${packed.has(p[0]) ? " used" : tried.has(p[0]) ? " no" : ""}" data-p="${p[0]}" ${packed.has(p[0]) || tried.has(p[0]) ? "disabled" : ""}><span class="rs-ic">${p[2]}</span><b>${p[1]}</b></button>`).join("")}</div>`;
        $$("[data-p]", S.ctl).forEach(b => b.onclick = () => {
          const p = PACK.find(x => x[0] === b.dataset.p);
          if (p[3]) { packed.add(p[0]); api.sound("chime"); render(`✓ ${p[1]}: ${p[4]}`, true); S.say("rs_" + p[0]); if (packed.size >= need) { S.say("rs_done"); setTimeout(() => S.finish("Merke: Auf dem Mond gibt es <b>keine Luft</b>, <b>kein Wasser</b> und <b>keinen Schall</b>."), 900); } }
          else { tried.add(p[0]); api.sound("error"); render(`✗ ${p[1]}: ${p[4]}`, false); S.say("rs_" + p[0]); }
        });
      };
      S.say("rs_intro"); render();
    }
  });

  /* ---------------- 5) Raketen-Werkstatt ---------------- */
  const PARTS = [["stufe1", "Erste Stufe", "rw_stufe1"], ["stufe2", "Zweite Stufe", "rw_stufe2"], ["kapsel", "Kapsel", "rw_kapsel"], ["turm", "Rettungsturm", "rw_turm"]];
  const partSvg = (id, x, y) => ({
    stufe1: `<g transform="translate(${x} ${y})"><rect x="-38" y="-150" width="76" height="150" rx="6" fill="#F1F5F9" stroke="#475569" stroke-width="2"/><rect x="-38" y="-150" width="22" height="150" fill="#fff" opacity=".6"/><rect x="-38" y="-40" width="76" height="12" fill="#1F2937"/><path d="M-38 -30 L-60 0 L-38 -6Z M38 -30 L60 0 L38 -6Z" fill="#334155"/><path d="M-24 0 L-30 18 L-6 18 L-12 0Z M24 0 L30 18 L6 18 L12 0Z" fill="#475569"/><text x="0" y="-80" font-size="15" font-weight="800" text-anchor="middle" fill="#334155" transform="rotate(-90 0 -80)">ASTROLAB</text></g>`,
    stufe2: `<g transform="translate(${x} ${y})"><rect x="-30" y="-90" width="60" height="90" rx="5" fill="#E2E8F0" stroke="#475569" stroke-width="2"/><rect x="-30" y="-90" width="18" height="90" fill="#fff" opacity=".6"/><rect x="-30" y="-14" width="60" height="8" fill="#E11D48"/></g>`,
    kapsel: `<g transform="translate(${x} ${y})"><path d="M-30 0 L-22 -46 Q0 -62 22 -46 L30 0Z" fill="#CBD5E1" stroke="#475569" stroke-width="2"/><circle cx="0" cy="-26" r="7" fill="#7DD3FC" stroke="#334155" stroke-width="2"/></g>`,
    turm: `<g transform="translate(${x} ${y})"><path d="M-8 0 L-4 -40 L4 -40 L8 0Z M-14 0 L0 -12 L14 0" fill="#F97316" stroke="#7C2D12" stroke-width="2"/><path d="M-2 -40 L0 -58 L2 -40Z" fill="#7C2D12"/></g>`
  }[id]);
  const partH = { stufe1: 150, stufe2: 90, kapsel: 50, turm: 44 };
  SIDES.push({
    id: "rakete", title: "Raketen-Werkstatt", desc: "Bau eine Rakete zusammen und starte sie", stars: 5, icon: () => window.AL_HOLO.icon("rakete"),
    start(api) {
      const S = shell(api, this);
      const items = PARTS.map(([id, name]) => ({ id, name, pic: `<svg viewBox="-70 ${-partH[id] - 20} 140 ${partH[id] + 44}" width="64" height="74">${partSvg(id, 0, 0)}</svg>` }));
      const scene = (fly) => {
        const placed = PARTS.filter(([id]) => items.find(i => i.id === id).placed).map(p => p[0]);
        let y = 380, g = "";
        placed.forEach(id => { g += `<g class="rw-${id}">${partSvg(id, 400, y)}</g>`; y -= partH[id]; });
        S.stage.innerHTML = `<svg viewBox="0 0 800 450" class="jump-scene" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rwsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1B3A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs>
          <rect width="800" height="450" fill="url(#rwsky)"/><rect x="0" y="398" width="800" height="52" fill="#3F3B36"/>
          <path d="M520 398 L520 120 M560 398 L560 120" stroke="#6B7280" stroke-width="6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M520 ${390 - i * 28} L560 ${362 - i * 28}" stroke="#6B7280" stroke-width="3"/>`).join("")}
          <rect x="330" y="380" width="140" height="20" fill="#57534E"/>
          <g id="rwr">${g}<path id="rwflame" d="M380 398 Q400 470 420 398Z" fill="#FFB020" opacity="0"/></g>
          ${!placed.length ? `<text x="400" y="300" font-size="20" font-weight="800" text-anchor="middle" fill="#FDE68A">Hier baust du deine Rakete auf</text>` : ""}
          <text id="rwcount" x="140" y="200" font-size="110" font-weight="900" text-anchor="middle" fill="#FDE68A" stroke="#0B0F1A" stroke-width="6" paint-order="stroke"></text></svg>`;
      };
      const launch = () => {
        S.ctl.innerHTML = `<p class="lab-q">Deine Rakete ist fertig! 🚀</p><button class="btn go big block lab-go" data-go>🔥 Countdown starten</button>`;
        $("[data-go]", S.ctl).onclick = () => {
          S.ctl.innerHTML = `<p class="lab-q">Countdown läuft …</p>`; S.say("rw_go");
          let n = 5; const t = setInterval(() => {
            const c = $("#rwcount", S.stage); if (!c) return clearInterval(t);
            if (n > 0) { c.textContent = n; api.sound("beep"); n--; return; }
            clearInterval(t); c.textContent = "🚀"; api.sound("launch");
            const r = $("#rwr", S.stage), fl = $("#rwflame", S.stage), s1 = $(".rw-stufe1", S.stage); fl.setAttribute("opacity", 1);
            r.animate([{ transform: "translateY(0)" }, { transform: "translateY(-80px)", offset: .35 }, { transform: "translateY(-700px)" }], { duration: 3200, easing: "ease-in", fill: "forwards" });
            setTimeout(() => { if (s1) s1.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(420px) rotate(12deg)", opacity: 0 }], { duration: 1600, fill: "forwards" }); }, 1300);
            setTimeout(() => { S.say("rw_done"); S.finish("Merke: Eine Rakete hat <b>Stufen</b>. Leere Stufen werden abgeworfen, so wird die Rakete leichter und schneller."); }, 3400);
          }, 900);
        };
      };
      scene(); S.say("rw_intro");
      orderGame(S, items, scene, {
        q: "Tippe die Teile der Reihe nach an – von unten nach oben:", order: PARTS.map(p => p[0]),
        ok: it => { api.sound("blip"); S.say(PARTS.find(p => p[0] === it.id)[2]); },
        wrong: (want, fb) => { api.sound("error"); fb.textContent = "Fang ganz unten an: Was muss die ganze Rakete tragen?"; },
        done: () => setTimeout(launch, 600)
      });
    }
  });
})();
