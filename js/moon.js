/* =====================================================================
   Astrolab · Mondbasis der Klasse (SVG-Szene, realistisch)
   AL_MOON.scene({ built, unlocked: Set(ids), present: [{avatar, first_name}], className })
   Klickbare Module: data-mod="treff|garten|obs|werk|rampe"
   Licht kommt von links oben (tief stehende Sonne) → lange Schatten nach rechts.
   ===================================================================== */
(function () {
  let uid = 0, GRAIN = null;
  const POS = { treff: [600, 438], garten: [330, 470], obs: [868, 462], werk: [128, 500], rampe: [1070, 505] };
  const rnd = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

  /* feines Mondstaub-Korn, einmal als Bild erzeugt (schneller als ein SVG-Filter) */
  function grain() {
    if (GRAIN) return GRAIN;
    try {
      const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), im = g.createImageData(256, 256), r = rnd(7);
      for (let i = 0; i < im.data.length; i += 4) { const v = r(), d = v < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = d; im.data[i + 3] = Math.floor(Math.abs(v - .5) * 2 * 70); }
      g.putImageData(im, 0, 0); GRAIN = c.toDataURL();
    } catch (e) { GRAIN = ""; }
    return GRAIN;
  }
  function stars(n, seed) { const r = rnd(seed); let s = ""; for (let i = 0; i < n; i++) { const z = r(); s += `<circle cx="${(r() * 1200).toFixed(1)}" cy="${(r() * 330).toFixed(1)}" r="${(z * 1.2 + .25).toFixed(2)}" fill="#fff" opacity="${(.25 + z * .65).toFixed(2)}"/>`; } return s; }

  function scene(o) {
    o = o || {}; const id = "mn" + (++uid), U = o.unlocked || new Set(), built = !!o.built;
    const nm = String(o.className || "Unsere Klasse").replace(/[<&>"]/g, "").slice(0, 24);
    const on = k => built && (k === "treff" || U.has(k));
    const F = n => `url(#${id}${n})`;

    /* ---------- Bausteine ---------- */
    const shadow = (x, y, w, len, op) => `<path d="M${x - w / 2} ${y} L${x + w / 2} ${y} L${x + w / 2 + len} ${y + 10} L${x - w / 2 + len * .55} ${y + 12}Z" fill="#000" opacity="${op || .5}" filter="${F("blur")}"/>`;
    const crater = (x, y, rx) => { const ry = rx * .3; return `<g><ellipse cx="${x + rx * .35}" cy="${y + ry * .25}" rx="${rx * 1.08}" ry="${ry * 1.05}" fill="#000" opacity=".28" filter="${F("blur")}"/>
      <ellipse cx="${x}" cy="${y}" rx="${rx * 1.06}" ry="${ry * 1.18}" fill="${F("rim")}"/>
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${F("crat")}"/>
      <path d="M${x + rx * .15} ${y - ry * .96} A${rx} ${ry} 0 0 1 ${x + rx} ${y} A${rx * .82} ${ry * .7} 0 0 0 ${x + rx * .15} ${y - ry * .96}Z" fill="#C9C5BE" opacity=".55"/>
      <path d="M${x - rx * 1.06} ${y} A${rx * 1.06} ${ry * 1.18} 0 0 1 ${x} ${y - ry * 1.18}" stroke="#E4E0D8" stroke-width="1.6" fill="none" opacity=".55"/></g>`; };
    const rock = (x, y, s) => `${shadow(x + s * .3, y, s * 1.2, s * 2.2, .45)}<path d="M${x - s} ${y} L${x - s * .7} ${y - s * .8} L${x - s * .1} ${y - s * 1.1} L${x + s * .6} ${y - s * .7} L${x + s} ${y}Z" fill="#6E6A64"/><path d="M${x - s} ${y} L${x - s * .7} ${y - s * .8} L${x - s * .1} ${y - s * 1.1} L${x - s * .05} ${y}Z" fill="#A9A49C"/>`;
    /* Wall aus aufgeschüttetem Mondstaub (Schutz gegen Strahlung und Mikrometeoriten) */
    const berm = (x, y, w, h, seed) => { const r = rnd(seed || 3), n = Math.max(5, Math.round(w / 26)); let d = `M${x - w / 2} ${y + 4}`;
      for (let i = 0; i <= n; i++) { const xx = x - w / 2 + w * i / n, hh = h * (.55 + r() * .45) * Math.sin(Math.PI * (i + .5) / (n + 1)) ** .4; d += ` Q${(xx - w / n / 2).toFixed(1)} ${(y - hh - 3).toFixed(1)} ${xx.toFixed(1)} ${(y - hh * .7).toFixed(1)}`; }
      d += ` L${x + w / 2} ${y + 4}Z`;
      return `<path d="${d}" fill="${F("berm")}" filter="url(#${id}v3s)"/><path d="${d}" fill="${F("grain")}" opacity=".7"/><path d="M${x - w / 2} ${y + 4} L${x + w / 2} ${y + 4}" stroke="#2E2B28" stroke-width="3" opacity=".4"/>`; };
    const ghost = (k, w, h, label) => { const [x, y] = POS[k]; return `<g class="mod ghost" data-mod="${k}">
      <ellipse cx="${x}" cy="${y}" rx="${w / 2 + 10}" ry="14" fill="rgba(94,234,212,.08)" stroke="#5EEAD4" stroke-width="1.5" stroke-dasharray="4 5" opacity=".7"/>
      <path d="M${x - w / 2} ${y} Q${x - w / 2} ${y - h * 1.05} ${x} ${y - h} Q${x + w / 2} ${y - h * 1.05} ${x + w / 2} ${y}" fill="rgba(94,234,212,.06)" stroke="#5EEAD4" stroke-width="2" stroke-dasharray="8 6" opacity=".75"><animate attributeName="stroke-dashoffset" values="0;28" dur="2s" repeatCount="indefinite"/></path>
      <path d="M${x - w / 4} ${y} Q${x - w / 4} ${y - h * .85} ${x} ${y - h} M${x + w / 4} ${y} Q${x + w / 4} ${y - h * .85} ${x} ${y - h} M${x - w / 2 + 6} ${y - h * .45} Q${x} ${y - h * .62} ${x + w / 2 - 6} ${y - h * .45}" fill="none" stroke="#5EEAD4" stroke-width="1" opacity=".4"/>
      ${label ? `<text x="${x}" y="${y - h * .4}" font-size="15" font-weight="700" text-anchor="middle" fill="#5EEAD4" opacity=".8" font-family="ui-monospace, Menlo, monospace" letter-spacing="2">${label}</text>` : ""}</g>`; };
    /* Druckgang zwischen Modulen */
    const tube = (x1, x2, y) => { const a = Math.min(x1, x2), w = Math.abs(x2 - x1); return `${shadow(a + w / 2, y + 8, w, 30, .35)}<rect x="${a}" y="${y - 15}" width="${w}" height="22" rx="10" fill="${F("tube")}" stroke="#5B6470" stroke-width="1.2" filter="url(#${id}v3f)"/>
      ${Array.from({ length: Math.max(1, Math.floor(w / 26)) }, (_, i) => `<rect x="${a + 10 + i * 26}" y="${y - 17}" width="5" height="26" rx="2" fill="${F("met")}"/>`).join("")}
      <rect x="${a}" y="${y - 12}" width="${w}" height="4" rx="2" fill="#fff" opacity=".55"/>`; };
    /* Solarturm (wie bei den Artemis-Plänen: hohe Masten, die der Sonne folgen) */
    const solar = (x, y, h) => `${shadow(x, y, 16, h * .9, .4)}<rect x="${x - 3}" y="${y - h}" width="6" height="${h}" fill="${F("met")}"/>
      <g transform="translate(${x} ${y - h * .72}) skewY(-4)"><rect x="-46" y="-${h * .26}" width="40" height="${h * .5}" fill="${F("pv")}" stroke="#9BB0D0" stroke-width="1"/><rect x="6" y="-${h * .26}" width="40" height="${h * .5}" fill="${F("pv")}" stroke="#9BB0D0" stroke-width="1"/>
      <rect x="-46" y="-${h * .26}" width="92" height="${h * .5}" fill="${F("pvgrid")}"/><rect x="-46" y="-${h * .26}" width="40" height="5" fill="#fff" opacity=".35"/></g>
      <circle cx="${x}" cy="${y - h - 3}" r="3" fill="#EF4444"><animate attributeName="opacity" values="1;.15;1" dur="1.6s" repeatCount="indefinite"/></circle>`;
    /* Mondauto */
    const rover = (x, y) => `${shadow(x + 4, y, 70, 40, .5)}<g>
      <rect x="${x - 34}" y="${y - 24}" width="68" height="10" rx="3" fill="${F("met")}" stroke="#475569"/>
      <path d="M${x - 30} ${y - 24} L${x - 22} ${y - 40} L${x + 10} ${y - 40} L${x + 18} ${y - 24}Z" fill="${F("hab")}" stroke="#64748B"/>
      <path d="M${x - 18} ${y - 38} L${x + 4} ${y - 38} L${x + 10} ${y - 27} L${x - 22} ${y - 27}Z" fill="${F("glass")}"/>
      <line x1="${x + 22}" y1="${y - 24}" x2="${x + 30}" y2="${y - 52}" stroke="#94A3B8" stroke-width="2"/><ellipse cx="${x + 31}" cy="${y - 54}" rx="9" ry="4" fill="#E2E8F0" stroke="#64748B"/>
      ${[-24, -8, 12, 26].map(dx => `<circle cx="${x + dx}" cy="${y - 8}" r="8" fill="#1F2937" stroke="#6B7280" stroke-width="2.5"/><circle cx="${x + dx}" cy="${y - 8}" r="2.5" fill="#9CA3AF"/>`).join("")}</g>`;

    let mods = "";
    const [tx, ty] = POS.treff;
    if (!built) {
      /* ---------- Baustelle: Landefähre mit Material, Kran, Bauplan als Hologramm ---------- */
      const x = tx, y = ty;
      mods += ghost("werk", 164, 100) + ghost("garten", 156, 106) + ghost("obs", 124, 116) + ghost("rampe", 150, 160) + ghost("treff", 260, 150, "BAUPLATZ") + `<g data-mod="treff" class="mod">
        ${shadow(x + 150, y, 120, 90, .5)}
        <g transform="translate(${x + 150} ${y})">
          <path d="M-56 0 L-40 -42 M56 0 L40 -42 M-20 0 L-14 -40 M20 0 L14 -40" stroke="#A1A1AA" stroke-width="4"/><ellipse cx="-56" cy="0" rx="10" ry="3" fill="#71717A"/><ellipse cx="56" cy="0" rx="10" ry="3" fill="#71717A"/>
          <path d="M-46 -40 L46 -40 L40 -78 L-40 -78Z" fill="${F("gold")}" stroke="#78350F" stroke-width="1.5" filter="url(#${id}v3)"/><path d="M-40 -78 L-10 -78 L-16 -40 L-46 -40Z" fill="#FFF7D6" opacity=".25"/>
          <rect x="-30" y="-118" width="60" height="40" rx="6" fill="${F("hab")}" stroke="#64748B"/><rect x="-22" y="-110" width="16" height="12" rx="2" fill="${F("glass")}"/><path d="M0 -118 L0 -140" stroke="#94A3B8" stroke-width="2"/><ellipse cx="0" cy="-142" rx="12" ry="4" fill="#E2E8F0"/>
        </g>
        ${shadow(x - 150, y, 40, 140, .45)}
        <path d="M${x - 170} ${y} L${x - 170} ${y - 190} L${x - 60} ${y - 190}" stroke="#F59E0B" stroke-width="7" fill="none" stroke-linejoin="round"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${x - 176} ${y - 10 - i * 26} L${x - 164} ${y - 24 - i * 26}" stroke="#B45309" stroke-width="2"/>`).join("")}
        <line x1="${x - 70}" y1="${y - 190}" x2="${x - 70}" y2="${y - 120}" stroke="#CBD5E1" stroke-width="1.5"/><rect x="${x - 86}" y="${y - 120}" width="32" height="24" fill="${F("hab")}" stroke="#475569"/>
        ${[[-120, 28, 22], [-90, 34, 26], [95, 30, 24], [-30, 24, 20]].map(([dx, w, h]) => `${shadow(x + dx + w / 2, y + 2, w, 30, .4)}<rect x="${x + dx}" y="${y - h}" width="${w}" height="${h}" fill="#D6D3D1" stroke="#57534E"/><rect x="${x + dx}" y="${y - h}" width="${w * .4}" height="${h}" fill="#fff" opacity=".35"/><rect x="${x + dx + 3}" y="${y - h + 5}" width="${w - 6}" height="5" fill="#F59E0B"/>`).join("")}
        <circle cx="${x - 170}" cy="${y - 194}" r="4" fill="#F59E0B"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle></g>`;
    } else {
      /* Solartürme und Antenne hinter der Basis */
      mods += solar(tx - 205, ty - 70, 120) + solar(tx + 215, ty - 66, 112);
      /* Gänge vom Treffpunkt zu gebauten Modulen */
      if (on("garten")) mods += tube(POS.garten[0] + 72, tx - 118, ty - 8);
      if (on("obs")) mods += tube(tx + 118, POS.obs[0] - 58, ty - 8);
      if (on("werk")) mods += tube(POS.werk[0] + 82, POS.garten[0] - 76, ty + 30);
      if (on("rampe")) mods += tube(POS.obs[0] + 58, POS.rampe[0] - 92, ty + 30);

      /* ---------- Treffpunkt: grosses Wohnmodul mit Schutzschicht aus Mondstaub (3D-gedruckt) ---------- */
      const W = 270, H = 158;
      mods += `<g class="mod" data-mod="treff">${shadow(tx + 20, ty, W, 150, .55)}
        <path d="M${tx - W / 2} ${ty} Q${tx - W / 2} ${ty - H * 1.06} ${tx} ${ty - H} Q${tx + W / 2} ${ty - H * 1.06} ${tx + W / 2} ${ty}Z" fill="${F("shell")}" filter="url(#${id}v3s)"/>
        <clipPath id="${id}dc"><path d="M${tx - W / 2} ${ty} Q${tx - W / 2} ${ty - H * 1.06} ${tx} ${ty - H} Q${tx + W / 2} ${ty - H * 1.06} ${tx + W / 2} ${ty}Z"/></clipPath>
        <g clip-path="url(#${id}dc)">${Array.from({ length: 16 }, (_, i) => `<line x1="${tx - W / 2}" y1="${ty - 6 - i * 10}" x2="${tx + W / 2}" y2="${ty - 6 - i * 10}" stroke="#4A4540" stroke-width="1.2" opacity=".45"/><line x1="${tx - W / 2}" y1="${ty - 4.5 - i * 10}" x2="${tx + W / 2}" y2="${ty - 4.5 - i * 10}" stroke="#E7E1D6" stroke-width=".8" opacity=".3"/>`).join("")}
          <ellipse cx="${tx + W * .32}" cy="${ty - H * .35}" rx="${W * .4}" ry="${H * .9}" fill="#000" opacity=".28"/></g>
        <!-- Fensterband -->
        <path d="M${tx - 104} ${ty - 92} Q${tx} ${ty - 126} ${tx + 104} ${ty - 92} L${tx + 108} ${ty - 76} Q${tx} ${ty - 108} ${tx - 108} ${ty - 76}Z" fill="${F("hab")}" stroke="#5B6470" stroke-width="1.2" filter="url(#${id}v3f)"/>
        ${[-76, -38, 0, 38, 76].map(dx => { const yy = ty - 101 - (dx === 0 ? 11 : Math.abs(dx) === 38 ? 8 : 0); return `<rect x="${tx + dx - 11}" y="${yy - 7}" width="22" height="13" rx="5" fill="${F("win")}" stroke="#334155" stroke-width="1.5"/><rect x="${tx + dx - 8}" y="${yy - 5}" width="7" height="4" rx="2" fill="#fff" opacity=".6"/>`; }).join("")}
        <!-- Eingang (Luftschleuse) -->
        ${shadow(tx + 6, ty + 2, 80, 50, .45)}
        <path d="M${tx - 40} ${ty} L${tx - 40} ${ty - 54} Q${tx - 40} ${ty - 66} ${tx - 28} ${ty - 66} L${tx + 28} ${ty - 66} Q${tx + 40} ${ty - 66} ${tx + 40} ${ty - 54} L${tx + 40} ${ty}Z" fill="${F("hab")}" stroke="#5B6470" stroke-width="1.5" filter="url(#${id}v3)"/>
        <path d="M${tx - 40} ${ty} L${tx - 40} ${ty - 54} Q${tx - 40} ${ty - 66} ${tx - 28} ${ty - 66} L${tx - 18} ${ty - 66} L${tx - 18} ${ty}Z" fill="#fff" opacity=".5"/>
        <circle cx="${tx + 2}" cy="${ty - 32}" r="21" fill="${F("met")}" stroke="#475569" stroke-width="2"/><circle cx="${tx + 2}" cy="${ty - 32}" r="15" fill="#334155"/><circle cx="${tx + 2}" cy="${ty - 36}" r="7" fill="${F("win")}"/>
        <rect x="${tx + 26}" y="${ty - 44}" width="7" height="12" rx="2" fill="#0F172A"/><circle cx="${tx + 29.5}" cy="${ty - 40}" r="2" fill="#22C55E"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
        <rect x="${tx - 48}" y="${ty - 4}" width="96" height="8" rx="3" fill="${F("met")}"/>${berm(tx - 92, ty + 6, 90, 22, 5)}${berm(tx + 94, ty + 6, 86, 20, 9)}
        <!-- Antenne und Fahne -->
        <line x1="${tx - 30}" y1="${ty - 150}" x2="${tx - 30}" y2="${ty - 196}" stroke="#94A3B8" stroke-width="3"/><path d="M${tx - 52} ${ty - 200} Q${tx - 30} ${ty - 184} ${tx - 8} ${ty - 200}Z" fill="#F1F5F9" stroke="#64748B"/><line x1="${tx - 30}" y1="${ty - 196}" x2="${tx - 30}" y2="${ty - 212}" stroke="#94A3B8" stroke-width="2"/>
        <circle cx="${tx - 30}" cy="${ty - 214}" r="3" fill="#EF4444"><animate attributeName="opacity" values="1;.1;1" dur="1.3s" repeatCount="indefinite"/></circle>
        <line x1="${tx + 78}" y1="${ty - 118}" x2="${tx + 78}" y2="${ty - 182}" stroke="#CBD5E1" stroke-width="3"/><line x1="${tx + 78}" y1="${ty - 182}" x2="${tx + 120}" y2="${ty - 182}" stroke="#CBD5E1" stroke-width="2"/>
        <rect x="${tx + 79}" y="${ty - 181}" width="40" height="24" fill="#E11D48"/><rect x="${tx + 95}" y="${ty - 177}" width="7" height="16" fill="#fff"/><rect x="${tx + 90.5}" y="${ty - 172.5}" width="16" height="7" fill="#fff"/>
        <!-- Klassenschild als Hologramm -->
        <g transform="translate(${tx} ${ty - 238})"><rect x="-110" y="-17" width="220" height="34" fill="rgba(6,28,44,.85)" stroke="#5EEAD4" stroke-width="2"/><path d="M-110 -17 l12 0 M-110 -17 l0 12 M110 17 l-12 0 M110 17 l0 -12" stroke="#5EEAD4" stroke-width="4"/>
          <text x="0" y="7" font-size="19" font-weight="800" text-anchor="middle" fill="#CFFAF4">${nm}</text><line x1="0" y1="17" x2="0" y2="60" stroke="#5EEAD4" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/></g>
        ${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${tx - 14 + (i % 2) * 9 - i * 3}" cy="${ty + 16 + i * 9}" rx="3" ry="1.6" fill="#3F3B36" opacity=".55"/>`).join("")}
      </g>`;

      /* ---------- Gewächshaus: Glaskuppel mit Pflanzen-Lampen ---------- */
      { const [x, y] = POS.garten; mods += on("garten") ? `<g class="mod" data-mod="garten">${shadow(x + 10, y, 156, 110, .4)}
          <ellipse cx="${x}" cy="${y + 6}" rx="110" ry="18" fill="${F("led")}"/>
          <path d="M${x - 78} ${y} Q${x - 78} ${y - 112} ${x} ${y - 106} Q${x + 78} ${y - 112} ${x + 78} ${y}Z" fill="#2A0F3A"/>
          <path d="M${x - 78} ${y} Q${x - 78} ${y - 112} ${x} ${y - 106} Q${x + 78} ${y - 112} ${x + 78} ${y}Z" fill="${F("ledin")}"/>
          ${[0, 1, 2].map(r => Array.from({ length: 7 }, (_, i) => { const px = x - 60 + i * 20, py = y - 8 - r * 22; if (Math.abs(px - x) > 66 - r * 14) return ""; return `<path d="M${px} ${py} q-7 -16 0 -24 q7 8 0 24" fill="${r === 2 ? "#4ADE80" : "#22C55E"}"/><path d="M${px} ${py} q10 -10 16 -12 q-4 10 -16 12" fill="#15803D"/>${(i + r) % 3 === 0 ? `<circle cx="${px + 3}" cy="${py - 18}" r="3" fill="${r % 2 ? "#F87171" : "#FDE047"}"/>` : ""}`; }).join("") + `<rect x="${x - 70 + r * 10}" y="${y - 7 - r * 22}" width="${140 - r * 20}" height="4" fill="#57534E"/>`).join("")}
          <path d="M${x - 78} ${y} Q${x - 78} ${y - 112} ${x} ${y - 106} Q${x + 78} ${y - 112} ${x + 78} ${y}Z" fill="${F("glass")}" stroke="#E2E8F0" stroke-width="2"/>
          ${[-52, -26, 0, 26, 52].map(dx => `<path d="M${x + dx} ${y} Q${x + dx * 1.08} ${y - 100 + Math.abs(dx) * .55} ${x} ${y - 106}" stroke="#CBD5E1" stroke-width="1.3" fill="none" opacity=".75"/>`).join("")}
          ${[.3, .58, .82].map(f => `<path d="M${x - 78 * Math.sqrt(1 - f * f) - 2} ${y - 106 * f} Q${x} ${y - 106 * f - 14} ${x + 78 * Math.sqrt(1 - f * f) + 2} ${y - 106 * f}" stroke="#CBD5E1" stroke-width="1.2" fill="none" opacity=".6"/>`).join("")}
          <path d="M${x - 66} ${y - 30} Q${x - 70} ${y - 92} ${x - 20} ${y - 100}" stroke="#fff" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>
          <rect x="${x - 84}" y="${y - 7}" width="168" height="12" rx="4" fill="${F("met")}" stroke="#475569"/>${berm(x, y + 8, 178, 18, 11)}</g>` : ghost("garten", 156, 106); }

      /* ---------- Observatorium: Kuppel mit Spalt und Teleskop ---------- */
      { const [x, y] = POS.obs; mods += on("obs") ? `<g class="mod" data-mod="obs">${shadow(x + 10, y, 120, 120, .5)}
          <rect x="${x - 56}" y="${y - 50}" width="112" height="50" fill="${F("hab")}" stroke="#5B6470" stroke-width="1.5" filter="url(#${id}v3)"/><rect x="${x - 56}" y="${y - 50}" width="34" height="50" fill="#fff" opacity=".45"/>
          ${[-36, 0, 36].map(dx => `<rect x="${x + dx - 6}" y="${y - 34}" width="12" height="9" rx="2" fill="${F("win")}"/>`).join("")}
          <path d="M${x - 62} ${y - 50} Q${x - 62} ${y - 118} ${x} ${y - 116} Q${x + 62} ${y - 118} ${x + 62} ${y - 50}Z" fill="${F("met")}" stroke="#5B6470" stroke-width="1.5" filter="url(#${id}v3s)"/>
          <path d="M${x - 62} ${y - 50} Q${x - 62} ${y - 118} ${x} ${y - 116} L${x - 8} ${y - 50}Z" fill="#fff" opacity=".35"/>
          <path d="M${x + 4} ${y - 116} L${x + 22} ${y - 114} L${x + 22} ${y - 56} L${x + 4} ${y - 56}Z" fill="#0B1020"/>
          <g transform="rotate(-38 ${x + 13} ${y - 74})"><rect x="${x + 4}" y="${y - 150}" width="18" height="80" rx="3" fill="#E5E7EB" stroke="#64748B"/><rect x="${x + 2}" y="${y - 152}" width="22" height="10" rx="2" fill="#1F2937"/><rect x="${x + 4}" y="${y - 130}" width="18" height="6" fill="#3B82F6"/></g>
          <circle cx="${x - 46}" cy="${y - 56}" r="3" fill="#5EEAD4"><animate attributeName="opacity" values="1;.2;1" dur="2.4s" repeatCount="indefinite"/></circle>
          <rect x="${x - 62}" y="${y - 6}" width="124" height="10" rx="3" fill="${F("met")}" stroke="#475569"/>${berm(x, y + 6, 136, 30, 13)}</g>` : ghost("obs", 124, 116); }

      /* ---------- Werkstatt: Halle mit offenem Tor, Roboterarm, Kisten ---------- */
      { const [x, y] = POS.werk; mods += on("werk") ? `<g class="mod" data-mod="werk">${shadow(x + 14, y, 170, 120, .5)}
          <path d="M${x - 82} ${y} L${x - 82} ${y - 50} Q${x - 82} ${y - 98} ${x} ${y - 100} Q${x + 82} ${y - 98} ${x + 82} ${y - 50} L${x + 82} ${y}Z" fill="${F("shell")}" filter="url(#${id}v3s)"/>
          ${Array.from({ length: 7 }, (_, i) => `<path d="M${x - 72 + i * 24} ${y} L${x - 72 + i * 24} ${y - 60 - Math.sin(Math.PI * (i + .5) / 7) * 34}" stroke="#94A3B8" stroke-width="1.4" opacity=".6"/>`).join("")}
          <path d="M${x - 82} ${y} L${x - 82} ${y - 50} Q${x - 82} ${y - 98} ${x - 30} ${y - 99} L${x - 30} ${y}Z" fill="#fff" opacity=".4"/>
          <path d="M${x - 44} ${y} L${x - 44} ${y - 56} Q${x} ${y - 72} ${x + 44} ${y - 56} L${x + 44} ${y}Z" fill="#1E1A14"/>
          <path d="M${x - 44} ${y} L${x - 44} ${y - 56} Q${x} ${y - 72} ${x + 44} ${y - 56} L${x + 44} ${y}Z" fill="${F("warm")}"/>
          <rect x="${x - 30}" y="${y - 30}" width="26" height="30" fill="#78716C"/><rect x="${x - 26}" y="${y - 40}" width="18" height="10" fill="#A8A29E"/><path d="M${x + 8} ${y} L${x + 8} ${y - 34} L${x + 34} ${y - 34} L${x + 34} ${y}" stroke="#D6D3D1" stroke-width="3" fill="none"/><rect x="${x + 14}" y="${y - 16}" width="14" height="16" fill="#5EEAD4" opacity=".5"/>
          <ellipse cx="${x}" cy="${y + 4}" rx="60" ry="8" fill="#FBBF24" opacity=".18"/>
          <g><rect x="${x + 84}" y="${y - 12}" width="18" height="12" fill="#475569"/><path d="M${x + 93} ${y - 12} L${x + 96} ${y - 58} L${x + 116} ${y - 76} L${x + 112} ${y - 52}" stroke="#F59E0B" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x + 93} ${y - 12} L${x + 96} ${y - 58} L${x + 116} ${y - 76}" stroke="#FDE68A" stroke-width="2.5" fill="none" opacity=".6" stroke-linejoin="round"/>
            <circle cx="${x + 96}" cy="${y - 58}" r="5" fill="#334155"/><circle cx="${x + 116}" cy="${y - 76}" r="5" fill="#334155"/><path d="M${x + 108} ${y - 50} l-4 7 M${x + 115} ${y - 50} l4 7" stroke="#334155" stroke-width="3"/></g>
          ${[[-112, 20], [-96, 14]].map(([dx, s]) => `<rect x="${x + dx}" y="${y - s}" width="${s}" height="${s}" fill="#D6D3D1" stroke="#57534E"/><rect x="${x + dx}" y="${y - s}" width="${s * .4}" height="${s}" fill="#fff" opacity=".35"/>`).join("")}
          ${berm(x - 64, y + 6, 50, 24, 17)}<circle cx="${x - 62}" cy="${y - 62}" r="4" fill="#F59E0B"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle></g>` : ghost("werk", 164, 100); }

      /* ---------- Startrampe: Landeplatz mit Rakete und Turm ---------- */
      { const [x, y] = POS.rampe; mods += on("rampe") ? `<g class="mod" data-mod="rampe">
          <ellipse cx="${x}" cy="${y}" rx="96" ry="20" fill="${F("pad")}" stroke="#57534E"/><ellipse cx="${x}" cy="${y}" rx="64" ry="13" fill="none" stroke="#FACC15" stroke-width="3" stroke-dasharray="14 8" opacity=".85"/><ellipse cx="${x}" cy="${y}" rx="96" ry="20" fill="none" stroke="#000" stroke-width="5" opacity=".15"/>
          ${shadow(x - 56, y, 20, 150, .45)}<g>${Array.from({ length: 8 }, (_, i) => `<path d="M${x - 66} ${y - 4 - i * 22} L${x - 48} ${y - 26 - i * 22} M${x - 48} ${y - 4 - i * 22} L${x - 66} ${y - 26 - i * 22}" stroke="#71717A" stroke-width="1.5"/>`).join("")}<path d="M${x - 66} ${y} L${x - 66} ${y - 180} M${x - 48} ${y} L${x - 48} ${y - 180}" stroke="#A1A1AA" stroke-width="4"/><path d="M${x - 48} ${y - 130} L${x - 10} ${y - 130}" stroke="#A1A1AA" stroke-width="4"/><circle cx="${x - 57}" cy="${y - 184}" r="3" fill="#EF4444"><animate attributeName="opacity" values="1;.1;1" dur="1.5s" repeatCount="indefinite"/></circle></g>
          ${shadow(x + 6, y - 2, 40, 140, .55)}
          <g class="mrocket"><path d="M${x - 16} ${y - 18} L${x - 16} ${y - 140} Q${x} ${y - 196} ${x + 16} ${y - 140} L${x + 16} ${y - 18}Z" fill="${F("hab")}" stroke="#475569" stroke-width="1.5" filter="url(#${id}v3)"/>
            <path d="M${x - 16} ${y - 18} L${x - 16} ${y - 140} Q${x - 10} ${y - 168} ${x} ${y - 178} L${x - 4} ${y - 18}Z" fill="#fff" opacity=".55"/>
            <path d="M${x - 16} ${y - 60} L${x + 16} ${y - 60} L${x + 16} ${y - 18} L${x - 16} ${y - 18}Z" fill="#1F2937" opacity=".85"/><rect x="${x - 16}" y="${y - 100}" width="32" height="5" fill="#E11D48"/>
            <circle cx="${x}" cy="${y - 124}" r="6" fill="${F("glass")}" stroke="#475569" stroke-width="1.5"/>
            <path d="M${x - 16} ${y - 34} L${x - 34} ${y - 2} L${x - 16} ${y - 12}Z M${x + 16} ${y - 34} L${x + 34} ${y - 2} L${x + 16} ${y - 12}Z" fill="#334155"/>
            <path d="M${x - 10} ${y - 18} L${x - 13} ${y - 8} L${x + 13} ${y - 8} L${x + 10} ${y - 18}Z" fill="#52525B"/>
            <path class="mflame" d="M${x - 11} ${y - 8} Q${x} ${y + 60} ${x + 11} ${y - 8}Z" fill="#FFB020" opacity="0"/></g></g>` : ghost("rampe", 150, 160); }

      /* Mondauto neben dem Treffpunkt */
      mods += rover(tx + 175, ty + 62);
      /* Kinder, die gerade da sind */
      const P = (o.present || []).slice(0, 8);
      mods += P.map((k, i) => { const x = tx - 250 + i * 44 + (i >= 4 ? 330 : 0), y = ty + 150; return `<ellipse cx="${x + 26}" cy="${y + 2}" rx="18" ry="4" fill="#000" opacity=".35"/><svg x="${x}" y="${y - 62}" width="40" height="64" viewBox="0 0 200 320">${window.AL_ASTRO.svg(k.avatar || { model: "m", skin: 1 }, (k.avatar || {}).outfit || {}, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")}</svg><text x="${x + 20}" y="${y + 18}" font-size="13" font-weight="800" text-anchor="middle" fill="#F1F5F9" stroke="#0B0F1A" stroke-width="3" paint-order="stroke">${String(k.first_name).replace(/[<&>"]/g, "")}</text>`; }).join("");
    }

    const tag = (k, txt, ic, dy) => { const [x, y] = POS[k]; const ok = on(k), w = txt.length * 13.2 + 52; return `<g class="tag${ok ? "" : " locked"}" data-mod="${k}"><rect x="${x - w / 2}" y="${y + dy - 24}" width="${w}" height="48" rx="${ok ? 24 : 6}" fill="${ok ? "rgba(6,28,44,.92)" : "rgba(10,20,30,.85)"}" stroke="${ok ? "#5EEAD4" : "#64748B"}" stroke-width="2.5"/><text x="${x}" y="${y + dy + 8}" font-size="22" font-weight="800" text-anchor="middle" fill="${ok ? "#CFFAF4" : "#CBD5E1"}">${ok ? ic : "🔒"} ${txt}</text></g>`; };

    /* Krater, Steine, Spuren im Vordergrund */
    const cr = [[90, 430, 46], [520, 612, 70], [770, 610, 104], [1150, 432, 40], [250, 612, 52], [985, 592, 62], [700, 392, 30], [420, 392, 22], [1010, 380, 26], [190, 372, 18]];
    const rk = [[200, 384, 7], [540, 402, 9], [940, 404, 8], [52, 540, 13], [1160, 575, 15], [360, 560, 10], [640, 600, 12], [1100, 410, 6], [30, 395, 6]];
    return `<svg viewBox="0 0 1200 640" xmlns="http://www.w3.org/2000/svg" font-family="Bricolage Grotesque, Atkinson Hyperlegible, sans-serif" class="moon-scene">
  <defs>${window.AL_FX ? window.AL_FX.defs(id).replace(/<pattern id="[^"]*grain"[\s\S]*?<\/pattern>/, "") : ""}
    <filter id="${id}blur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
    <linearGradient id="${id}ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C978F"/><stop offset=".3" stop-color="#7D7870"/><stop offset="1" stop-color="#36332F"/></linearGradient>
    <linearGradient id="${id}far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E8980"/><stop offset="1" stop-color="#5A5650"/></linearGradient>
    <linearGradient id="${id}far2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B6760"/><stop offset="1" stop-color="#47443F"/></linearGradient>
    <radialGradient id="${id}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".08" stop-color="#FFFBEB"/><stop offset=".25" stop-color="#FDE68A" stop-opacity=".35"/><stop offset="1" stop-color="#FDE68A" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}shell" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#D6D0C5"/><stop offset=".45" stop-color="#A39C91"/><stop offset="1" stop-color="#5C5650"/></linearGradient>
    <linearGradient id="${id}hab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9E4DA"/><stop offset=".5" stop-color="#C2BBAF"/><stop offset="1" stop-color="#6E6860"/></linearGradient>
    <linearGradient id="${id}met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9D4CB"/><stop offset=".5" stop-color="#8F897F"/><stop offset="1" stop-color="#4A463F"/></linearGradient>
    <linearGradient id="${id}tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4DED3"/><stop offset=".55" stop-color="#ABA498"/><stop offset="1" stop-color="#5E5951"/></linearGradient>
    <linearGradient id="${id}gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C2D12"/><stop offset=".35" stop-color="#F59E0B"/><stop offset=".55" stop-color="#FEF3C7"/><stop offset=".75" stop-color="#D97706"/><stop offset="1" stop-color="#78350F"/></linearGradient>
    <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0F7FF" stop-opacity=".55"/><stop offset=".5" stop-color="#7DD3FC" stop-opacity=".12"/><stop offset="1" stop-color="#0EA5E9" stop-opacity=".25"/></linearGradient>
    <radialGradient id="${id}ledin" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#F0ABFC" stop-opacity=".9"/><stop offset=".6" stop-color="#C026D3" stop-opacity=".45"/><stop offset="1" stop-color="#4A044E" stop-opacity=".2"/></radialGradient>
    <radialGradient id="${id}led" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#E879F9" stop-opacity=".45"/><stop offset="1" stop-color="#E879F9" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}warm" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#FDE68A" stop-opacity=".85"/><stop offset="1" stop-color="#B45309" stop-opacity=".15"/></radialGradient>
    <radialGradient id="${id}win" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".55" stop-color="#FBBF24"/><stop offset="1" stop-color="#92400E"/></radialGradient>
    <linearGradient id="${id}pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B5BA9"/><stop offset=".5" stop-color="#1E3A8A"/><stop offset="1" stop-color="#0B1B48"/></linearGradient>
    <pattern id="${id}pvgrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0 L0 0 0 10" fill="none" stroke="#93C5FD" stroke-width=".6" opacity=".5"/></pattern>
    <radialGradient id="${id}pad" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#A8A29E"/><stop offset="1" stop-color="#57534E"/></radialGradient>
    <radialGradient id="${id}crat" cx=".62" cy=".55" r=".6"><stop offset="0" stop-color="#5B5752"/><stop offset=".75" stop-color="#4A4641"/><stop offset="1" stop-color="#2E2B28"/></radialGradient>
    <radialGradient id="${id}rim" cx=".5" cy=".5" r=".5"><stop offset=".8" stop-color="#8F8A82"/><stop offset="1" stop-color="#8F8A82" stop-opacity="0"/></radialGradient>
    <pattern id="${id}grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${grain()}" width="256" height="256"/></pattern>
    <pattern id="${id}earth" patternUnits="userSpaceOnUse" width="300" height="150" x="905" y="35"><image href="tex/2k_earth_daymap.jpg" width="300" height="150" preserveAspectRatio="none"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-300 0" dur="150s" repeatCount="indefinite"/></pattern>
    <linearGradient id="${id}night" x1="0" y1="0" x2="1" y2="0"><stop offset=".38" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity=".88"/></linearGradient>
    <radialGradient id="${id}atm" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="#60A5FA" stop-opacity="0"/><stop offset=".84" stop-color="#93C5FD" stop-opacity=".55"/><stop offset="1" stop-color="#60A5FA" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}berm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B6B0A6"/><stop offset=".55" stop-color="#857F76"/><stop offset="1" stop-color="#4E4A44"/></linearGradient>
    <filter id="${id}dust"><feColorMatrix type="saturate" values=".72"/></filter>
    <mask id="${id}mm"><g>${mods.replace(/ filter="[^"]*"/g, "")}</g></mask>
    <linearGradient id="${id}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2B28" stop-opacity="0"/><stop offset="1" stop-color="#2E2B28"/></linearGradient>
  </defs>
  <rect width="1200" height="640" fill="#010208"/>
  <path d="M-50 250 Q400 60 1250 20 L1250 120 Q400 170 -50 330Z" fill="#A5B4FC" opacity=".035"/>${stars(170, 11)}
  <circle cx="90" cy="70" r="150" fill="${F("sun")}"/><circle cx="90" cy="70" r="13" fill="#fff"/><path d="M-40 70 L220 70 M90 -30 L90 170" stroke="#FFFBEB" stroke-width="1.2" opacity=".35"/>
  <circle cx="980" cy="110" r="92" fill="${F("atm")}"/>
  <circle cx="980" cy="110" r="75" fill="${F("earth")}"/><circle cx="980" cy="110" r="75" fill="${F("night")}"/>
  <!-- Bergketten am Horizont (Kraterränder), links angestrahlt -->
  <path d="M0 330 L60 300 L120 318 L190 286 L260 312 L330 300 L420 322 L520 296 L590 318 L680 304 L760 320 L850 290 L930 314 L1010 296 L1090 318 L1150 300 L1200 312 L1200 360 L0 360Z" fill="${F("far")}"/>
  <path d="M60 300 L84 312 L120 318 M190 286 L214 304 L260 312 M520 296 L548 314 L590 318 M850 290 L878 310 L930 314 M1010 296 L1040 314 L1090 318" stroke="#3E3B37" stroke-width="10" opacity=".35" fill="none"/>
  <path d="M0 330 L60 300 M120 318 L190 286 M330 300 L420 322 M440 318 L520 296 M680 304 M760 320 L850 290 M930 314 L1010 296 M1090 318 L1150 300" stroke="#E7E2D8" stroke-width="1.6" opacity=".55" fill="none"/>
  <path d="M0 348 L140 330 L300 344 L460 326 L640 342 L800 328 L980 346 L1120 330 L1200 340 L1200 380 L0 380Z" fill="${F("far2")}"/>
  <path d="M0 360 Q300 336 600 348 Q900 360 1200 340 L1200 640 L0 640Z" fill="${F("ground")}"/>
  <path d="M0 360 Q300 336 600 348 Q900 360 1200 340 L1200 640 L0 640Z" fill="${F("grain")}" opacity=".55"/>
  <path d="M0 360 Q300 336 600 348 Q900 360 1200 340" stroke="#D8D3C9" stroke-width="1.5" fill="none" opacity=".5"/>
  ${cr.map(([x, y, r]) => crater(x, y, r)).join("")}
  ${rk.map(([x, y, s]) => rock(x, y, s)).join("")}
  ${built ? `<path d="M${tx + 150} ${ty + 70} Q${tx + 40} ${ty + 120} ${tx - 120} ${ty + 160} T${tx - 520} ${ty + 200}" stroke="#3A3631" stroke-width="3" fill="none" stroke-dasharray="3 4" opacity=".55"/><path d="M${tx + 164} ${ty + 78} Q${tx + 52} ${ty + 130} ${tx - 110} ${ty + 172} T${tx - 510} ${ty + 214}" stroke="#3A3631" stroke-width="3" fill="none" stroke-dasharray="3 4" opacity=".55"/>` : ""}
  <rect x="0" y="560" width="1200" height="81" fill="${F("fade")}"/>
  <g filter="${F("dust")}">${mods}</g>
  <rect width="1200" height="640" fill="${F("grain")}" mask="url(#${id}mm)" opacity=".35"/>
  ${tag("treff", "Treffpunkt", "🏠", 58)}${tag("garten", "Gewächshaus", "🌱", 34)}${tag("obs", "Observatorium", "🔭", 34)}${tag("werk", "Werkstatt", "🛠️", 34)}${tag("rampe", "Startrampe", "🚀", 36)}
</svg>`;
  }
  window.AL_MOON = { scene };
})();
