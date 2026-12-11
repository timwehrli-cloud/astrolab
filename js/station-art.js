/* =====================================================================
   Astrolab · Raumstation (realistische SVG-Grafiken)
   AL_STATION.scene()  – Übersicht mit klickbaren Modulen (data-tab)
   AL_STATION.icon()   – kleines Symbol für den Knopf unten rechts
   AL_STATION.room()   – Innenraum des Quartiers
   ===================================================================== */
(function () {
  let uid = 0;
  const R = (a, b, s) => { let x = s; return () => (x = (x * 9301 + 49297) % 233280) / 233280 * (b - a) + a; };

  /* Gemeinsame Verläufe */
  function defs(id) {
    return `
    <linearGradient id="${id}mod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B4BCC8"/><stop offset=".18" stop-color="#E8ECF1"/><stop offset=".45" stop-color="#CBD2DB"/><stop offset=".8" stop-color="#848FA0"/><stop offset="1" stop-color="#4E5868"/></linearGradient>
    <linearGradient id="${id}modv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B4BCC8"/><stop offset=".22" stop-color="#E8ECF1"/><stop offset=".5" stop-color="#CBD2DB"/><stop offset=".82" stop-color="#848FA0"/><stop offset="1" stop-color="#4E5868"/></linearGradient>
    <linearGradient id="${id}met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset=".5" stop-color="#94A3B8"/><stop offset="1" stop-color="#475569"/></linearGradient>
    <linearGradient id="${id}sol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B3F8F"/><stop offset=".45" stop-color="#3D5BC4"/><stop offset=".55" stop-color="#6F8BE8"/><stop offset=".62" stop-color="#3D5BC4"/><stop offset="1" stop-color="#1E2C6B"/></linearGradient>
    <pattern id="${id}cell" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="none" stroke="#9FB3E8" stroke-width=".45" opacity=".55"/></pattern>
    <pattern id="${id}lat" width="16" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 L16 22 M16 0 L0 22" stroke="#64748B" stroke-width="1.4"/></pattern>
    <linearGradient id="${id}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#92400E"/><stop offset=".4" stop-color="#F59E0B"/><stop offset=".6" stop-color="#FDE68A"/><stop offset="1" stop-color="#B45309"/></linearGradient>
    <linearGradient id="${id}rad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F1F5F9"/><stop offset="1" stop-color="#94A3B8"/></linearGradient>
    <radialGradient id="${id}win" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#9BD3FF"/><stop offset=".6" stop-color="#2563EB"/><stop offset="1" stop-color="#0B1E4D"/></radialGradient>
    <filter id="${id}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  }

  /* Zylinder-Modul (waagrecht) mit Rippen und Isolationsmatten */
  function moduleH(id, x, y, w, h, ribs) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h * .18}" fill="url(#${id}mod)" stroke="#475569" stroke-width="1.2"/>`;
    for (let i = 1; i < ribs; i++) { const xx = x + w * i / ribs; s += `<line x1="${xx}" y1="${y + 2}" x2="${xx}" y2="${y + h - 2}" stroke="#7C8796" stroke-width="1" opacity=".55"/>`; }
    s += `<rect x="${x + w * .12}" y="${y + h * .58}" width="${w * .22}" height="${h * .26}" rx="2" fill="#E8E2D0" opacity=".75"/><rect x="${x + w * .58}" y="${y + h * .1}" width="${w * .18}" height="${h * .22}" rx="2" fill="#E8E2D0" opacity=".6"/>`;
    s += `<ellipse cx="${x + 3}" cy="${y + h / 2}" rx="5" ry="${h / 2 - 1}" fill="#8A95A5" stroke="#475569"/>`;
    return s;
  }
  function moduleV(id, x, y, w, h, ribs) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .18}" fill="url(#${id}modv)" stroke="#475569" stroke-width="1.2"/>`;
    for (let i = 1; i < ribs; i++) { const yy = y + h * i / ribs; s += `<line x1="${x + 2}" y1="${yy}" x2="${x + w - 2}" y2="${yy}" stroke="#7C8796" stroke-width="1" opacity=".55"/>`; }
    return s;
  }
  /* Solarflügel mit Zellen, Mast und Goldfolie */
  function wing(id, x, y, w, h, flip) {
    const half = (xx) => `<rect x="${xx}" y="${y}" width="${w / 2 - 4}" height="${h}" fill="url(#${id}sol)" stroke="#0F1A44" stroke-width="1"/><rect x="${xx}" y="${y}" width="${w / 2 - 4}" height="${h}" fill="url(#${id}cell)"/>`;
    const by = flip ? y - 10 : y + h;
    return `${half(x)}${half(x + w / 2 + 4)}<rect x="${x + w / 2 - 4}" y="${y - 4}" width="8" height="${h + 8}" fill="url(#${id}met)"/>
      <rect x="${x - 2}" y="${by}" width="${w + 4}" height="10" rx="2" fill="url(#${id}gold)" stroke="#78350F" stroke-width=".8"/>`;
  }
  function stars(n, w, h, seed) { const r = R(0, 1, seed); let s = ""; for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, z = r(); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(z * 1.2 + .25).toFixed(2)}" fill="#fff" opacity="${(.3 + z * .6).toFixed(2)}"/>`; } return s; }

  /* ---------- Übersicht (Stil wie die Mondbasis: weisse Module, Goldringe, türkise Lichter, Erde im Hintergrund) ---------- */
  function scene(o) {
    o = o || {}; const id = "st" + (++uid), M = new Set(o.mods || []), st = o.stages || 0, nm = String(o.className || "Unsere Klasse").replace(/[<&>"]/g, "").slice(0, 22);
    const tag = (x, y, lx, ly, txt, icon, tab) => { const w = txt.length * 12.5 + 58; return `<g class="tag" data-tab="${tab}"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="#5EEAD4" stroke-width="1.6" stroke-dasharray="3 4" opacity=".8"/><circle cx="${x}" cy="${y}" r="4" fill="#5EEAD4"/>
      <rect x="${lx - w / 2}" y="${ly - 23}" width="${w}" height="46" rx="23" fill="rgba(6,28,44,.92)" stroke="#5EEAD4" stroke-width="2.5"/><text x="${lx}" y="${ly + 7}" font-size="21" font-weight="800" text-anchor="middle" fill="#CFFAF4">${icon} ${txt}</text></g>`; };
    const glow = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="#5EEAD4" opacity=".22" filter="url(#${id}bl)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#5EEAD4"/>`;
    const beacon = (x, y, c, d) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${c}"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" begin="${d || 0}s" repeatCount="indefinite"/></circle>`;
    /* Wohnmodul als liegender Zylinder: weiss, Goldringe, türkises Fensterband */
    const capsule = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#${id}cyl)" stroke="#5B6470" stroke-width="1.2"/>
      ${[.18, .5, .82].map(f => `<rect x="${x + w * f - 4}" y="${y - 3}" width="8" height="${h + 6}" rx="3" fill="url(#${id}goldv)"/>`).join("")}
      <rect x="${x + h * .5}" y="${y + h * .42}" width="${w - h}" height="${h * .16}" rx="${h * .08}" fill="#5EEAD4"/><rect x="${x + h * .5}" y="${y + h * .36}" width="${w - h}" height="${h * .28}" rx="${h * .14}" fill="#5EEAD4" opacity=".22" filter="url(#${id}bl)"/>
      <rect x="${x + h * .4}" y="${y + 4}" width="${w - h * .8}" height="${h * .14}" rx="${h * .07}" fill="#fff" opacity=".55"/>`;
    /* Kugel-Knoten aus Dreiecken (wie die Kuppel des Treffpunkts) */
    const geo = (cx, cy, R) => { const L = [-.55, .62, .56], rows = 6, segs = 12, pts = [];
      for (let i = 0; i <= rows; i++) { const lat = -Math.PI / 2 + i / rows * Math.PI; pts.push([]); for (let j = 0; j <= segs; j++) { const lon = -Math.PI / 2 + (j + (i % 2) * .5) / segs * Math.PI, c = Math.cos(lat); pts[i].push([cx + R * c * Math.sin(lon), cy - R * Math.sin(lat), c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)]); } }
      let s = ""; const f = (a, b, c) => { const nx = (a[2] + b[2] + c[2]) / 3, ny = (a[3] + b[3] + c[3]) / 3, nz = (a[4] + b[4] + c[4]) / 3, d = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), k = .28 + .72 * d, v = Math.round(75 + 175 * k);
        s += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${c[0].toFixed(1)} ${c[1].toFixed(1)}Z" fill="rgb(${v},${v + 4},${Math.min(255, v + 12)})" stroke="#8B95A5" stroke-width=".8"/>`; };
      for (let i = 0; i < rows; i++) for (let j = 0; j < segs; j++) { const A = pts[i], B = pts[i + 1]; f(A[j], A[j + 1], B[j]); f(A[j + 1], B[j + 1], B[j]); }
      return s; };
    const wingN = (x, y, w, h, flip) => `${wing(id, x, y, w, h, flip)}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}sheen)"/>`;
    return `<svg viewBox="0 0 1200 680" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Bricolage Grotesque, Atkinson Hyperlegible, sans-serif" class="st-scene">
  <defs>${defs(id)}
    ${window.AL_FX ? window.AL_FX.defs(id) : ""}
    <filter id="${id}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="2600" height="1300" x="0" y="420"><image href="tex/2k_earth_daymap.jpg" width="2600" height="1300" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-2600 0" dur="400s" repeatCount="indefinite"/></pattern>
    <pattern id="${id}cloud" patternUnits="userSpaceOnUse" width="2600" height="1300" x="0" y="420"><image href="tex/2k_earth_clouds.jpg" width="2600" height="1300" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-2600 0" dur="300s" repeatCount="indefinite"/></pattern>
    <pattern id="${id}moon" patternUnits="userSpaceOnUse" width="100" height="50" x="1110" y="22"><image href="tex/2k_moon.jpg" width="120" height="60" preserveAspectRatio="none"/></pattern>
    <radialGradient id="${id}shade" cx=".28" cy=".05" r=".95"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>
    <radialGradient id="${id}atm" cx=".5" cy=".5" r=".5"><stop offset=".955" stop-color="#60A5FA" stop-opacity="0"/><stop offset=".975" stop-color="#93C5FD" stop-opacity=".9"/><stop offset="1" stop-color="#1E3A8A" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".08" stop-color="#FFFBEB"/><stop offset=".25" stop-color="#FDE68A" stop-opacity=".35"/><stop offset="1" stop-color="#FDE68A" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}cyl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".35" stop-color="#E2E7EE"/><stop offset=".7" stop-color="#9AA4B2"/><stop offset="1" stop-color="#4B5563"/></linearGradient>
    <linearGradient id="${id}cylv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".4" stop-color="#D7DDE5"/><stop offset="1" stop-color="#4B5563"/></linearGradient>
    <linearGradient id="${id}goldv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset=".45" stop-color="#D9A441"/><stop offset="1" stop-color="#6B4513"/></linearGradient>
    <linearGradient id="${id}sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <clipPath id="${id}ec"><circle cx="760" cy="1330" r="860"/></clipPath>
  </defs>
  <rect width="1200" height="680" fill="#01020A"/>
  <path d="M-50 330 Q500 120 1250 60 L1250 170 Q500 230 -50 420Z" fill="#A5B4FC" opacity=".04"/>${stars(190, 1200, 520, 7)}
  <circle cx="80" cy="64" r="150" fill="url(#${id}sun)"/><circle cx="80" cy="64" r="13" fill="#fff"/><path d="M-50 64 L210 64 M80 -40 L80 168" stroke="#FFFBEB" stroke-width="1.2" opacity=".35"/>
  <circle cx="1150" cy="47" r="25" fill="url(#${id}moon)"/><circle cx="1150" cy="47" r="25" fill="url(#${id}shade)"/>
  <g clip-path="url(#${id}ec)"><rect x="-100" y="420" width="2000" height="1300" fill="url(#${id}earth)"/><rect x="-100" y="420" width="2000" height="1300" fill="url(#${id}cloud)" style="mix-blend-mode:screen" opacity=".85"/><circle cx="760" cy="1330" r="860" fill="url(#${id}shade)"/></g>
  <circle cx="760" cy="1330" r="895" fill="url(#${id}atm)"/>
  <g class="st-float">
    ${st >= 3 ? `<g class="cls-part"><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="#475569" stroke-width="22"/><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="url(#${id}cyl)" stroke-width="18"/><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="#5EEAD4" stroke-width="2.5" stroke-dasharray="6 26" opacity=".9"><animate attributeName="stroke-dashoffset" values="0;-64" dur="3s" repeatCount="indefinite"/></ellipse><path d="M600 260 V300 M300 330 H350 M850 330 H900" stroke="url(#${id}met)" stroke-width="5"/></g>` : ""}
    ${st >= 2 ? `<g class="cls-part" transform="translate(740 70) rotate(-24)">${capsule(0, 0, 120, 34)}<rect x="110" y="-3" width="22" height="40" rx="4" fill="#1F2937"/><circle cx="132" cy="17" r="14" fill="#0B1E4D" stroke="#64748B" stroke-width="3"/><rect x="18" y="-26" width="80" height="20" fill="url(#${id}sol)" stroke="#0F1A44"/><rect x="18" y="-26" width="80" height="20" fill="url(#${id}cell)"/><rect x="18" y="40" width="80" height="20" fill="url(#${id}sol)" stroke="#0F1A44"/><rect x="18" y="40" width="80" height="20" fill="url(#${id}cell)"/></g>` : ""}
    ${M.has("solar") ? wingN(410, 112, 80, 140, false) + wingN(710, 112, 80, 140, false) : ""}
    ${wingN(120, 70, 120, 175, false)}${wingN(120, 300, 120, 175, true)}
    ${wingN(960, 70, 120, 175, false)}${wingN(960, 300, 120, 175, true)}
    <!-- Gitterträger -->
    <rect x="110" y="262" width="980" height="26" fill="url(#${id}cyl)" stroke="#334155" stroke-width="1.2"/><rect x="110" y="262" width="980" height="26" fill="url(#${id}lat)" opacity=".65"/>
    ${[110, 300, 886, 1076].map(x => `<rect x="${x}" y="256" width="14" height="38" fill="url(#${id}goldv)"/>`).join("")}
    <!-- Kühlpaneele -->
    <path d="M360 288 L420 288 L440 420 L380 420Z" fill="url(#${id}cylv)" stroke="#64748B"/><path d="M380 300 L428 300 M384 330 L432 330 M388 360 L436 360 M392 390 L438 390" stroke="#94A3B8"/>
    <path d="M840 288 L780 288 L760 420 L820 420Z" fill="url(#${id}cylv)" stroke="#64748B"/><path d="M820 300 L772 300 M816 330 L768 330 M812 360 L764 360 M808 390 L762 390" stroke="#94A3B8"/>
    <!-- angedockte Kapsel oben (mit der du gekommen bist) -->
    <rect x="590" y="214" width="20" height="50" fill="url(#${id}cylv)" stroke="#334155"/><rect x="586" y="236" width="28" height="6" fill="url(#${id}goldv)"/>
    <path d="M574 214 L626 214 L616 168 Q600 156 584 168Z" fill="url(#${id}cylv)" stroke="#475569" stroke-width="1.2"/><rect x="574" y="208" width="52" height="8" fill="#1F2937"/>${glow(600, 188, 4.5)}
    <!-- Logbuch: Labormodul rechts -->
    <g class="mod" data-tab="log">${capsule(650, 318, 210, 62)}<rect x="856" y="328" width="18" height="42" rx="5" fill="url(#${id}cylv)" stroke="#334155"/>${beacon(870, 322, "#22C55E", .8)}
      <rect x="704" y="380" width="44" height="22" rx="3" fill="#1F2937"/><rect x="710" y="385" width="32" height="12" fill="#5EEAD4" opacity=".8"/></g>
    <!-- Quartier: Wohnmodul links -->
    <g class="mod" data-tab="quarters">${capsule(340, 318, 210, 62)}<rect x="326" y="328" width="18" height="42" rx="5" fill="url(#${id}cylv)" stroke="#334155"/>${beacon(330, 322, "#EF4444")}
      ${[400, 450, 500].map(x => `<circle cx="${x}" cy="349" r="8" fill="#0B1E4D" stroke="#334155" stroke-width="2"/><circle cx="${x}" cy="349" r="4.5" fill="#FDE68A"/>`).join("")}</g>
    <!-- Missionskontrolle: Kugelknoten aus Dreiecken mit Lichtring -->
    <g class="mod" data-tab="missions">
      <rect x="586" y="286" width="28" height="24" fill="url(#${id}cylv)" stroke="#334155"/>
      ${geo(600, 372, 66)}
      <ellipse cx="600" cy="372" rx="68" ry="12" fill="none" stroke="url(#${id}goldv)" stroke-width="7"/>
      <path d="M534 386 A66 13 0 0 0 666 386" stroke="#5EEAD4" stroke-width="4" fill="none"/><path d="M534 386 A66 13 0 0 0 666 386" stroke="#5EEAD4" stroke-width="12" fill="none" opacity=".25" filter="url(#${id}bl)"/>
      ${[[574, 352], [600, 346], [626, 352]].map(([x, y]) => glow(x, y, 5)).join("")}
      <rect x="590" y="436" width="20" height="18" fill="url(#${id}cylv)" stroke="#334155"/><ellipse cx="600" cy="458" rx="22" ry="7" fill="#5EEAD4"/><ellipse cx="600" cy="458" rx="34" ry="12" fill="#5EEAD4" opacity=".25" filter="url(#${id}bl)"/>
    </g>
    ${M.has("garten") ? `<g><rect x="452" y="380" width="16" height="26" fill="url(#${id}cylv)" stroke="#334155"/><rect x="396" y="404" width="136" height="50" rx="24" fill="#2A0F3A"/><rect x="396" y="404" width="136" height="50" rx="24" fill="#C026D3" opacity=".35"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${418 + i * 24}" cy="${436}" r="9" fill="${i % 2 ? "#4ADE80" : "#22C55E"}"/>`).join("")}<rect x="396" y="404" width="136" height="50" rx="24" fill="rgba(190,240,255,.22)" stroke="#E2E8F0" stroke-width="2"/>${[0, 1, 2, 3].map(i => `<rect x="${420 + i * 28}" y="402" width="5" height="54" rx="2" fill="url(#${id}goldv)"/>`).join("")}<path d="M410 414 Q440 408 470 410" stroke="#fff" stroke-width="2.5" opacity=".5" fill="none"/></g>` : ""}
    ${M.has("obs") ? `<g><rect x="868" y="330" width="34" height="34" rx="8" fill="url(#${id}cylv)" stroke="#475569"/><path d="M880 330 L940 262 L956 276 L896 344Z" fill="url(#${id}cylv)" stroke="#475569" stroke-width="1.3"/><circle cx="948" cy="269" r="11" fill="#0B1E4D" stroke="url(#${id}goldv)" stroke-width="4"/>${glow(946, 268, 4)}</g>` : ""}
    ${M.has("dock") ? `<g><rect x="760" y="380" width="20" height="38" fill="url(#${id}cylv)" stroke="#334155"/><path d="M730 416 L810 416 L824 440 Q840 470 800 476 L740 476 Q700 470 716 440Z" fill="url(#${id}cyl)" stroke="#475569" stroke-width="1.4"/><path d="M716 456 L700 470 L716 476Z M824 456 L840 470 L824 476Z" fill="#E23B3B"/><rect x="736" y="474" width="68" height="8" rx="3" fill="#1F2937"/>${glow(770, 438, 6)}<path d="M740 482 L800 482 L790 500 L750 500Z" fill="#FFB020" opacity=".35"><animate attributeName="opacity" values=".15;.45;.15" dur=".4s" repeatCount="indefinite"/></path></g>` : ""}
    ${M.has("antenne") ? `<g><rect x="497" y="226" width="6" height="36" fill="url(#${id}cylv)"/><path d="M470 214 Q500 250 530 214Z" fill="url(#${id}cyl)" stroke="#475569" stroke-width="1.4"/><line x1="500" y1="230" x2="500" y2="200" stroke="#64748B" stroke-width="2"/>${beacon(500, 198, "#F43F5E")}<path d="M512 190 q8 8 0 16 M518 184 q14 14 0 28" stroke="#5EEAD4" stroke-width="1.8" fill="none" opacity=".8"><animate attributeName="opacity" values="0;.9;0" dur="2s" repeatCount="indefinite"/></path></g>` : ""}
    ${st >= 1 ? `<g class="cls-part" transform="translate(735 222)"><rect x="-100" y="-17" width="200" height="34" fill="rgba(6,28,44,.88)" stroke="#5EEAD4" stroke-width="2"/><path d="M-100 -17 l12 0 M-100 -17 l0 12 M100 17 l-12 0 M100 17 l0 -12" stroke="#5EEAD4" stroke-width="4"/><text x="0" y="6" font-size="16" font-weight="800" text-anchor="middle" fill="#CFFAF4">🚩 ${nm}</text><line x1="0" y1="17" x2="0" y2="40" stroke="#5EEAD4" stroke-dasharray="3 4" opacity=".6"/></g>` : ""}
    ${beacon(112, 275, "#EF4444")}${beacon(1088, 275, "#22C55E", .8)}
  </g>
  ${st >= 4 ? `<g class="cls-part" transform="translate(150 470)"><animateTransform attributeName="transform" type="translate" values="150 470;170 462;150 470" dur="8s" repeatCount="indefinite"/><path d="M0 30 L150 16 Q190 22 196 34 Q190 46 150 52 L0 38Z" fill="url(#${id}cyl)" stroke="#475569" stroke-width="1.5"/><path d="M40 30 L80 0 L110 20 L104 30Z M40 38 L80 68 L110 48 L104 38Z" fill="#CBD5E1" stroke="#475569"/><path d="M150 18 Q186 24 194 34 L150 34Z" fill="#1F2937"/><rect x="60" y="28" width="70" height="4" fill="#5EEAD4"/><path d="M0 26 L-26 34 L0 42Z" fill="#FFB020"><animate attributeName="d" values="M0 26 L-26 34 L0 42Z;M0 25 L-40 34 L0 43Z;M0 26 L-26 34 L0 42Z" dur=".25s" repeatCount="indefinite"/></path></g>` : ""}
  ${tag(445, 318, 300, 200, "Quartier", "🛏️", "quarters")}
  ${tag(600, 458, 400, 560, "Missionen", "🎯", "missions")}
  ${tag(755, 318, 900, 200, "Logbuch", "📖", "log")}
  <text x="600" y="664" font-size="15" text-anchor="middle" fill="#CFFAF4" opacity=".75">Tipp auf ein Modul</text>
</svg>`;
  }

  /* ---------- Symbol für den Knopf ---------- */
  function icon() {
    const id = "si" + (++uid);
    return `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><defs>${defs(id)}</defs>
      ${wing(id, 4, 6, 26, 28, false).replace(/height="10"/g, 'height="3"')}${wing(id, 4, 46, 26, 28, true).replace(/height="10"/g, 'height="3"')}
      ${wing(id, 90, 6, 26, 28, false).replace(/height="10"/g, 'height="3"')}${wing(id, 90, 46, 26, 28, true).replace(/height="10"/g, 'height="3"')}
      <rect x="4" y="37" width="112" height="6" fill="url(#${id}met)" stroke="#334155" stroke-width=".6"/>
      <rect x="38" y="44" width="44" height="13" rx="3" fill="url(#${id}mod)" stroke="#475569" stroke-width=".7"/>
      <rect x="54" y="42" width="12" height="26" rx="3" fill="url(#${id}modv)" stroke="#475569" stroke-width=".7"/>
      <path d="M55 68 L65 68 L67 72 L53 72Z" fill="url(#${id}win)" stroke="#334155" stroke-width=".6"/>
      <path d="M56 30 L64 30 L62 22 Q60 20 58 22Z" fill="#F8FAFC" stroke="#475569" stroke-width=".6"/><rect x="58" y="30" width="4" height="7" fill="#94A3B8"/>
    </svg>`;
  }

  /* ---------- Quartier: Innenraum eines Moduls ---------- */
  function room() {
    const id = "rm" + (++uid);
    return `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" class="room-bg">
  <defs>${defs(id)}
    <linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5DAE2"/><stop offset=".5" stop-color="#EEF1F5"/><stop offset="1" stop-color="#C4CAD3"/></linearGradient>
    <linearGradient id="${id}side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E97A5"/><stop offset="1" stop-color="#C9CFD8"/></linearGradient>
    <linearGradient id="${id}side2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#8E97A5"/><stop offset="1" stop-color="#C9CFD8"/></linearGradient>
    <linearGradient id="${id}ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9AA3B0"/><stop offset="1" stop-color="#D3D8DF"/></linearGradient>
    <linearGradient id="${id}floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7B8492"/><stop offset="1" stop-color="#B9C0CA"/></linearGradient>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="560" height="280" x="90" y="70"><image href="tex/2k_earth_daymap.jpg" width="560" height="280" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-560 0" dur="90s" repeatCount="indefinite"/></pattern>
    <clipPath id="${id}port"><circle cx="200" cy="130" r="72"/></clipPath>
    <radialGradient id="${id}lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFFBEB" stop-opacity=".9"/><stop offset="1" stop-color="#FFFBEB" stop-opacity="0"/></radialGradient>
  </defs>
  <!-- Rückwand -->
  <rect x="70" y="40" width="260" height="400" fill="url(#${id}wall)"/>
  ${[0, 1, 2, 3].map(i => `<line x1="70" y1="${40 + i * 100}" x2="330" y2="${40 + i * 100}" stroke="#AEB5C0" stroke-width="1.2"/>`).join("")}<line x1="200" y1="230" x2="200" y2="440" stroke="#AEB5C0" stroke-width="1.2"/>
  <!-- Decke, Boden, Seitenwände in Perspektive -->
  <path d="M0 0 L400 0 L330 40 L70 40Z" fill="url(#${id}ceil)"/>
  <path d="M0 520 L400 520 L330 440 L70 440Z" fill="url(#${id}floor)"/>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${70 + i * 43.3}" y1="440" x2="${i * 66.7}" y2="520" stroke="#6B7280" stroke-width="1" opacity=".6"/>`).join("")}
  <path d="M0 0 L70 40 L70 440 L0 520Z" fill="url(#${id}side)"/>
  <path d="M400 0 L330 40 L330 440 L400 520Z" fill="url(#${id}side2)"/>
  <!-- Lichtleiste -->
  <path d="M120 22 L280 22 L272 30 L128 30Z" fill="#FFFFFF"/><path d="M80 30 L320 30 L330 160 L70 160Z" fill="url(#${id}lamp)" opacity=".35"/>
  <!-- Bullauge mit Blick auf die Erde -->
  <circle cx="200" cy="130" r="88" fill="url(#${id}met)" stroke="#475569" stroke-width="2"/>
  <circle cx="200" cy="130" r="78" fill="#3F4856"/>
  ${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(200 + Math.cos(a) * 83).toFixed(1)}" cy="${(130 + Math.sin(a) * 83).toFixed(1)}" r="2.6" fill="#CBD5E1" stroke="#475569" stroke-width=".8"/>`; }).join("")}
  <g clip-path="url(#${id}port)">
    <rect x="128" y="58" width="144" height="144" fill="#02040E"/>${stars(30, 144, 70, 3).replace(/cx="/g, 'transform="translate(128 58)" cx="')}
    <circle cx="200" cy="330" r="190" fill="url(#${id}earth)"/>
    <circle cx="200" cy="330" r="190" fill="none" stroke="#7DD3FC" stroke-width="6" opacity=".55"/>
    <circle cx="200" cy="330" r="196" fill="none" stroke="#38BDF8" stroke-width="5" opacity=".2"/>
    <path d="M150 70 Q170 62 190 64" stroke="#fff" stroke-width="4" fill="none" opacity=".25" stroke-linecap="round"/>
  </g>
  <!-- Haltegriffe -->
  <rect x="22" y="150" width="9" height="120" rx="4.5" fill="#FACC15" stroke="#A16207" transform="skewY(18)"/>
  <rect x="369" y="150" width="9" height="120" rx="4.5" fill="#FACC15" stroke="#A16207" transform="translate(0 -125) skewY(-18) translate(0 125)"/>
  <rect x="120" y="236" width="160" height="8" rx="4" fill="#FACC15" stroke="#A16207"/>
  <!-- Schlafsack links -->
  <g transform="translate(14 230) skewY(16)"><rect x="0" y="0" width="44" height="150" rx="12" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/><rect x="4" y="8" width="36" height="28" rx="9" fill="#1D4ED8"/><path d="M0 60 H44 M0 100 H44" stroke="#1E3A8A" stroke-width="3"/></g>
  <!-- Laptop rechts -->
  <g transform="translate(344 250) skewY(-16)"><rect x="0" y="0" width="44" height="34" rx="3" fill="#1F2937" stroke="#111827" stroke-width="1.5"/><rect x="3" y="3" width="38" height="26" fill="#0B1B3A"/><path d="M6 22 l7 -8 6 5 8 -10 9 6" stroke="#4ADE80" stroke-width="1.4" fill="none"/><path d="M14 34 L8 64" stroke="#111827" stroke-width="2.5"/></g>
  <!-- Stofftaschen -->
  <rect x="90" y="380" width="70" height="44" rx="8" fill="#F5F1E6" stroke="#A8A29E"/><rect x="100" y="390" width="34" height="10" rx="2" fill="#93C5FD"/>
  <rect x="244" y="372" width="76" height="52" rx="8" fill="#EDE7D8" stroke="#A8A29E"/><rect x="254" y="382" width="30" height="10" rx="2" fill="#FCA5A5"/>
  <path d="M70 300 Q110 312 92 360" stroke="#334155" stroke-width="3" fill="none"/><path d="M330 300 Q300 320 318 360" stroke="#334155" stroke-width="3" fill="none"/>
</svg>`;
  }

  /* ---------- Hologramm-Symbole (Helm-Display) ---------- */
  function holoStation() {
    const id = "hs" + (++uid), C = "#5EEAD4";
    const panel = (x, y, w, h, d) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C}" fill-opacity=".14" stroke="${C}" stroke-width="1.4"/>
      ${[1, 2].map(i => `<line x1="${x + w * i / 3}" y1="${y}" x2="${x + w * i / 3}" y2="${y + h}" stroke="${C}" stroke-width=".7" opacity=".7"/>`).join("")}${[1, 2, 3].map(i => `<line x1="${x}" y1="${y + h * i / 4}" x2="${x + w}" y2="${y + h * i / 4}" stroke="${C}" stroke-width=".6" opacity=".5"/>`).join("")}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C}" opacity="0"><animate attributeName="opacity" values="0;.35;0" dur="3s" begin="${d}s" repeatCount="indefinite"/></rect></g>`;
    return `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" class="holo-ic">
  <defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C}" stop-opacity="0"/><stop offset=".5" stop-color="#CFFFF8" stop-opacity=".9"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></linearGradient>
    <filter id="${id}g"><feGaussianBlur stdDeviation="1.3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g filter="url(#${id}g)">
    <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="4s" repeatCount="indefinite"/>
    ${panel(6, 10, 24, 22, 0)}${panel(6, 48, 24, 22, .7)}${panel(90, 10, 24, 22, 1.4)}${panel(90, 48, 24, 22, 2.1)}
    <line x1="18" y1="32" x2="18" y2="48" stroke="${C}" stroke-width="1.4"/><line x1="102" y1="32" x2="102" y2="48" stroke="${C}" stroke-width="1.4"/>
    <rect x="6" y="37" width="108" height="6" fill="none" stroke="${C}" stroke-width="1.4"/>
    <path d="M10 37 l6 6 M16 37 l6 6 M22 37 l6 6 M28 37 l6 6 M86 37 l6 6 M92 37 l6 6 M98 37 l6 6 M104 37 l6 6" stroke="${C}" stroke-width=".7" opacity=".7"/>
    <rect x="36" y="43" width="20" height="11" rx="3" fill="${C}" fill-opacity=".12" stroke="${C}" stroke-width="1.3"/><rect x="64" y="43" width="20" height="11" rx="3" fill="${C}" fill-opacity=".12" stroke="${C}" stroke-width="1.3"/>
    <rect x="53" y="40" width="14" height="24" rx="4" fill="${C}" fill-opacity=".12" stroke="${C}" stroke-width="1.3"/>
    <path d="M55 64 L65 64 L67 70 L53 70Z" fill="${C}" fill-opacity=".25" stroke="${C}" stroke-width="1.2"/>
    <path d="M55 30 L65 30 L63 22 Q60 19 57 22Z" fill="${C}" fill-opacity=".15" stroke="${C}" stroke-width="1.2"/><line x1="60" y1="30" x2="60" y2="37" stroke="${C}" stroke-width="1.3"/>
    <circle cx="4" cy="40" r="1.8" fill="#FF6B6B"><animate attributeName="opacity" values="1;.1;1" dur="1.2s" repeatCount="indefinite"/></circle>
    <circle cx="116" cy="40" r="1.8" fill="#4ADE80"><animate attributeName="opacity" values="1;.1;1" dur="1.2s" begin=".6s" repeatCount="indefinite"/></circle>
    </g>
    <rect x="0" y="0" width="14" height="80" fill="url(#${id}b)" opacity=".8"><animate attributeName="x" values="-14;120;-14" dur="3.6s" repeatCount="indefinite"/></rect>
  </g>
</svg>`;
  }
  function holoMoon() {
    const id = "hm" + (++uid), C = "#5EEAD4";
    return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" class="holo-ic">
  <defs><clipPath id="${id}c"><circle cx="40" cy="44" r="24"/></clipPath>
    <filter id="${id}g"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g filter="url(#${id}g)">
    <circle cx="40" cy="44" r="24" fill="none" stroke="${C}" stroke-width="1" opacity=".6"><animate attributeName="r" values="24;36" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="40" cy="44" r="24" fill="${C}" fill-opacity=".1" stroke="${C}" stroke-width="1.6"/>
    <g clip-path="url(#${id}c)" stroke="${C}" fill="none" stroke-width=".8" opacity=".8">
      <ellipse cx="40" cy="44" rx="24" ry="8"/><ellipse cx="40" cy="44" rx="24" ry="17"/><line x1="16" y1="44" x2="64" y2="44"/>
      <ellipse cx="40" cy="44" rx="16" ry="24"><animate attributeName="rx" values="24;0;24" dur="6s" repeatCount="indefinite"/></ellipse>
      <ellipse cx="40" cy="44" rx="8" ry="24"><animate attributeName="rx" values="8;24;0;8" keyTimes="0;.33;.66;1" dur="6s" repeatCount="indefinite"/></ellipse>
      <circle cx="31" cy="50" r="4" fill="${C}" fill-opacity=".2"/><circle cx="48" cy="54" r="2.6" fill="${C}" fill-opacity=".2"/><circle cx="46" cy="38" r="2" fill="${C}" fill-opacity=".2"/>
    </g>
    <path d="M30 22 Q30 13 40 13 Q50 13 50 22Z" fill="${C}" fill-opacity=".2" stroke="${C}" stroke-width="1.4"/><line x1="28" y1="22" x2="52" y2="22" stroke="${C}" stroke-width="1.6"/>
    <circle cx="36" cy="18" r="1.4" fill="${C}"/><circle cx="41" cy="16.5" r="1.4" fill="${C}"/><circle cx="46" cy="18" r="1.4" fill="${C}"/>
    <line x1="50" y1="22" x2="50" y2="7" stroke="${C}" stroke-width="1.2"/><path d="M50 7 l8 2.5 -8 2.5Z" fill="#FF6B6B"><animate attributeName="d" values="M50 7 l8 2.5 -8 2.5Z;M50 7 l7 3.5 -7 1.5Z;M50 7 l8 2.5 -8 2.5Z" dur="1.6s" repeatCount="indefinite"/></path>
    <ellipse cx="40" cy="44" rx="36" ry="10" fill="none" stroke="${C}" stroke-width=".8" stroke-dasharray="2 3" opacity=".6" transform="rotate(-15 40 44)"/>
    <circle r="2.6" fill="#CFFFF8"><animateMotion dur="4.5s" repeatCount="indefinite" path="M4 53.3 A36 10 -15 1 0 76 34.7 A36 10 -15 1 0 4 53.3"/></circle>
  </g>
</svg>`;
  }


  /* ---------- Bauplan (Blaupause) für den Ausbau ----------
     AL_STATION.blueprint({ mods: [ids gebaut], sel, className, mods_info: [[id,name,price,icon]] })
     Freie Anbauplätze: data-slot="id" */
  function blueprint(o) {
    o = o || {}; const id = "bp" + (++uid), M = new Set(o.mods || []), info = {}; (o.info || []).forEach(m => info[m[0]] = m);
    const L = "#E0F2FE", L2 = "rgba(224,242,254,.55)";
    const ln = (d, w, op) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w || 1.6}" opacity="${op || 1}"/>`;
    const box = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="rgba(224,242,254,.05)" stroke="${L}" stroke-width="1.8"/>`;
    const wingBP = (x, y, w, h) => `${box(x, y, w / 2 - 4, h)}${box(x + w / 2 + 4, y, w / 2 - 4, h)}${Array.from({ length: Math.floor(h / 22) }, (_, i) => ln(`M${x} ${y + 22 * (i + 1)} H${x + w / 2 - 4} M${x + w / 2 + 4} ${y + 22 * (i + 1)} H${x + w}`, .8, .5)).join("")}${ln(`M${x + w / 2} ${y - 4} V${y + h + 4}`, 3)}`;
    const modH = (x, y, w, h) => `${box(x, y, w, h, h * .18)}${Array.from({ length: 6 }, (_, i) => ln(`M${x + w * (i + 1) / 7} ${y + 3} V${y + h - 3}`, .8, .45)).join("")}`;
    /* Anbauplätze: Form, Etikett-Position */
    const SL = {
      antenne: { d: `M497 262 V226 M470 214 Q500 250 530 214 Z M500 230 V200`, lx: 690, ly: 150 },
      solar: { d: `M410 112 h36 v140 h-36Z M454 112 h36 v140 h-36Z M710 112 h36 v140 h-36Z M754 112 h36 v140 h-36Z`, lx: 600, ly: 84 },
      garten: { d: `M452 378 h16 v30 h-16Z M400 404 h130 v48 h-130Z`, lx: 330, ly: 520 },
      obs: { d: `M868 330 h34 v34 h-34Z M880 330 L940 262 L956 276 L896 344Z`, lx: 1040, ly: 230 },
      dock: { d: `M760 376 h20 v40 h-20Z M730 416 L810 416 L824 440 Q840 470 800 476 L740 476 Q700 470 716 440Z`, lx: 720, ly: 580 }
    };
    const slots = Object.entries(SL).map(([k, s]) => {
      const m = info[k] || [k, k, 0, "•"], own = M.has(k), sel = o.sel === k, cx = { antenne: 500, solar: 600, garten: 465, obs: 912, dock: 770 }[k], cy = { antenne: 226, solar: 182, garten: 428, obs: 300, dock: 446 }[k];
      const txt = own ? `✓ ${m[1]}` : `${m[3]} ${m[1]} · ${m[2]} ⭐`, w = txt.length * 10.5 + 40;
      return `<g class="bp-slot${own ? " own" : ""}${sel ? " sel" : ""}" data-slot="${k}">
        <path d="${s.d}" fill="${own ? "rgba(224,242,254,.12)" : "rgba(253,224,71,.06)"}" stroke="${own ? L : "#FDE047"}" stroke-width="${own ? 1.8 : 2.2}" ${own ? "" : `stroke-dasharray="7 5"`}>${own ? "" : `<animate attributeName="stroke-dashoffset" values="0;24" dur="1.6s" repeatCount="indefinite"/>`}</path>
        <line x1="${cx}" y1="${cy}" x2="${s.lx}" y2="${s.ly}" stroke="${own ? L2 : "#FDE047"}" stroke-width="1.2" stroke-dasharray="3 4"/>
        ${own ? "" : `<circle cx="${cx}" cy="${cy}" r="15" fill="#0B3B7A" stroke="#FDE047" stroke-width="2.5"/><path d="M${cx - 7} ${cy} H${cx + 7} M${cx} ${cy - 7} V${cy + 7}" stroke="#FDE047" stroke-width="3"/>`}
        <rect x="${s.lx - w / 2}" y="${s.ly - 20}" width="${w}" height="40" rx="${own ? 4 : 20}" fill="${sel ? "#FDE047" : "#0B3B7A"}" stroke="${own ? L : "#FDE047"}" stroke-width="2"/>
        <text x="${s.lx}" y="${s.ly + 7}" font-size="18" font-weight="800" text-anchor="middle" fill="${sel ? "#0B2550" : own ? L : "#FEF9C3"}">${txt}</text>
        <rect x="${Math.min(cx, s.lx - w / 2) - 10}" y="${Math.min(cy, s.ly - 20) - 10}" width="${Math.abs(cx - s.lx) + w / 2 + 30}" height="${Math.abs(cy - s.ly) + 50}" fill="transparent"/></g>`;
    }).join("");
    const nm = String(o.className || "Unsere Klasse").replace(/[<&>"]/g, "").slice(0, 22);
    return `<svg viewBox="0 0 1200 680" xmlns="http://www.w3.org/2000/svg" font-family="Atkinson Hyperlegible, Bricolage Grotesque, sans-serif" class="bp-scene">
  <defs><pattern id="${id}g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#7DB4F0" stroke-width=".5" opacity=".35"/></pattern>
    <pattern id="${id}G" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0 H0 V100" fill="none" stroke="#9CC8F7" stroke-width="1" opacity=".45"/></pattern>
    <radialGradient id="${id}bg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1E5BB8"/><stop offset="1" stop-color="#0A2E6B"/></radialGradient></defs>
  <rect width="1200" height="680" fill="url(#${id}bg)"/><rect width="1200" height="680" fill="url(#${id}g)"/><rect width="1200" height="680" fill="url(#${id}G)"/>
  <rect x="12" y="12" width="1176" height="656" fill="none" stroke="${L2}" stroke-width="2"/>
  <g>
    ${wingBP(120, 70, 120, 175)}${wingBP(120, 300, 120, 175)}${wingBP(960, 70, 120, 175)}${wingBP(960, 300, 120, 175)}
    ${box(110, 262, 980, 26)}${Array.from({ length: 49 }, (_, i) => ln(`M${110 + i * 20} 262 L${130 + i * 20} 288`, .8, .55)).join("")}
    ${ln("M360 288 L420 288 L440 420 L380 420Z")}${ln("M840 288 L780 288 L760 420 L820 420Z")}${ln("M588 288 h24 v26 h-24Z")}
    ${modH(350, 316, 210, 62)}${modH(640, 316, 210, 62)}
    ${box(562, 306, 76, 150, 14)}${ln("M572 456 L628 456 L640 476 L626 500 L574 500 L560 476Z")}${ln("M600 462 V492 M580 462 L600 477 L620 462 M580 492 L600 477 L620 492", 1, .6)}
    ${ln("M590 214 h20 v48 h-20Z M574 214 L626 214 L616 168 Q600 156 584 168Z")}
    <text x="455" y="352" font-size="17" font-weight="700" text-anchor="middle" fill="${L}">Quartier</text>
    <text x="745" y="352" font-size="17" font-weight="700" text-anchor="middle" fill="${L}">Logbuch</text>
    <text x="600" y="428" font-size="14" font-weight="700" text-anchor="middle" fill="${L}" transform="rotate(-90 600 400)">Missionen</text>
  </g>
  <!-- Masslinien -->
  ${ln("M110 630 H1090 M110 620 V640 M1090 620 V640", 1.2, .8)}<path d="M110 630 l12 -5 v10Z M1090 630 l-12 -5 v10Z" fill="${L}"/>
  <rect x="540" y="618" width="120" height="24" fill="#123F86"/><text x="600" y="636" font-size="15" text-anchor="middle" fill="${L}" font-family="ui-monospace, Menlo, monospace">109 m</text>
  <!-- Schriftfeld -->
  <g transform="translate(905 568)"><rect width="270" height="86" fill="#0E3878" stroke="${L}" stroke-width="1.5"/><path d="M0 30 H270 M150 30 V86" stroke="${L}" stroke-width="1"/>
    <text x="12" y="21" font-size="14" font-weight="800" fill="${L}" font-family="ui-monospace, Menlo, monospace" letter-spacing="1.5">BAUPLAN · RAUMSTATION</text>
    <text x="12" y="52" font-size="12" fill="${L2}" font-family="ui-monospace, Menlo, monospace">KLASSE</text><text x="12" y="74" font-size="15" font-weight="700" fill="${L}">${nm}</text>
    <text x="162" y="52" font-size="12" fill="${L2}" font-family="ui-monospace, Menlo, monospace">MODULE</text><text x="162" y="74" font-size="15" font-weight="700" fill="${L}">${M.size} / ${Object.keys(SL).length}</text></g>
  ${slots}
</svg>`;
  }

  /* ---------- Innenansicht eines Moduls (16:9) ----------
     kind: "missions" | "log" | "quarters" – die Bildschirme/Schränke füllt app.js mit HTML (gleiche Masse wie INT_SCREENS) */
  const INT_SCREENS = {
    missions: { x: 300, y: 92, w: 1000, h: 410 },
    log: { x: 300, y: 92, w: 1000, h: 548 },
    quarters: { x: 770, y: 92, w: 560, h: 590 },
    zentrale: { x: 340, y: 150, w: 920, h: 390 }
  };
  /* ---------- Missionszentrum (Kuppel von innen, wie der Treffpunkt im 3D-Modell) ----------
     place: "mond" (Fenster zeigen Mondlandschaft + Erde) oder "station" (Fenster zeigen die Erde von oben) */
  function zentrale(place) {
    const id = "zc" + (++uid), S = INT_SCREENS.zentrale, L = [-.5, .75, .45];
    const mix = (a, b, k) => { const A = parseInt(a.slice(1), 16), Bc = parseInt(b.slice(1), 16), c = sh => Math.round(((A >> sh) & 255) + ((((Bc >> sh) & 255) - ((A >> sh) & 255)) * k)); return `rgb(${c(16)},${c(8)},${c(0)})`; };
    /* Kuppel-Dreiecke: Ringe (Breiten) × Segmente, von unten gesehen */
    const K = 6, N = 16, P = (t, u) => { const a = 1180 * Math.pow(Math.sin(t * Math.PI / 2), .85), yc = 40 + 560 * t, sg = 150 * t; return [800 + a * u, yc - sg * (1 - u * u)]; };
    let tri = "";
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) {
      const t0 = k / K, t1 = (k + 1) / K, u0 = -1 + 2 * i / N, u1 = -1 + 2 * (i + 1) / N, um = (u0 + u1) / 2;
      const a = P(t0, u0), b = P(t0, u1), c = P(t1, u1), d = P(t1, u0);
      const lit = .55 + .35 * (-um * L[0]) + .25 * (1 - t0) - .25 * Math.abs(um) * t0;
      const f1 = mix("#5B6676", "#EEF2F7", Math.max(0, Math.min(1, lit))), f2 = mix("#5B6676", "#EEF2F7", Math.max(0, Math.min(1, lit - .1)));
      const dg = (i + k) % 2;
      tri += dg ? `<path d="M${a} L${b} L${c}Z" fill="${f1}"/><path d="M${a} L${c} L${d}Z" fill="${f2}"/>` : `<path d="M${a} L${b} L${d}Z" fill="${f1}"/><path d="M${b} L${c} L${d}Z" fill="${f2}"/>`;
      tri += `<path d="M${a} L${b} L${c} L${d}Z M${dg ? a : b} L${dg ? c : d}" fill="none" stroke="#7C8796" stroke-width="2.2"/>`;
    }
    const win = (x0, flip) => { const pts = [[x0, 330], [x0 + 250 * flip, 300], [x0 + 250 * flip, 560], [x0, 600]];
      const clip = `<clipPath id="${id}w${flip > 0 ? "l" : "r"}"><path d="M${pts.map(p => p.join(" ")).join(" L")}Z"/></clipPath>`;
      const cx = x0 + 125 * flip;
      const view = place === "station"
        ? `<rect x="${Math.min(x0, x0 + 250 * flip)}" y="280" width="250" height="340" fill="#01030B"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${cx - 110 + (i * 53) % 220}" cy="${300 + (i * 37) % 120}" r="${1 + i % 2}" fill="#fff" opacity=".8"/>`).join("")}<circle cx="${cx}" cy="${760}" r="300" fill="url(#${id}earth)"/><circle cx="${cx}" cy="760" r="300" fill="none" stroke="#7DD3FC" stroke-width="10" opacity=".5"/>`
        : `<rect x="${Math.min(x0, x0 + 250 * flip)}" y="280" width="250" height="340" fill="#01030B"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${cx - 110 + (i * 53) % 220}" cy="${300 + (i * 37) % 150}" r="${1 + i % 2}" fill="#fff" opacity=".8"/>`).join("")}
           ${flip > 0 ? `<circle cx="${cx + 30}" cy="390" r="44" fill="url(#${id}earth)"/><circle cx="${cx + 30}" cy="390" r="44" fill="url(#${id}night)"/>` : `<g transform="translate(${cx - 20} 520)"><rect x="-7" y="-80" width="14" height="80" fill="#E5E7EB"/><path d="M-7 -80 Q0 -100 7 -80Z" fill="#DC2626"/><rect x="-22" y="-96" width="4" height="96" fill="#DC2626"/></g>`}
           <path d="M${x0} 500 Q${cx} 470 ${x0 + 250 * flip} 490 L${x0 + 250 * flip} 620 L${x0} 620Z" fill="#8C877F"/><ellipse cx="${cx + 20 * flip}" cy="540" rx="40" ry="9" fill="#5B5752"/>`;
      return `${clip}<g clip-path="url(#${id}w${flip > 0 ? "l" : "r"})">${view}</g><path d="M${pts.map(p => p.join(" ")).join(" L")}Z" fill="url(#${id}glass)" stroke="#4B5563" stroke-width="14" stroke-linejoin="round"/>
        <path d="M${x0 + 125 * flip} ${315} L${x0 + 125 * flip} ${580}" stroke="#4B5563" stroke-width="8"/>`; };
    const scr = `<rect x="${S.x - 6}" y="${S.y + 14}" width="${S.w + 28}" height="${S.h + 28}" rx="12" fill="#000" opacity=".4" filter="url(#${id}sh)"/>
      <rect x="${S.x - 18}" y="${S.y - 18}" width="${S.w + 36}" height="${S.h + 36}" rx="14" fill="#374151" stroke="#111827" stroke-width="3"/>
      <rect x="${S.x - 22}" y="${S.y - 22}" width="${S.w + 44}" height="${S.h + 44}" rx="16" fill="none" stroke="#5EEAD4" stroke-width="3" opacity=".8"/>
      <rect x="${S.x - 30}" y="${S.y - 30}" width="${S.w + 60}" height="${S.h + 60}" rx="20" fill="none" stroke="#5EEAD4" stroke-width="14" opacity=".12" filter="url(#${id}bl)"/>
      <rect x="${S.x - 4}" y="${S.y - 4}" width="${S.w + 8}" height="${S.h + 8}" rx="4" fill="#020B14"/>`;
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" class="int-bg">
  <defs>${defs(id)}${window.AL_FX ? window.AL_FX.defs(id) : ""}
    <filter id="${id}bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
    <linearGradient id="${id}floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2733"/><stop offset="1" stop-color="#0B0F16"/></linearGradient>
    <linearGradient id="${id}desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CBD2DB"/><stop offset=".3" stop-color="#8A94A3"/><stop offset="1" stop-color="#374151"/></linearGradient>
    <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0F7FF" stop-opacity=".18"/><stop offset=".5" stop-color="#7DD3FC" stop-opacity=".04"/><stop offset="1" stop-color="#0EA5E9" stop-opacity=".12"/></linearGradient>
    <radialGradient id="${id}sky" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ECFEFF"/><stop offset=".35" stop-color="#5EEAD4" stop-opacity=".8"/><stop offset="1" stop-color="#5EEAD4" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <radialGradient id="${id}holo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5EEAD4" stop-opacity=".55"/><stop offset="1" stop-color="#5EEAD4" stop-opacity="0"/></radialGradient>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="600" height="300" x="0" y="250"><image href="tex/2k_earth_daymap.jpg" width="600" height="300" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-600 0" dur="120s" repeatCount="indefinite"/></pattern>
    <linearGradient id="${id}night" x1="0" y1="0" x2="1" y2="0"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".85"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="#0B1220"/>
  ${tri}
  <ellipse cx="800" cy="58" rx="120" ry="34" fill="url(#${id}sky)"/><ellipse cx="800" cy="52" rx="70" ry="18" fill="#ECFEFF" opacity=".9"/>
  ${win(30, 1)}${win(1570, -1)}
  <path d="M-20 612 Q800 520 1620 612" stroke="#5EEAD4" stroke-width="6" fill="none"/><path d="M-20 612 Q800 520 1620 612" stroke="#5EEAD4" stroke-width="22" fill="none" opacity=".18" filter="url(#${id}bl)"/>
  <path d="M-20 612 Q800 520 1620 612 L1620 900 L-20 900Z" fill="url(#${id}floor)"/>
  <ellipse cx="800" cy="790" rx="640" ry="92" fill="none" stroke="#5EEAD4" stroke-width="4" opacity=".55"/><ellipse cx="800" cy="790" rx="460" ry="64" fill="none" stroke="#5EEAD4" stroke-width="2" opacity=".35"/>
  ${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<line x1="800" y1="790" x2="${(800 + Math.cos(a) * 640).toFixed(0)}" y2="${(790 + Math.sin(a) * 92).toFixed(0)}" stroke="#334155" stroke-width="2" opacity=".6"/>`; }).join("")}
  ${scr}
  <g filter="url(#${id}v3s)"><path d="M300 585 Q800 560 1300 585 L1340 640 Q800 612 260 640Z" fill="url(#${id}desk)" stroke="#475569" stroke-width="2"/><path d="M260 640 Q800 612 1340 640 L1340 662 Q800 634 260 662Z" fill="#1F2937"/></g>
  ${[420, 610, 800, 990, 1180].map((x, i) => `<path d="M${x - 70} ${598 - (i === 2 ? 8 : Math.abs(i - 2) * -2)} L${x + 70} ${598 - (i === 2 ? 8 : Math.abs(i - 2) * -2)} L${x + 76} ${624} L${x - 76} 624Z" fill="#111827"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${x - 60 + k * 21}" y="607" width="14" height="7" rx="1.5" fill="${["#A855F7", "#3B82F6", "#EF4444", "#5EEAD4", "#F59E0B", "#E2E8F0"][(k + i) % 6]}" opacity=".9">${k === i % 6 ? `<animate attributeName="opacity" values=".9;.2;.9" dur="1.${i + 2}s" repeatCount="indefinite"/>` : ""}</rect>`).join("")}`).join("")}
  <rect width="1600" height="900" fill="url(#${id}grain)" opacity=".35"/>
  <rect width="1600" height="900" fill="url(#${id}vig)"/>
</svg>`;
  }
  /* ---------- Innenraum eines Wohn-/Labormoduls: Blick durch den weissen Zylinder (wie aussen: Goldringe, türkise Lichtbänder) ---------- */
  function tube(kind) {
    const id = "tb" + (++uid), S = INT_SCREENS[kind], VX = 800, VY = 420, TAU = Math.PI * 2;
    const zs = [1, 1.28, 1.65, 2.15, 2.8, 3.7, 4.9, 6.4], R0 = 1080, rr = z => R0 / z, N = 16;
    const P = (z, a) => [VX + Math.cos(a) * rr(z), VY + Math.sin(a) * rr(z) * .92];
    const mix = (k) => { const c0 = [120, 130, 146], c1 = [244, 247, 250], v = c0.map((c, i) => Math.round(c + (c1[i] - c) * Math.max(0, Math.min(1, k)))); return `rgb(${v})`; };
    let wall = "";
    for (let i = zs.length - 2; i >= 0; i--) for (let j = 0; j < N; j++) {
      const a0 = j / N * TAU, a1 = (j + 1) / N * TAU, am = (a0 + a1) / 2, A = P(zs[i], a0), B = P(zs[i], a1), C = P(zs[i + 1], a1), D = P(zs[i + 1], a0);
      const lit = .55 - .35 * Math.sin(am) - .15 * Math.cos(am) - i * .045;
      wall += `<path d="M${A} L${B} L${C} L${D}Z" fill="${mix(lit)}" stroke="#9AA4B2" stroke-width="1.5"/>`;
      if ((i + j) % 3 === 0 && i < 5) { const ce = P((zs[i] + zs[i + 1]) / 2, am), r = rr(zs[i]) * .035; wall += `<circle cx="${ce[0].toFixed(1)}" cy="${ce[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#CBD5E1" stroke="#64748B"/>`; }
    }
    const rings = zs.slice(0, -1).map((z, i) => `<ellipse cx="${VX}" cy="${VY}" rx="${rr(z).toFixed(1)}" ry="${(rr(z) * .92).toFixed(1)}" fill="none" stroke="url(#${id}goldr)" stroke-width="${(rr(z) * .028).toFixed(1)}"/>`).reverse().join("");
    const strip = a => { const n = P(zs[0], a), f = P(zs[zs.length - 1], a); return `<path d="M${n} L${f}" stroke="#5EEAD4" stroke-width="16" opacity=".22" filter="url(#${id}bl)"/><path d="M${n} L${f}" stroke="#5EEAD4" stroke-width="6" stroke-linecap="round"/>`; };
    const port = (z, a) => { const c = P(z, a), r = rr(z) * .13; return `<g><ellipse cx="${c[0]}" cy="${c[1]}" rx="${r * 1.25}" ry="${r * 1.25}" fill="url(#${id}gold)"/><clipPath id="${id}p${z}${a.toFixed(1)}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="${r}" ry="${r}"/></clipPath>
      <g clip-path="url(#${id}p${z}${a.toFixed(1)})"><rect x="${c[0] - r}" y="${c[1] - r}" width="${2 * r}" height="${2 * r}" fill="#01030B"/><circle cx="${c[0] + r * .3}" cy="${c[1] + r * 1.4}" r="${r * 1.3}" fill="url(#${id}earth)"/><circle cx="${c[0] - r * .4}" cy="${c[1] - r * .4}" r="1.6" fill="#fff"/></g>
      <ellipse cx="${c[0] - r * .3}" cy="${c[1] - r * .35}" rx="${r * .35}" ry="${r * .18}" fill="#fff" opacity=".25"/></g>`; };
    /* Boden (Gitterrost) im unteren Teil */
    const fl = [P(zs[0], Math.PI * .22), P(zs[0], Math.PI * .78), P(zs[zs.length - 1], Math.PI * .78), P(zs[zs.length - 1], Math.PI * .22)];
    const floor = `<path d="M${fl[0]} L${fl[1]} L${fl[2]} L${fl[3]}Z" fill="url(#${id}floor)"/>${Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = P(zs[0], Math.PI * (.22 + .56 * u)), b = P(zs[zs.length - 1], Math.PI * (.22 + .56 * u)); return `<path d="M${a} L${b}" stroke="#334155" stroke-width="2"/>`; }).join("")}${zs.slice(1, -1).map(z => { const a = P(z, Math.PI * .22), b = P(z, Math.PI * .78); return `<path d="M${a} L${b}" stroke="#334155" stroke-width="2"/>`; }).join("")}<path d="M${fl[0]} L${fl[3]} M${fl[1]} L${fl[2]}" stroke="#FACC15" stroke-width="5"/>`;
    const far = rr(zs[zs.length - 1]), hatch = `<ellipse cx="${VX}" cy="${VY}" rx="${far}" ry="${far * .92}" fill="#1F2937"/><ellipse cx="${VX}" cy="${VY}" rx="${far * .78}" ry="${far * .72}" fill="url(#${id}hat)" stroke="#5EEAD4" stroke-width="3"/><rect x="${VX - far * .1}" y="${VY - far * .04}" width="${far * .2}" height="${far * .08}" rx="4" fill="#FACC15"/>`;
    let deco = "";
    if (kind === "quarters") deco = `<g transform="translate(70 230) skewY(8)"><rect width="140" height="330" rx="40" fill="url(#${id}bag)" stroke="#312E81" stroke-width="4"/><rect x="18" y="26" width="104" height="70" rx="30" fill="#E0E7FF" opacity=".9"/><path d="M20 130 H120 M20 200 H120 M20 270 H120" stroke="#3730A3" stroke-width="3"/></g>
      <g transform="translate(250 600) skewY(-10)"><rect width="150" height="70" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/><rect x="12" y="12" width="56" height="44" rx="4" fill="#0F766E"/><rect x="80" y="12" width="56" height="44" rx="4" fill="#FACC15"/></g>`;
    if (kind === "log") deco = `<g transform="translate(60 560) skewY(10)"><rect width="200" height="120" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/><rect x="16" y="16" width="168" height="70" rx="5" fill="#0B1B3A"/><path d="M30 70 l25 -22 18 10 28 -30 20 12 30 -18" stroke="#5EEAD4" stroke-width="4" fill="none"/></g>
      <g transform="translate(1340 560) skewY(-10)"><rect width="200" height="120" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="3"/><circle cx="60" cy="58" r="30" fill="#1F2937" stroke="#5EEAD4" stroke-width="4"/><circle cx="140" cy="58" r="30" fill="#1F2937" stroke="#C084FC" stroke-width="4"/></g>`;
    const scr = S ? `<rect x="${S.x - 6}" y="${S.y + 14}" width="${S.w + 28}" height="${S.h + 28}" rx="12" fill="#000" opacity=".4" filter="url(#${id}sh)"/>
      <rect x="${S.x - 18}" y="${S.y - 18}" width="${S.w + 36}" height="${S.h + 36}" rx="14" fill="#374151" stroke="#111827" stroke-width="3"/>
      <rect x="${S.x - 22}" y="${S.y - 22}" width="${S.w + 44}" height="${S.h + 44}" rx="16" fill="none" stroke="#5EEAD4" stroke-width="3" opacity=".85"/>
      <rect x="${S.x - 30}" y="${S.y - 30}" width="${S.w + 60}" height="${S.h + 60}" rx="20" fill="none" stroke="#5EEAD4" stroke-width="14" opacity=".12" filter="url(#${id}bl)"/>
      <rect x="${S.x - 4}" y="${S.y - 4}" width="${S.w + 8}" height="${S.h + 8}" rx="4" fill="#020B14"/>` : "";
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" class="int-bg">
  <defs>${defs(id)}${window.AL_FX ? window.AL_FX.defs(id) : ""}
    <filter id="${id}bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
    <linearGradient id="${id}floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3B4452"/><stop offset="1" stop-color="#6B7482"/></linearGradient>
    <linearGradient id="${id}goldr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A"/><stop offset=".5" stop-color="#D9A441"/><stop offset="1" stop-color="#8A5A1C"/></linearGradient>
    <radialGradient id="${id}hat" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#E5E9EF"/><stop offset="1" stop-color="#7C8796"/></radialGradient>
    <linearGradient id="${id}bag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366F1"/><stop offset="1" stop-color="#312E81"/></linearGradient>
    <radialGradient id="${id}vig" cx=".5" cy=".47" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <pattern id="${id}earth" patternUnits="objectBoundingBox" width="2" height="1"><image href="tex/2k_earth_daymap.jpg" width="400" height="200" preserveAspectRatio="none"/></pattern>
  </defs>
  <rect width="1600" height="900" fill="#5B6472"/>
  ${wall}${floor}${hatch}
  ${port(1.28, Math.PI * .95)}${port(2.15, Math.PI * 1.05)}${port(1.28, Math.PI * .05)}${port(2.15, -Math.PI * .05)}
  ${rings}${strip(-Math.PI * .5 - .5)}${strip(-Math.PI * .5 + .5)}
  ${deco}${scr}
  <rect width="1600" height="900" fill="url(#${id}grain)" opacity=".35"/>
  <rect width="1600" height="900" fill="url(#${id}vig)"/>
</svg>`;
  }
  function interior(kind, place) {
    if (kind === "zentrale") return zentrale(place);
    if (kind === "quarters" || kind === "log") return tube(kind);
    const id = "in" + (++uid), S = INT_SCREENS[kind];
    const bw = [250, 70, 1350, 700];               // Rückwand
    const lw = (u, v) => { const x = u * bw[0], t = u * bw[1], b = 900 - u * (900 - bw[3]); return [x, t + v * (b - t)]; };
    const rw = (u, v) => { const [x, y] = lw(u, v); return [1600 - x, y]; };
    const quad = (f, u0, u1, v0, v1) => { const a = f(u0, v0), b = f(u1, v0), c = f(u1, v1), d = f(u0, v1); return `M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${d[0]} ${d[1]}Z`; };
    const racks = f => [[.04, .34], [.38, .68], [.72, .96]].map(([u0, u1], i) => [[.07, .44], [.52, .9]].map(([v0, v1], j) => `<path d="${quad(f, u0, u1, v0, v1)}" fill="url(#${id}rack)" stroke="#8792A2" stroke-width="2" filter="url(#${id}v3s)"/>
        <path d="${quad(f, u0 + .03, u0 + .12, v0 + .05, v0 + .12)}" fill="${["#1F2937", "#334155", "#0F766E"][(i + j) % 3]}"/>
        <path d="${quad(f, u1 - .1, u1 - .03, v1 - .14, v1 - .06)}" fill="#F5F1E6" stroke="#B9B2A3"/>
        ${(i + j) % 2 ? `<path d="${quad(f, u0 + .15, u0 + .2, v0 + .06, v0 + .1)}" fill="#22C55E"><animate attributeName="opacity" values="1;.25;1" dur="${1.4 + i * .3}s" repeatCount="indefinite"/></path>` : ""}`).join("")).join("") +
      `<path d="${quad(f, .02, .98, .47, .49)}" fill="#FACC15" stroke="#A16207" filter="url(#${id}v3f)"/>`;
    const scr = S ? `<rect x="${S.x - 6}" y="${S.y + 12}" width="${S.w + 28}" height="${S.h + 28}" rx="10" fill="#000" opacity=".35" filter="url(#${id}sh)"/><rect x="${S.x - 14}" y="${S.y - 14}" width="${S.w + 28}" height="${S.h + 28}" rx="10" fill="#4B5563" stroke="#1F2937" stroke-width="3" filter="url(#${id}v3s)"/><rect x="${S.x - 4}" y="${S.y - 4}" width="${S.w + 8}" height="${S.h + 8}" rx="4" fill="#020B14"/>` : "";
    let deco = "";
    if (kind === "missions") deco = `
      <path d="M240 620 L1400 620 L1380 650 L220 650Z" fill="#000" opacity=".35" filter="url(#${id}sh)"/><g filter="url(#${id}v3s)"><path d="M260 540 L1340 540 L1380 600 L220 600Z" fill="url(#${id}desk)" stroke="#475569" stroke-width="2"/><rect x="220" y="600" width="1160" height="22" fill="#374151"/></g>
      ${[380, 600, 820, 1040, 1220].map((x, i) => `<path d="M${x - 70} ${556} L${x + 70} 556 L${x + 78} 584 L${x - 78} 584Z" fill="#1F2937"/>${Array.from({ length: 6 }, (_, k) => `<rect x="${x - 60 + k * 21}" y="562" width="14" height="7" rx="1.5" fill="${["#22C55E", "#38BDF8", "#F59E0B", "#E2E8F0", "#EF4444", "#A78BFA"][(k + i) % 6]}" opacity=".85">${k === i % 6 ? `<animate attributeName="opacity" values=".9;.2;.9" dur="1.${i + 2}s" repeatCount="indefinite"/>` : ""}</rect>`).join("")}`).join("")}
      <circle cx="160" cy="240" r="62" fill="url(#${id}met)" stroke="#475569" stroke-width="2" transform="matrix(.55 .12 0 1 30 -10)"/><circle cx="160" cy="240" r="50" fill="url(#${id}earth)" transform="matrix(.55 .12 0 1 30 -10)"/>
      <circle cx="1440" cy="240" r="62" fill="url(#${id}met)" stroke="#475569" stroke-width="2" transform="matrix(.55 -.12 0 1 618 182)"/><circle cx="1440" cy="240" r="50" fill="#02040E" transform="matrix(.55 -.12 0 1 618 182)"/>`;
    if (kind === "log") deco = `
      <g transform="translate(70 560)"><rect x="0" y="0" width="120" height="90" rx="6" fill="url(#${id}met)" stroke="#475569" transform="skewY(14)"/><rect x="12" y="14" width="96" height="56" rx="4" fill="rgba(180,230,255,.35)" stroke="#94A3B8" transform="skewY(14)"/>${[0, 1, 2].map(i => `<path d="M${30 + i * 28} ${88 + i * 7} q-6 -18 0 -30 q6 12 0 30" fill="#22C55E" transform="skewY(14)"/>`).join("")}</g>
      <g transform="translate(1410 520)"><rect x="0" y="0" width="120" height="130" rx="6" fill="url(#${id}met)" stroke="#475569" transform="skewY(-14)"/><circle cx="40" cy="${60 + 0}" r="16" fill="#1F2937" stroke="#64748B" stroke-width="3" transform="skewY(-14)"/><circle cx="82" cy="60" r="16" fill="#1F2937" stroke="#64748B" stroke-width="3" transform="skewY(-14)"/><text x="60" y="112" font-size="14" text-anchor="middle" fill="#334155" font-weight="700" transform="skewY(-14)">PROBEN</text></g>`;
    if (kind === "quarters") deco = `
      <circle cx="500" cy="300" r="170" fill="url(#${id}met)" stroke="#475569" stroke-width="3" filter="url(#${id}v3s)"/><circle cx="500" cy="300" r="150" fill="#2D3440"/>
      ${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${(500 + Math.cos(a) * 160).toFixed(1)}" cy="${(300 + Math.sin(a) * 160).toFixed(1)}" r="5" fill="#CBD5E1" stroke="#475569"/>`; }).join("")}
      <clipPath id="${id}pc"><circle cx="500" cy="300" r="140"/></clipPath>
      <g clip-path="url(#${id}pc)"><rect x="360" y="160" width="280" height="280" fill="#02040E"/><circle cx="500" cy="700" r="380" fill="url(#${id}earth2)"/><circle cx="500" cy="700" r="380" fill="none" stroke="#7DD3FC" stroke-width="10" opacity=".5"/><path d="M400 210 Q440 190 480 194" stroke="#fff" stroke-width="7" fill="none" opacity=".2" stroke-linecap="round"/></g>
      <g transform="translate(36 300)"><path d="M0 0 L120 40 L120 330 L0 340Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="3"/><path d="M10 14 L110 46 L110 110 L10 86Z" fill="#1D4ED8"/><path d="M0 160 L120 180 M0 250 L120 260" stroke="#1E3A8A" stroke-width="5"/></g>
      <g transform="translate(1460 330)"><path d="M0 40 L110 0 L110 70 L0 100Z" fill="#1F2937"/><path d="M8 46 L102 12 L102 62 L8 92Z" fill="#0B1B3A"/><path d="M20 80 l20 -18 14 8 22 -26 18 8" stroke="#4ADE80" stroke-width="3" fill="none"/></g>`;
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" class="int-bg">
  <defs>${defs(id)}${window.AL_FX ? window.AL_FX.defs(id) : ""}
    <linearGradient id="${id}ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".12" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
    <linearGradient id="${id}aoX" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".08" stop-color="#000" stop-opacity="0"/><stop offset=".92" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7CED8"/><stop offset=".45" stop-color="#E9EDF2"/><stop offset="1" stop-color="#B8C0CB"/></linearGradient>
    <linearGradient id="${id}sideL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E7886"/><stop offset="1" stop-color="#BCC4CF"/></linearGradient>
    <linearGradient id="${id}sideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#6E7886"/><stop offset="1" stop-color="#BCC4CF"/></linearGradient>
    <linearGradient id="${id}ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7D8695"/><stop offset="1" stop-color="#C9D0D9"/></linearGradient>
    <linearGradient id="${id}floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5F6875"/><stop offset="1" stop-color="#A9B1BC"/></linearGradient>
    <linearGradient id="${id}rack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF1F5"/><stop offset="1" stop-color="#C3CAD4"/></linearGradient>
    <linearGradient id="${id}desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9CA3AF"/><stop offset="1" stop-color="#4B5563"/></linearGradient>
    <radialGradient id="${id}vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="400" height="200" x="80" y="160"><image href="tex/2k_earth_daymap.jpg" width="400" height="200" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-400 0" dur="80s" repeatCount="indefinite"/></pattern>
    <pattern id="${id}earth2" patternUnits="userSpaceOnUse" width="1520" height="760" x="120" y="320"><image href="tex/2k_earth_daymap.jpg" width="1520" height="760" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-1520 0" dur="200s" repeatCount="indefinite"/></pattern>
  </defs>
  <rect x="${bw[0]}" y="${bw[1]}" width="${bw[2] - bw[0]}" height="${bw[3] - bw[1]}" fill="url(#${id}wall)"/>
  ${[0, 1, 2, 3, 4].map(i => `<line x1="${bw[0]}" y1="${bw[1] + i * 158}" x2="${bw[2]}" y2="${bw[1] + i * 158}" stroke="#A3ACB8" stroke-width="2"/>`).join("")}${[1, 2, 3].map(i => `<line x1="${bw[0] + i * 275}" y1="${bw[1]}" x2="${bw[0] + i * 275}" y2="${bw[3]}" stroke="#A3ACB8" stroke-width="2"/>`).join("")}
  <path d="M0 0 L1600 0 L1350 70 L250 70Z" fill="url(#${id}ceil)"/>
  <path d="M520 18 L1080 18 L1060 40 L540 40Z" fill="#FFFFFF"/><path d="M380 40 L1220 40 L1350 300 L250 300Z" fill="#FFFBEB" opacity=".12"/>
  <path d="M0 900 L1600 900 L1350 700 L250 700Z" fill="url(#${id}floor)"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="${250 + i * 137.5}" y1="700" x2="${i * 200}" y2="900" stroke="#4B5563" stroke-width="2" opacity=".5"/>`).join("")}<path d="M120 800 L1480 800" stroke="#4B5563" stroke-width="2" opacity=".4"/>
  <path d="M0 0 L250 70 L250 700 L0 900Z" fill="url(#${id}sideL)"/><path d="M1600 0 L1350 70 L1350 700 L1600 900Z" fill="url(#${id}sideR)"/>
  <rect x="${bw[0]}" y="${bw[1]}" width="${bw[2] - bw[0]}" height="${bw[3] - bw[1]}" fill="url(#${id}ao)"/><rect x="${bw[0]}" y="${bw[1]}" width="${bw[2] - bw[0]}" height="${bw[3] - bw[1]}" fill="url(#${id}aoX)"/>
  ${racks(lw)}${racks(rw)}
  ${scr}${deco}
  <rect width="1600" height="900" fill="url(#${id}grain)" opacity=".5"/>
  <rect width="1600" height="900" fill="url(#${id}vig)"/>
</svg>`;
  }

  window.AL_STATION = { scene, icon, room, holoStation, holoMoon, blueprint, interior, INT_SCREENS };
})();
