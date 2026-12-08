/* =====================================================================
   Astrolab · Mondbasis der Klasse (SVG-Szene)
   AL_MOON.scene({ built, unlocked: Set(ids), present: [{avatar, first_name}], className, sel })
   Klickbare Module: data-mod="treff|garten|obs|werk|rampe"
   ===================================================================== */
(function () {
  let uid = 0;
  function stars(n, seed) { let x = seed, s = ""; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) { const z = r(); s += `<circle cx="${(r() * 1200).toFixed(1)}" cy="${(r() * 330).toFixed(1)}" r="${(z * 1.3 + .3).toFixed(2)}" fill="#fff" opacity="${(.3 + z * .6).toFixed(2)}"/>`; } return s; }
  const POS = { treff: [600, 438], garten: [330, 470], obs: [868, 462], werk: [128, 500], rampe: [1070, 505] };

  function scene(o) {
    o = o || {}; const id = "mn" + (++uid), U = o.unlocked || new Set(), built = !!o.built;
    const nm = String(o.className || "Unsere Klasse").replace(/[<&>"]/g, "").slice(0, 24);
    const on = k => built && (k === "treff" || U.has(k));
    const tag = (k, txt, ic, dy) => { const [x, y] = POS[k]; const ok = on(k); return `<g class="tag${ok ? "" : " locked"}" data-mod="${k}"><rect x="${x - (txt.length * 6.6 + 26)}" y="${y + dy - 24}" width="${txt.length * 13.2 + 52}" height="48" rx="24" fill="${ok ? "rgba(10,16,52,.9)" : "rgba(30,30,40,.8)"}" stroke="${ok ? "#FFD54A" : "#6B7280"}" stroke-width="2.5"/><text x="${x}" y="${y + dy + 8}" font-size="22" font-weight="800" text-anchor="middle" fill="${ok ? "#FFE58A" : "#CBD5E1"}">${ok ? ic : "🔒"} ${txt}</text></g>`; };
    const ghost = (k, w, h) => { const [x, y] = POS[k]; return `<g class="mod ghost" data-mod="${k}"><path d="M${x - w / 2} ${y} Q${x - w / 2} ${y - h} ${x} ${y - h} Q${x + w / 2} ${y - h} ${x + w / 2} ${y}Z" fill="rgba(148,163,184,.08)" stroke="#94A3B8" stroke-width="2" stroke-dasharray="7 6"/></g>`; };
    const dome = (x, y, w, h, extra) => `<path d="M${x - w / 2} ${y} Q${x - w / 2} ${y - h * 1.05} ${x} ${y - h} Q${x + w / 2} ${y - h * 1.05} ${x + w / 2} ${y}Z" fill="url(#${id}dome)" stroke="#475569" stroke-width="2"/>${extra || ""}<rect x="${x - w / 2 - 6}" y="${y - 8}" width="${w + 12}" height="12" rx="4" fill="url(#${id}met)" stroke="#334155"/>`;
    const tube = (x1, x2, y) => `<rect x="${Math.min(x1, x2)}" y="${y - 14}" width="${Math.abs(x2 - x1)}" height="20" rx="8" fill="url(#${id}tube)" stroke="#475569" stroke-width="1.4"/>${Array.from({ length: Math.floor(Math.abs(x2 - x1) / 22) }, (_, i) => `<line x1="${Math.min(x1, x2) + 11 + i * 22}" y1="${y - 13}" x2="${Math.min(x1, x2) + 11 + i * 22}" y2="${y + 5}" stroke="#7C8796" opacity=".6"/>`).join("")}`;
    let mods = "";
    if (!built) {
      const [x, y] = POS.treff;
      mods += ghost("treff", 250, 150) + `<g data-mod="treff" class="mod">
        <path d="M${x - 70} ${y} L${x - 50} ${y - 40} L${x + 50} ${y - 40} L${x + 70} ${y}" stroke="#9CA3AF" stroke-width="5" fill="none"/>
        <rect x="${x - 55}" y="${y - 95}" width="110" height="58" rx="8" fill="url(#${id}gold)" stroke="#78350F"/><rect x="${x - 40}" y="${y - 125}" width="80" height="32" rx="6" fill="url(#${id}dome)" stroke="#475569"/><circle cx="${x}" cy="${y - 109}" r="9" fill="#0B1E4D" stroke="#64748B" stroke-width="2"/>
        <rect x="${x + 90}" y="${y - 30}" width="40" height="30" fill="#D97706" stroke="#78350F"/><rect x="${x + 110}" y="${y - 52}" width="34" height="22" fill="#B45309" stroke="#78350F"/><rect x="${x - 140}" y="${y - 26}" width="36" height="26" fill="#D97706" stroke="#78350F"/>
        <path d="M${x - 190} ${y} L${x - 190} ${y - 150} L${x - 110} ${y - 150}" stroke="#FACC15" stroke-width="6" fill="none"/><line x1="${x - 120}" y1="${y - 150}" x2="${x - 120}" y2="${y - 105}" stroke="#94A3B8" stroke-width="2"/><rect x="${x - 132}" y="${y - 105}" width="24" height="18" fill="#9CA3AF"/>
        <g transform="translate(${x + 150} ${y - 70})"><rect x="0" y="0" width="90" height="46" rx="6" fill="#FACC15" stroke="#A16207" stroke-width="2"/><text x="45" y="30" font-size="22" text-anchor="middle">🚧</text></g></g>`;
    } else {
      const [tx, ty] = POS.treff;
      // Gänge vom Treffpunkt zu gebauten Modulen
      if (on("garten")) mods += tube(POS.garten[0] + 70, tx - 110, ty - 6);
      if (on("obs")) mods += tube(tx + 110, POS.obs[0] - 60, ty - 6);
      if (on("werk")) mods += tube(POS.werk[0] + 70, POS.garten[0] - 70, ty + 26);
      if (on("rampe")) mods += tube(POS.obs[0] + 60, POS.rampe[0] - 70, ty + 26);
      mods += `<g class="mod" data-mod="treff">${dome(tx, ty, 250, 150, `
        ${[-80, -40, 0, 40, 80].map(dx => `<ellipse cx="${tx + dx}" cy="${ty - 70 - (dx === 0 ? 12 : Math.abs(dx) === 40 ? 8 : 0)}" rx="13" ry="10" fill="url(#${id}win)" stroke="#334155" stroke-width="2"/>`).join("")}
        <path d="M${tx - 26} ${ty - 8} L${tx - 26} ${ty - 50} Q${tx} ${ty - 66} ${tx + 26} ${ty - 50} L${tx + 26} ${ty - 8}Z" fill="#334155" stroke="#1E293B" stroke-width="2"/><rect x="${tx - 22}" y="${ty - 44}" width="44" height="34" rx="4" fill="#475569"/><circle cx="${tx + 14}" cy="${ty - 26}" r="3" fill="#22C55E"/>
        <line x1="${tx + 70}" y1="${ty - 120}" x2="${tx + 70}" y2="${ty - 175}" stroke="#94A3B8" stroke-width="3"/><path d="M${tx + 70} ${ty - 175} l34 8 -34 8Z" fill="#E11D48"/><rect x="${tx + 80}" y="${ty - 173}" width="5" height="12" fill="#fff"/><rect x="${tx + 77}" y="${ty - 168.5}" width="11" height="3" fill="#fff"/>
        <rect x="${tx - 95}" y="${ty - 140}" width="190" height="24" rx="6" fill="#1E1B4B" stroke="#FFD54A" stroke-width="2"/><text x="${tx}" y="${ty - 122}" font-size="14" font-weight="800" text-anchor="middle" fill="#FFE58A">${nm}</text>`)}</g>`;
      // Gewächshaus
      { const [x, y] = POS.garten; mods += on("garten") ? `<g class="mod" data-mod="garten"><path d="M${x - 75} ${y} Q${x - 75} ${y - 105} ${x} ${y - 100} Q${x + 75} ${y - 105} ${x + 75} ${y}Z" fill="rgba(190,240,255,.28)" stroke="#CBD5E1" stroke-width="2.5"/>
          ${[-50, -25, 0, 25, 50].map((dx, i) => `<path d="M${x + dx} ${y - 8} q-8 -30 0 -44 q8 14 0 44" fill="#22C55E"/><path d="M${x + dx} ${y - 8} q14 -22 20 -26 q-4 18 -20 26" fill="#16A34A"/><circle cx="${x + dx + 4}" cy="${y - 38}" r="4" fill="${i % 2 ? "#EF4444" : "#FACC15"}"/>`).join("")}
          <path d="M${x - 75} ${y} Q${x - 75} ${y - 105} ${x} ${y - 100}" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/><path d="M${x - 40} ${y - 88} L${x - 40} ${y} M${x} ${y - 100} L${x} ${y} M${x + 40} ${y - 88} L${x + 40} ${y}" stroke="#CBD5E1" stroke-width="1.5" opacity=".6"/><rect x="${x - 81}" y="${y - 8}" width="162" height="12" rx="4" fill="url(#${id}met)" stroke="#334155"/></g>` : ghost("garten", 150, 100); }
      // Observatorium
      { const [x, y] = POS.obs; mods += on("obs") ? `<g class="mod" data-mod="obs">${dome(x, y, 120, 105, `<path d="M${x - 6} ${y - 104} L${x + 6} ${y - 104} L${x + 10} ${y - 40} L${x - 10} ${y - 40}Z" fill="#0F172A"/><path d="M${x} ${y - 70} L${x + 52} ${y - 140}" stroke="#E2E8F0" stroke-width="16" stroke-linecap="round"/><path d="M${x} ${y - 70} L${x + 52} ${y - 140}" stroke="#94A3B8" stroke-width="16" stroke-linecap="round" stroke-dasharray="2 20"/><circle cx="${x + 54}" cy="${y - 143}" r="9" fill="#0B1E4D" stroke="#64748B" stroke-width="3"/>`)}</g>` : ghost("obs", 120, 105); }
      // Werkstatt
      { const [x, y] = POS.werk; mods += on("werk") ? `<g class="mod" data-mod="werk"><rect x="${x - 75}" y="${y - 80}" width="150" height="80" rx="10" fill="url(#${id}dome)" stroke="#475569" stroke-width="2"/><rect x="${x - 40}" y="${y - 58}" width="80" height="58" fill="#334155" stroke="#1E293B" stroke-width="2"/>${[0, 1, 2, 3].map(i => `<line x1="${x - 40}" y1="${y - 44 + i * 14}" x2="${x + 40}" y2="${y - 44 + i * 14}" stroke="#475569" stroke-width="2"/>`).join("")}
          <path d="M${x + 60} ${y - 80} L${x + 60} ${y - 120} L${x + 100} ${y - 140} L${x + 115} ${y - 118}" stroke="#F59E0B" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x + 60}" cy="${y - 120}" r="6" fill="#475569"/><circle cx="${x + 100}" cy="${y - 140}" r="6" fill="#475569"/><path d="M${x + 112} ${y - 114} l8 6 M${x + 118} ${y - 120} l8 2" stroke="#475569" stroke-width="3"/>
          <circle cx="${x - 55}" cy="${y - 64}" r="5" fill="#F59E0B"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle></g>` : ghost("werk", 150, 80); }
      // Startrampe
      { const [x, y] = POS.rampe; mods += on("rampe") ? `<g class="mod" data-mod="rampe"><rect x="${x - 70}" y="${y - 14}" width="140" height="16" rx="3" fill="url(#${id}met)" stroke="#334155"/><path d="M${x - 60} ${y - 14} L${x - 60} ${y - 160} M${x - 40} ${y - 14} L${x - 40} ${y - 160}" stroke="#64748B" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${x - 60} ${y - 14 - i * 24} L${x - 40} ${y - 38 - i * 24}" stroke="#64748B" stroke-width="2"/>`).join("")}
          <g class="mrocket"><path d="M${x + 10} ${y - 14} L${x + 10} ${y - 110} Q${x + 25} ${y - 150} ${x + 40} ${y - 110} L${x + 40} ${y - 14}Z" fill="#F8FAFC" stroke="#475569" stroke-width="2"/><path d="M${x + 10} ${y - 110} Q${x + 25} ${y - 150} ${x + 40} ${y - 110}Z" fill="#E5484D"/><path d="M${x + 10} ${y - 40} L${x - 4} ${y - 14} L${x + 10} ${y - 20}Z M${x + 40} ${y - 40} L${x + 54} ${y - 14} L${x + 40} ${y - 20}Z" fill="#E5484D"/><circle cx="${x + 25}" cy="${y - 85}" r="7" fill="#7DD3FC" stroke="#475569" stroke-width="2"/><path class="mflame" d="M${x + 14} ${y - 14} Q${x + 25} ${y + 30} ${x + 36} ${y - 14}Z" fill="#FFB020" opacity="0"/></g></g>` : ghost("rampe", 140, 150); }
      // Kinder, die gerade da sind
      const P = (o.present || []).slice(0, 8);
      mods += P.map((k, i) => { const x = tx - 210 + (i % 4) * 34 + (i >= 4 ? 300 : 0), y = ty + 22; return `<svg x="${x}" y="${y - 60}" width="40" height="64" viewBox="0 0 200 320">${window.AL_ASTRO.svg(k.avatar || { model: "m", skin: 1 }, (k.avatar || {}).outfit || {}, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")}</svg><text x="${x + 20}" y="${y + 16}" font-size="11" font-weight="700" text-anchor="middle" fill="#E2E8F0">${String(k.first_name).replace(/[<&>"]/g, "")}</text>`; }).join("");
    }
    return `<svg viewBox="0 0 1200 640" xmlns="http://www.w3.org/2000/svg" font-family="Bricolage Grotesque, Atkinson Hyperlegible, sans-serif" class="moon-scene">
  <defs>
    <linearGradient id="${id}ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A3A3A8"/><stop offset=".35" stop-color="#7C7C83"/><stop offset="1" stop-color="#3F3F46"/></linearGradient>
    <linearGradient id="${id}dome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E2E8F0"/><stop offset="1" stop-color="#8B95A5"/></linearGradient>
    <linearGradient id="${id}met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset=".5" stop-color="#94A3B8"/><stop offset="1" stop-color="#475569"/></linearGradient>
    <linearGradient id="${id}tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1F5F9"/><stop offset=".6" stop-color="#CBD5E1"/><stop offset="1" stop-color="#7C8796"/></linearGradient>
    <linearGradient id="${id}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#92400E"/><stop offset=".4" stop-color="#F59E0B"/><stop offset=".6" stop-color="#FDE68A"/><stop offset="1" stop-color="#B45309"/></linearGradient>
    <radialGradient id="${id}win" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".6" stop-color="#F59E0B"/><stop offset="1" stop-color="#78350F"/></radialGradient>
    <radialGradient id="${id}crat" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#52525B"/><stop offset=".8" stop-color="#71717A"/><stop offset="1" stop-color="#A1A1AA"/></radialGradient>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="280" height="140" x="910" y="50"><image href="tex/2k_earth_daymap.jpg" width="280" height="140" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-280 0" dur="120s" repeatCount="indefinite"/></pattern>
    <linearGradient id="${id}night" x1="0" y1="0" x2="1" y2="0"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".85"/></linearGradient>
  </defs>
  <rect width="1200" height="640" fill="#02030A"/>${stars(140, 11)}
  <circle cx="980" cy="120" r="80" fill="#3B82F6" opacity=".15"/>
  <circle cx="980" cy="120" r="70" fill="url(#${id}earth)"/><circle cx="980" cy="120" r="70" fill="url(#${id}night)"/><circle cx="980" cy="120" r="71" fill="none" stroke="#7DD3FC" stroke-width="3" opacity=".6"/>
  <path d="M0 360 Q300 330 600 345 Q900 360 1200 335 L1200 640 L0 640Z" fill="url(#${id}ground)"/>
  <path d="M0 360 Q300 330 600 345 Q900 360 1200 335" stroke="#D4D4D8" stroke-width="2" fill="none" opacity=".6"/>
  ${[[90, 420, 60, 14], [460, 560, 80, 18], [760, 590, 110, 22], [1120, 430, 50, 12], [250, 600, 50, 12], [980, 580, 70, 15], [700, 380, 40, 8]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}crat)"/><path d="M${x - rx} ${y} Q${x} ${y + ry * 1.4} ${x + rx} ${y}" stroke="#D4D4D8" stroke-width="2" fill="none" opacity=".5"/>`).join("")}
  ${[[200, 380], [520, 395], [940, 400], [60, 520], [1150, 560]].map(([x, y]) => `<path d="M${x} ${y} l10 -8 12 2 6 8Z" fill="#6B7280"/>`).join("")}
  ${mods}
  ${tag("treff", "Treffpunkt", "🏠", 50)}${tag("garten", "Gewächshaus", "🌱", 30)}${tag("obs", "Observatorium", "🔭", 30)}${tag("werk", "Werkstatt", "🛠️", 30)}${tag("rampe", "Startrampe", "🚀", 30)}
</svg>`;
  }
  window.AL_MOON = { scene };
})();
