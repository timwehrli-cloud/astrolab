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
    <linearGradient id="${id}mod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D1DC"/><stop offset=".18" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#E5E9EF"/><stop offset=".8" stop-color="#9AA5B4"/><stop offset="1" stop-color="#5E6878"/></linearGradient>
    <linearGradient id="${id}modv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9D1DC"/><stop offset=".22" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E5E9EF"/><stop offset=".82" stop-color="#9AA5B4"/><stop offset="1" stop-color="#5E6878"/></linearGradient>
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

  /* ---------- Übersicht ---------- */
  function scene(o) {
    o = o || {}; const id = "st" + (++uid), M = new Set(o.mods || []), st = o.stages || 0, nm = String(o.className || "Unsere Klasse").replace(/[<&>"]/g, "").slice(0, 22);
    const tag = (x, y, lx, ly, txt, icon, tab) => `<g class="tag" data-tab="${tab}"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="#FFD54A" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="${x}" cy="${y}" r="4" fill="#FFD54A"/>
      <rect x="${lx - 92}" y="${ly - 21}" width="184" height="42" rx="21" fill="rgba(10,16,52,.88)" stroke="#FFD54A" stroke-width="2"/><text x="${lx}" y="${ly + 6}" font-size="18" font-weight="800" text-anchor="middle" fill="#FFE58A">${icon} ${txt}</text></g>`;
    return `<svg viewBox="0 0 1200 680" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Bricolage Grotesque, Atkinson Hyperlegible, sans-serif" class="st-scene">
  <defs>${defs(id)}
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="2400" height="1200" x="0" y="560"><image href="tex/2k_earth_daymap.jpg" width="2400" height="1200" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-2400 0" dur="240s" repeatCount="indefinite"/></pattern>
    <radialGradient id="${id}atm" cx=".5" cy=".5" r=".5"><stop offset=".93" stop-color="#60A5FA" stop-opacity="0"/><stop offset=".965" stop-color="#7DD3FC" stop-opacity=".9"/><stop offset="1" stop-color="#1E3A8A" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}night" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#020617" stop-opacity=".85"/><stop offset=".45" stop-color="#020617" stop-opacity="0"/><stop offset="1" stop-color="#020617" stop-opacity=".35"/></linearGradient>
    <clipPath id="${id}ec"><circle cx="600" cy="1660" r="1100"/></clipPath>
  </defs>
  <rect width="1200" height="680" fill="#02040E"/>${stars(160, 1200, 560, 7)}
  <g clip-path="url(#${id}ec)"><rect x="-500" y="540" width="2200" height="1200" fill="url(#${id}earth)"/><rect x="-500" y="540" width="2200" height="1200" fill="url(#${id}night)"/></g>
  <circle cx="600" cy="1660" r="1135" fill="url(#${id}atm)"/>
  <g class="st-float">
    ${st >= 3 ? `<g class="cls-part"><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="#475569" stroke-width="22"/><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="url(#${id}met)" stroke-width="18"/><ellipse cx="600" cy="330" rx="330" ry="70" fill="none" stroke="#FDE68A" stroke-width="2" stroke-dasharray="6 26" opacity=".8"><animate attributeName="stroke-dashoffset" values="0;-64" dur="3s" repeatCount="indefinite"/></ellipse><path d="M600 260 V312 M600 348 V400 M300 330 H350 M850 330 H900" stroke="url(#${id}met)" stroke-width="5"/></g>` : ""}
    ${st >= 2 ? `<g class="cls-part" transform="translate(740 70) rotate(-24)"><rect x="0" y="0" width="120" height="34" rx="6" fill="url(#${id}mod)" stroke="#475569"/><rect x="110" y="-3" width="22" height="40" rx="4" fill="#1F2937"/><circle cx="132" cy="17" r="14" fill="#0B1E4D" stroke="#64748B" stroke-width="3"/><rect x="18" y="-26" width="80" height="20" fill="url(#${id}sol)" stroke="#0F1A44"/><rect x="18" y="-26" width="80" height="20" fill="url(#${id}cell)"/><rect x="18" y="40" width="80" height="20" fill="url(#${id}sol)" stroke="#0F1A44"/><rect x="18" y="40" width="80" height="20" fill="url(#${id}cell)"/><rect x="10" y="10" width="30" height="14" rx="2" fill="url(#${id}gold)"/></g>` : ""}
    ${M.has("solar") ? wing(id, 410, 112, 80, 140, false) + wing(id, 710, 112, 80, 140, false) : ""}
    <!-- hintere Solarflügel -->
    ${wing(id, 120, 70, 120, 175, false)}${wing(id, 120, 300, 120, 175, true)}
    ${wing(id, 960, 70, 120, 175, false)}${wing(id, 960, 300, 120, 175, true)}
    <!-- Gitterträger -->
    <rect x="110" y="262" width="980" height="26" fill="url(#${id}met)" stroke="#334155" stroke-width="1.2"/><rect x="110" y="262" width="980" height="26" fill="url(#${id}lat)" opacity=".7"/>
    <rect x="300" y="256" width="14" height="38" fill="#475569"/><rect x="886" y="256" width="14" height="38" fill="#475569"/>
    <!-- Kühlpaneele -->
    <path d="M360 288 L420 288 L440 420 L380 420Z" fill="url(#${id}rad)" stroke="#64748B"/><path d="M380 300 L428 300 M384 330 L432 330 M388 360 L436 360 M392 390 L438 390" stroke="#94A3B8"/>
    <path d="M840 288 L780 288 L760 420 L820 420Z" fill="url(#${id}rad)" stroke="#64748B"/><path d="M820 300 L772 300 M816 330 L768 330 M812 360 L764 360 M808 390 L762 390" stroke="#94A3B8"/>
    <!-- Verbindung Träger–Module -->
    <rect x="588" y="288" width="24" height="26" fill="url(#${id}met)" stroke="#334155"/>
    <!-- Logbuch: Labormodul rechts -->
    <g class="mod" data-tab="log">${moduleH(id, 640, 316, 210, 62, 7)}<rect x="852" y="326" width="18" height="42" rx="5" fill="url(#${id}met)" stroke="#334155"/>
      <rect x="700" y="372" width="40" height="18" rx="2" fill="#334155"/><rect x="706" y="376" width="28" height="10" fill="#1E293B"/></g>
    <!-- Quartier: Wohnmodul links -->
    <g class="mod" data-tab="quarters">${moduleH(id, 350, 316, 210, 62, 7)}<rect x="330" y="326" width="22" height="42" rx="5" fill="url(#${id}met)" stroke="#334155"/>
      <circle cx="420" cy="347" r="9" fill="url(#${id}win)" stroke="#334155" stroke-width="2"/><circle cx="470" cy="347" r="9" fill="url(#${id}win)" stroke="#334155" stroke-width="2"/></g>
    <!-- Missionskontrolle: Knoten mit Kuppel -->
    <g class="mod" data-tab="missions">
      ${moduleV(id, 562, 306, 76, 150, 5)}
      <rect x="556" y="306" width="88" height="80" rx="16" fill="url(#${id}mod)" stroke="#475569" stroke-width="1.2"/>
      <circle cx="600" cy="346" r="14" fill="#334155" stroke="#1E293B" stroke-width="2"/><circle cx="600" cy="346" r="9" fill="url(#${id}win)"/>
      <path d="M572 456 L628 456 L640 476 L626 500 L574 500 L560 476Z" fill="url(#${id}met)" stroke="#334155" stroke-width="1.4"/>
      <path d="M580 462 L620 462 L630 477 L620 492 L580 492 L570 477Z" fill="url(#${id}win)" stroke="#1E293B" stroke-width="2"/>
      <path d="M600 462 V492 M580 462 L600 477 L620 462 M580 492 L600 477 L620 492" stroke="#1E293B" stroke-width="1.6"/>
      <circle cx="590" cy="470" r="3" fill="#fff" opacity=".6"/>
    </g>
    ${M.has("garten") ? `<g><rect x="452" y="378" width="16" height="30" fill="url(#${id}met)" stroke="#334155"/><rect x="400" y="404" width="130" height="48" rx="20" fill="rgba(190,240,255,.35)" stroke="#94A3B8" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${416 + i * 24} 446 q-4 -16 0 -24 q4 8 0 24" fill="#22C55E"/><path d="M${416 + i * 24} 446 q8 -12 12 -16 q-2 10 -12 16" fill="#16A34A"/><circle cx="${420 + i * 24}" cy="430" r="2.4" fill="${i % 2 ? "#EF4444" : "#FACC15"}"/>`).join("")}<rect x="400" y="404" width="130" height="48" rx="20" fill="none" stroke="#E2E8F0" stroke-width="1.5"/><path d="M412 414 Q440 408 470 410" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/></g>` : ""}
    ${M.has("obs") ? `<g><rect x="868" y="330" width="34" height="34" rx="6" fill="url(#${id}mod)" stroke="#475569"/><path d="M880 330 L940 262 L956 276 L896 344Z" fill="url(#${id}mod)" stroke="#475569" stroke-width="1.3"/><circle cx="948" cy="269" r="11" fill="#0B1E4D" stroke="#64748B" stroke-width="3"/><circle cx="945" cy="266" r="3" fill="#7DD3FC" opacity=".8"/></g>` : ""}
    ${M.has("dock") ? `<g><rect x="760" y="376" width="20" height="40" fill="url(#${id}met)" stroke="#334155"/><path d="M730 416 L810 416 L824 440 Q840 470 800 476 L740 476 Q700 470 716 440Z" fill="#F8FAFC" stroke="#475569" stroke-width="1.4"/><path d="M716 456 L700 470 L716 476Z M824 456 L840 470 L824 476Z" fill="#334155"/><rect x="736" y="474" width="68" height="8" rx="3" fill="#1F2937"/><circle cx="770" cy="438" r="7" fill="url(#${id}win)" stroke="#334155" stroke-width="2"/><path d="M740 482 L800 482 L790 500 L750 500Z" fill="#FFB020" opacity=".35"><animate attributeName="opacity" values=".15;.45;.15" dur=".4s" repeatCount="indefinite"/></path></g>` : ""}
    ${M.has("antenne") ? `<g><rect x="497" y="226" width="6" height="36" fill="url(#${id}met)"/><path d="M470 214 Q500 250 530 214Z" fill="url(#${id}mod)" stroke="#475569" stroke-width="1.4"/><line x1="500" y1="230" x2="500" y2="200" stroke="#64748B" stroke-width="2"/><circle cx="500" cy="198" r="3" fill="#F43F5E"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle><path d="M512 190 q8 8 0 16 M518 184 q14 14 0 28" stroke="#7DD3FC" stroke-width="1.6" fill="none" opacity=".8"><animate attributeName="opacity" values="0;.9;0" dur="2s" repeatCount="indefinite"/></path></g>` : ""}
    ${st >= 1 ? `<g class="cls-part"><rect x="640" y="232" width="190" height="28" rx="5" fill="#1E1B4B" stroke="#FFD54A" stroke-width="2"/><text x="735" y="251" font-size="15" font-weight="800" text-anchor="middle" fill="#FFE58A">🚩 ${nm}</text><line x1="680" y1="260" x2="680" y2="262" stroke="#94A3B8" stroke-width="3"/><line x1="790" y1="260" x2="790" y2="262" stroke="#94A3B8" stroke-width="3"/></g>` : ""}
    <!-- angedockte Kapsel oben -->
    <rect x="590" y="214" width="20" height="48" fill="url(#${id}met)" stroke="#334155"/>
    <path d="M574 214 L626 214 L616 168 Q600 156 584 168Z" fill="#F8FAFC" stroke="#475569" stroke-width="1.2"/><rect x="574" y="208" width="52" height="8" fill="#1F2937"/>
    <circle cx="600" cy="186" r="5" fill="#0F172A" stroke="#64748B"/>
    <!-- Lichter -->
    <circle cx="112" cy="275" r="3" fill="#EF4444"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
    <circle cx="1088" cy="275" r="3" fill="#22C55E"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" begin=".8s" repeatCount="indefinite"/></circle>
  </g>
  ${st >= 4 ? `<g class="cls-part" transform="translate(150 470)"><animateTransform attributeName="transform" type="translate" values="150 470;170 462;150 470" dur="8s" repeatCount="indefinite"/><path d="M0 30 L150 16 Q190 22 196 34 Q190 46 150 52 L0 38Z" fill="#F1F5F9" stroke="#475569" stroke-width="1.5"/><path d="M40 30 L80 0 L110 20 L104 30Z M40 38 L80 68 L110 48 L104 38Z" fill="#CBD5E1" stroke="#475569"/><path d="M150 18 Q186 24 194 34 L150 34Z" fill="#1F2937"/><rect x="60" y="28" width="70" height="4" fill="#3B82F6"/><path d="M0 26 L-26 34 L0 42Z" fill="#FFB020"><animate attributeName="d" values="M0 26 L-26 34 L0 42Z;M0 25 L-40 34 L0 43Z;M0 26 L-26 34 L0 42Z" dur=".25s" repeatCount="indefinite"/></path></g>` : ""}
  ${tag(450, 316, 300, 200, "Quartier", "🛏️", "quarters")}
  ${tag(612, 470, 430, 560, "Missionskontrolle", "🎯", "missions")}
  ${tag(745, 316, 900, 200, "Logbuch", "📖", "log")}
  <text x="600" y="660" font-size="15" text-anchor="middle" fill="#A5B0E0">Tipp auf ein Modul</text>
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

  window.AL_STATION = { scene, icon, room, holoStation, holoMoon };
})();
