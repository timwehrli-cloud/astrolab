/* =====================================================================
   Astrolab · Mondbasis der Klasse (SVG-Szene, realistisch)
   AL_MOON.scene({ built, unlocked: Set(ids), present: [{avatar, first_name}], className })
   Klickbare Module: data-mod="treff|garten|obs|werk|tank|rampe" (Aussehen wie das 3D-Druck-Modell)
   Licht kommt von links oben (tief stehende Sonne) → lange Schatten nach rechts.
   ===================================================================== */
(function () {
  let uid = 0, GRAIN = null;
  const POS = { treff: [600, 452], garten: [318, 410], obs: [884, 418], werk: [150, 566], tank: [800, 556], rampe: [1078, 515] };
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
      mods += ghost("werk", 170, 120) + ghost("garten", 190, 70) + ghost("obs", 112, 130) + ghost("tank", 150, 80) + ghost("rampe", 150, 200) + ghost("treff", 260, 170, "BAUPLATZ") + `<g data-mod="treff" class="mod">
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
      /* ===== Gebaute Basis – gleich wie das 3D-Modell (weisse Module, türkise Lichter) ===== */
      const LGT = [-.55, .62, .56];
      const shade = (nx, ny, nz, lo, hi) => { const d = Math.max(0, nx * LGT[0] + ny * LGT[1] + nz * LGT[2]), k = .3 + .7 * d; const a = parseInt(lo.slice(1), 16), b = parseInt(hi.slice(1), 16); const c = s => Math.round(((a >> s) & 255) + ((((b >> s) & 255) - ((a >> s) & 255)) * k)); return `rgb(${c(16)},${c(8)},${c(0)})`; };
      const glowDot = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${col || "#5EEAD4"}" opacity=".25" filter="${F("blur")}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col || "#5EEAD4"}"/>`;
      const beacon = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#EF4444"><animate attributeName="opacity" values="1;.15;1" dur="1.5s" repeatCount="indefinite"/></circle>`;
      /* Tunnel als Röhre zwischen zwei Punkten (mit Goldringen und Lichtern) */
      const tunnel = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, n = Math.max(2, Math.floor(L / 30));
        return `${shadow((x1 + x2) / 2 + 10, Math.max(y1, y2) + 12, L * .8, 30, .3)}<g transform="translate(${x1} ${y1}) rotate(${a})"><rect x="0" y="-13" width="${L}" height="26" rx="12" fill="${F("tube")}" stroke="#5B6470" stroke-width="1.2"/>
          ${Array.from({ length: n + 1 }, (_, i) => `<rect x="${i * (L - 6) / n}" y="-15" width="6" height="30" rx="2" fill="${F("goldb")}"/>`).join("")}
          ${Array.from({ length: n }, (_, i) => `<rect x="${(i + .5) * (L - 6) / n - 5}" y="-12" width="10" height="3" rx="1.5" fill="#5EEAD4"/>`).join("")}<rect x="4" y="-9" width="${L - 8}" height="3" rx="1.5" fill="#fff" opacity=".5"/></g>`; };

      const G = POS.garten, O = POS.obs, Wk = POS.werk, Tk = POS.tank, Rp = POS.rampe;
      /* Strasse zur Startrampe und Treibstoff-Leitung */
      if (on("rampe")) mods += `<path d="M${tx + 40} ${ty + 16} Q${(tx + Rp[0]) / 2} ${ty + 40} ${Rp[0] - 90} ${Rp[1] + 4}" stroke="#55514B" stroke-width="18" fill="none" opacity=".8" stroke-linecap="round"/><path d="M${tx + 40} ${ty + 16} Q${(tx + Rp[0]) / 2} ${ty + 40} ${Rp[0] - 90} ${Rp[1] + 4}" stroke="#FACC15" stroke-width="2.5" fill="none" stroke-dasharray="12 12" opacity=".85"/>`;
      if (on("rampe") && on("tank")) mods += `<path d="M${Tk[0] + 84} ${Tk[1] - 14} L${Rp[0] - 80} ${Rp[1] - 8}" stroke="${F("goldb")}" stroke-width="7" stroke-linecap="round"/>${[.25, .5, .75].map(f => `<rect x="${Tk[0] + 84 + (Rp[0] - 80 - Tk[0] - 84) * f - 4}" y="${Tk[1] - 14 + (Rp[1] - 8 - Tk[1] + 14) * f}" width="8" height="12" fill="#2B3445"/>`).join("")}`;
      if (on("garten")) mods += tunnel(G[0] + 96, G[1] - 22, tx - 112, ty - 22);
      if (on("obs")) mods += tunnel(tx + 112, ty - 22, O[0] - 52, O[1] - 18);
      if (on("werk")) mods += tunnel(Wk[0] + 116, Wk[1] - 62, tx - 98, ty - 6);

      /* ---------- Gewächshaus: lange Glasröhre mit Rippen, Pflanzen, violettem Licht ---------- */
      { const [x, y] = G, L = 190, r = 56, x0 = x - L / 2, x1 = x + L / 2, dz = 16;
        mods += on("garten") ? `<g class="mod" data-mod="garten">${shadow(x + 14, y, L + 20, 90, .45)}
          <rect x="${x0 - 10}" y="${y - 10}" width="${L + dz + 20}" height="14" rx="3" fill="${F("met")}" stroke="#475569"/>
          <ellipse cx="${x + 8}" cy="${y - 10}" rx="${L * .6}" ry="20" fill="${F("led")}"/>
          <path d="M${x0} ${y - 10} L${x0} ${y - r * .55} Q${x0} ${y - r - 10} ${x0 + r * .6} ${y - r - 10} L${x1 + dz - r * .6} ${y - r - 10 - dz * .4} Q${x1 + dz} ${y - r - 10 - dz * .4} ${x1 + dz} ${y - r * .55 - dz * .4} L${x1 + dz} ${y - 10}Z" fill="#2A0F3A"/>
          <path d="M${x0} ${y - 10} L${x0} ${y - r * .55} Q${x0} ${y - r - 10} ${x0 + r * .6} ${y - r - 10} L${x1 + dz - r * .6} ${y - r - 10 - dz * .4} Q${x1 + dz} ${y - r - 10 - dz * .4} ${x1 + dz} ${y - r * .55 - dz * .4} L${x1 + dz} ${y - 10}Z" fill="${F("ledin")}"/>
          ${[0, 1].map(row => `<rect x="${x0 + 8 + row * 8}" y="${y - 22 - row * 8}" width="${L - 16}" height="9" fill="#6B4F32"/><rect x="${x0 + 8 + row * 8}" y="${y - 24 - row * 8}" width="${L - 16}" height="3" fill="#C084FC"/>` + Array.from({ length: 9 }, (_, i) => { const px = x0 + 18 + row * 8 + i * 20, py = y - 22 - row * 8; return i % 2 ? `<circle cx="${px}" cy="${py - 9}" r="9" fill="${row ? "#4ADE80" : "#22C55E"}"/><circle cx="${px - 3}" cy="${py - 12}" r="3" fill="#BBF7D0" opacity=".6"/>` : `<path d="M${px - 7} ${py} L${px} ${py - 26} L${px + 7} ${py}Z" fill="${row ? "#4ADE80" : "#16A34A"}"/>${(i + row) % 4 === 0 ? `<circle cx="${px}" cy="${py - 16}" r="3" fill="#F87171"/>` : ""}`; }).join("")).join("")}
          <path d="M${x0} ${y - 10} L${x0} ${y - r * .55} Q${x0} ${y - r - 10} ${x0 + r * .6} ${y - r - 10} L${x1 + dz - r * .6} ${y - r - 10 - dz * .4} Q${x1 + dz} ${y - r - 10 - dz * .4} ${x1 + dz} ${y - r * .55 - dz * .4} L${x1 + dz} ${y - 10}Z" fill="${F("glass")}" stroke="#E2E8F0" stroke-width="2"/>
          ${Array.from({ length: 7 }, (_, i) => { const xi = x0 + 6 + i * (L - 12) / 6, yo = -i * dz * .4 / 6; return `<path d="M${xi} ${y - 10} L${xi} ${y - r * .55 + yo} Q${xi} ${y - r - 10 + yo} ${xi + dz * .6} ${y - r - 12 + yo}" stroke="#F1F5F9" stroke-width="4" fill="none" stroke-linecap="round"/>`; }).join("")}
          <path d="M${x0 + r * .6} ${y - r - 10} L${x1 + dz - r * .6} ${y - r - 10 - dz * .4}" stroke="#F8FAFC" stroke-width="4"/>
          <path d="M${x0 + 10} ${y - r * .3} Q${x0 + 10} ${y - r + 2} ${x0 + r * .7} ${y - r + 2}" stroke="#fff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/>
          <rect x="${x1 + dz - 4}" y="${y - 52}" width="30" height="42" rx="4" fill="${F("hab")}" stroke="#64748B"/><rect x="${x1 + dz + 6}" y="${y - 44}" width="10" height="26" rx="2" fill="#5EEAD4"/>
          <rect x="${x0 - 30}" y="${y - 50}" width="26" height="42" rx="13" fill="${F("blueT")}" stroke="#1E3A8A"/><ellipse cx="${x0 - 17}" cy="${y - 48}" rx="13" ry="4" fill="#E2E8F0" stroke="#64748B"/></g>` : ghost("garten", 190, 70); }

      /* ---------- Observatorium: Turm mit Goldband, Lichtring, drehbare Kuppel mit Teleskop ---------- */
      { const [x, y] = O, R = 52;
        mods += on("obs") ? `<g class="mod" data-mod="obs">${shadow(x + 12, y, 120, 110, .5)}
          <ellipse cx="${x}" cy="${y}" rx="${R + 6}" ry="11" fill="#2B3445"/>
          <path d="M${x - R} ${y - 4} L${x - R} ${y - 62} A${R} 10 0 0 1 ${x + R} ${y - 62} L${x + R} ${y - 4} A${R} 10 0 0 1 ${x - R} ${y - 4}Z" fill="${F("hab")}" stroke="#5B6470" stroke-width="1.2"/>
          <path d="M${x - R} ${y - 32} A${R} 10 0 0 0 ${x + R} ${y - 32}" stroke="#5EEAD4" stroke-width="4" fill="none"/><path d="M${x - R} ${y - 32} A${R} 10 0 0 0 ${x + R} ${y - 32}" stroke="#5EEAD4" stroke-width="10" fill="none" opacity=".25" filter="${F("blur")}"/>
          ${[-30, 4, 34].map(dx => `<rect x="${x + dx - 8}" y="${y - 52}" width="16" height="12" rx="2" fill="#5EEAD4"/>`).join("")}
          <ellipse cx="${x}" cy="${y - 62}" rx="${R + 4}" ry="11" fill="${F("goldb")}"/>
          <path d="M${x - R + 1} ${y - 64} A${R - 1} ${R + 4} 0 0 1 ${x + R - 1} ${y - 64} A${R - 1} 9 0 0 1 ${x - R + 1} ${y - 64}Z" fill="${F("sphM")}" stroke="#64748B" stroke-width="1"/>
          <path d="M${x + 6} ${y - 64 - R * 1.02} L${x + 22} ${y - 64 - R * .95} L${x + 26} ${y - 70} L${x + 8} ${y - 70}Z" fill="#0B1020"/>
          <g transform="rotate(-40 ${x + 16} ${y - 92})"><rect x="${x + 6}" y="${y - 160}" width="20" height="78" rx="4" fill="#2B3445"/><rect x="${x + 4}" y="${y - 166}" width="24" height="10" rx="3" fill="${F("goldb")}"/><ellipse cx="${x + 16}" cy="${y - 166}" rx="12" ry="4" fill="#5EEAD4"/></g>
          <line x1="${x - 36}" y1="${y - 60}" x2="${x - 36}" y2="${y - 100}" stroke="#334155" stroke-width="2.5"/>${beacon(x - 36, y - 103)}</g>` : ghost("obs", 112, 130); }

      /* ---------- Treffpunkt: geodätische Kuppel (aus Dreiecken) auf Ring, Schleuse, Schüssel, Solarmast ---------- */
      { const R = 118, Hh = 130, by = ty - 30;
        const P = (lat, lon) => { const c = Math.cos(lat), s = Math.sin(lat); return [tx + R * c * Math.sin(lon), by - Hh * s + 14 * c * Math.cos(lon), c * Math.sin(lon), s, c * Math.cos(lon)]; };
        const rows = 5, segs = 12, pts = [];
        for (let i = 0; i <= rows; i++) { pts.push([]); const lat = i / rows * Math.PI / 2, n = i === rows ? 1 : segs; for (let j = 0; j <= n; j++) pts[i].push(P(lat, -Math.PI / 2 + (j + (i % 2) * .5) / segs * Math.PI)); }
        let tri = "";
        const face = (a, b, c) => { const nx = (a[2] + b[2] + c[2]) / 3, ny = (a[3] + b[3] + c[3]) / 3, nz = (a[4] + b[4] + c[4]) / 3; if (nz < -.05) return ""; tri += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)} L${c[0].toFixed(1)} ${c[1].toFixed(1)}Z" fill="${shade(nx, ny, nz, "#4B5563", "#F8FAFC")}" stroke="#8B95A5" stroke-width=".9"/>`; };
        for (let i = 0; i < rows; i++) { const A = pts[i], B = pts[i + 1];
          if (i + 1 === rows) { for (let j = 0; j < segs; j++) face(A[j], A[j + 1], B[0]); continue; }
          for (let j = 0; j < segs; j++) { face(A[j], A[j + 1], B[Math.min(j + (i % 2 ? 1 : 0), segs)]); face(A[j + 1], B[Math.min(j + 1 + (i % 2 ? 0 : 0), segs)], B[Math.min(j + (i % 2 ? 1 : 0), segs)]); } }
        const win = (lat, lon) => { const p = P(lat, lon); return glowDot(p[0].toFixed(1), p[1].toFixed(1), 7); };
        mods += `<g class="mod" data-mod="treff">${shadow(tx + 24, ty, 280, 150, .55)}
          <line x1="${tx + 108}" y1="${ty - 20}" x2="${tx + 108}" y2="${ty - 150}" stroke="#334155" stroke-width="4"/><g transform="translate(${tx + 108} ${ty - 154}) skewY(-14)"><rect x="-44" y="-12" width="88" height="30" fill="${F("pv")}" stroke="#9BB0D0"/><rect x="-44" y="-12" width="88" height="30" fill="${F("pvgrid")}"/></g>
          <path d="M${tx - 130} ${ty - 30} L${tx - 130} ${ty - 4} A130 20 0 0 0 ${tx + 130} ${ty - 4} L${tx + 130} ${ty - 30}Z" fill="${F("hab")}" stroke="#5B6470"/>
          <path d="M${tx - 130} ${ty - 12} A130 20 0 0 0 ${tx + 130} ${ty - 12}" stroke="#5EEAD4" stroke-width="4" fill="none"/><path d="M${tx - 130} ${ty - 12} A130 20 0 0 0 ${tx + 130} ${ty - 12}" stroke="#5EEAD4" stroke-width="12" fill="none" opacity=".22" filter="${F("blur")}"/>
          <ellipse cx="${tx}" cy="${ty - 30}" rx="132" ry="20" fill="${F("goldb")}"/>
          ${tri}
          ${win(.45, -1.15)}${win(.45, -.55)}${win(.45, .55)}${win(.45, 1.15)}
          <ellipse cx="${tx}" cy="${by - Hh + 6}" rx="22" ry="6" fill="#5EEAD4"/><ellipse cx="${tx}" cy="${by - Hh + 6}" rx="34" ry="12" fill="#5EEAD4" opacity=".25" filter="${F("blur")}"/>
          <line x1="${tx + 30}" y1="${by - Hh + 14}" x2="${tx + 30}" y2="${by - Hh - 30}" stroke="#334155" stroke-width="2.5"/>${beacon(tx + 30, by - Hh - 33)}
          <line x1="${tx - 92}" y1="${ty - 60}" x2="${tx - 92}" y2="${ty - 168}" stroke="#334155" stroke-width="4"/><path d="M${tx - 124} ${ty - 186} Q${tx - 92} ${ty - 146} ${tx - 58} ${ty - 180}" fill="${F("hab")}" stroke="#64748B" stroke-width="2"/><line x1="${tx - 92}" y1="${ty - 168}" x2="${tx - 88}" y2="${ty - 192}" stroke="#334155" stroke-width="2"/>
          ${shadow(tx + 6, ty + 30, 80, 50, .45)}
          <path d="M${tx - 36} ${ty + 26} L${tx - 36} ${ty - 30} L${tx - 22} ${ty - 42} L${tx + 50} ${ty - 42} L${tx + 50} ${ty + 14} L${tx + 36} ${ty + 26}Z" fill="#9AA3AF"/>
          <rect x="${tx - 36}" y="${ty - 30}" width="72" height="56" fill="${F("hab")}" stroke="#5B6470"/><path d="M${tx - 40} ${ty - 30} L${tx - 24} ${ty - 44} L${tx + 54} ${ty - 44} L${tx + 40} ${ty - 30}Z" fill="${F("goldb")}"/>
          <rect x="${tx - 20}" y="${ty - 12}" width="40" height="38" rx="3" fill="#1E293B"/><rect x="${tx - 24}" y="${ty - 22}" width="48" height="5" rx="2" fill="#5EEAD4"/><rect x="${tx - 24}" y="${ty - 25}" width="48" height="11" rx="4" fill="#5EEAD4" opacity=".25" filter="${F("blur")}"/>
          <circle cx="${tx + 14}" cy="${ty + 8}" r="2.5" fill="#22C55E"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
          <g transform="translate(${tx} ${ty - 228})"><rect x="-110" y="-17" width="220" height="34" fill="rgba(6,28,44,.85)" stroke="#5EEAD4" stroke-width="2"/><path d="M-110 -17 l12 0 M-110 -17 l0 12 M110 17 l-12 0 M110 17 l0 -12" stroke="#5EEAD4" stroke-width="4"/>
            <text x="0" y="7" font-size="19" font-weight="800" text-anchor="middle" fill="#CFFAF4">${nm}</text><line x1="0" y1="17" x2="0" y2="50" stroke="#5EEAD4" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/></g></g>`; }

      /* ---------- Werkstatt: sechseckige Halle, leuchtendes Tor, Zahnrad, Anbau, Rover und Roboterarm ---------- */
      { const [x, y] = Wk, r = 66, cy = y - 10 - r * .866, ex = 52, ey = -30;
        const hx = a => x + r * Math.cos(a), hy = a => cy - r * Math.sin(a), V = [0, 1, 2, 3, 4, 5].map(i => [hx(i * Math.PI / 3), hy(i * Math.PI / 3)]);
        const sideF = (i, j, col) => `<path d="M${V[i][0]} ${V[i][1]} L${V[j][0]} ${V[j][1]} L${V[j][0] + ex} ${V[j][1] + ey} L${V[i][0] + ex} ${V[i][1] + ey}Z" fill="${col}" stroke="#5B6470" stroke-width="1"/>`;
        const hex = (s) => V.map((p, i) => `${i ? "L" : "M"}${(x + (p[0] - x) * s).toFixed(1)} ${(cy + (p[1] - cy) * s).toFixed(1)}`).join(" ") + "Z";
        mods += on("werk") ? `<g class="mod" data-mod="werk">${shadow(x + 30, y, 230, 110, .5)}
          <path d="M${x - 108} ${y + 6} L${x + 140} ${y + 6} L${x + 176} ${y - 16} L${x - 72} ${y - 16}Z" fill="${F("met")}" stroke="#475569"/><path d="M${x - 100} ${y + 2} L${x + 130} ${y + 2}" stroke="#FACC15" stroke-width="3" stroke-dasharray="14 8"/>
          <rect x="${x - 112}" y="${y - 78}" width="44" height="68" fill="${F("hab")}" stroke="#5B6470"/><path d="M${x - 116} ${y - 76} L${x - 92} ${y - 98} L${x - 52} ${y - 98} L${x - 64} ${y - 76}Z" fill="${F("pv")}" stroke="#9BB0D0"/><rect x="${x - 108}" y="${y - 56}" width="5" height="36" fill="#5EEAD4"/>
          ${sideF(0, 1, "#AEB6C2")}${sideF(1, 2, "#E2E6EC")}${sideF(5, 0, "#8D96A3")}
          <path d="M${V[1][0] + 6} ${V[1][1] - 2} L${V[2][0] + 8} ${V[2][1] - 2} L${V[2][0] + ex - 4} ${V[2][1] + ey + 2} L${V[1][0] + ex - 6} ${V[1][1] + ey + 2}Z" fill="${F("pv")}" stroke="#9BB0D0"/>
          ${[.3, .7].map(f => { const px = V[2][0] + (V[1][0] - V[2][0]) * f + ex * .7, py = V[1][1] + ey * .7; return `<rect x="${px - 6}" y="${py - 30}" width="12" height="30" fill="#2B3445"/><ellipse cx="${px}" cy="${py - 30}" rx="7" ry="3" fill="#5EEAD4"/>`; }).join("")}
          <path d="${hex(1.07)}" fill="#2B3445"/><path d="${hex(1)}" fill="${F("hab")}" stroke="#5B6470"/>
          <rect x="${x - 32}" y="${y - 66}" width="64" height="56" fill="#5EEAD4"/><rect x="${x - 40}" y="${y - 70}" width="80" height="60" fill="#5EEAD4" opacity=".25" filter="${F("blur")}"/>
          <rect x="${x - 32}" y="${y - 66}" width="64" height="30" fill="#1E293B"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${x - 32 + i * 10.7}" y="${y - 42}" width="10.7" height="6" fill="${i % 2 ? "#111827" : "#FACC15"}"/>`).join("")}
          <rect x="${x - 38}" y="${y - 74}" width="76" height="4" rx="2" fill="#5EEAD4"/>
          <g transform="translate(${x} ${cy - 34})"><circle r="11" fill="none" stroke="#FACC15" stroke-width="6"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-3.5" y="-19" width="7" height="7" fill="#FACC15" transform="rotate(${i * 45})"/>`).join("")}</g>
          <g transform="translate(${x + 112} ${y - 4})">${shadow(6, 4, 70, 30, .4)}<rect x="-30" y="-24" width="60" height="16" rx="3" fill="${F("hab")}" stroke="#64748B"/><rect x="-28" y="-30" width="56" height="6" fill="${F("pv")}"/>${[-22, 0, 22].map(dx => `<circle cx="${dx}" cy="-6" r="7" fill="#1F2937" stroke="#6B7280" stroke-width="2"/>`).join("")}<line x1="20" y1="-30" x2="20" y2="-48" stroke="#334155" stroke-width="2.5"/><rect x="14" y="-56" width="12" height="9" rx="2" fill="#5EEAD4"/></g>
          <g><rect x="${x + 150}" y="${y - 14}" width="18" height="10" rx="2" fill="#FACC15"/><path d="M${x + 159} ${y - 14} L${x + 150} ${y - 58} L${x + 120} ${y - 62}" stroke="#FACC15" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
            <circle cx="${x + 159}" cy="${y - 16}" r="5" fill="#334155"/><circle cx="${x + 150}" cy="${y - 58}" r="5" fill="#334155"/><path d="M${x + 117} ${y - 60} l-4 12 M${x + 123} ${y - 60} l4 12" stroke="#5EEAD4" stroke-width="3"/></g></g>` : ghost("werk", 170, 120); }

      /* ---------- Treibstofflager: zwei liegende Tanks (blau/orange), Kugeltank auf Beinen ---------- */
      { const [x, y] = Tk;
        const tank = (cx, cy, L, r, band) => `<rect x="${cx - L / 2}" y="${cy - r}" width="${L}" height="${2 * r}" rx="${r}" fill="${F("hab")}" stroke="#64748B" stroke-width="1.2"/><rect x="${cx - L / 2 + r * .5}" y="${cy - r + 4}" width="${L - r}" height="5" rx="2.5" fill="#fff" opacity=".6"/><rect x="${cx - 9}" y="${cy - r - 1}" width="18" height="${2 * r + 2}" fill="${band}"/>${[-L * .3, L * .25].map(dx => `<rect x="${cx + dx - 7}" y="${cy + r - 4}" width="14" height="${y - cy - r + 4}" fill="#2B3445"/>`).join("")}`;
        mods += on("tank") ? `<g class="mod" data-mod="tank">${shadow(x + 14, y, 190, 80, .45)}
          <ellipse cx="${x}" cy="${y}" rx="104" ry="20" fill="${F("pad")}" stroke="#57534E"/><ellipse cx="${x}" cy="${y}" rx="94" ry="16" fill="none" stroke="#FACC15" stroke-width="3"/>
          ${tank(x - 22, y - 36, 120, 21, "#3B82F6")}${tank(x - 34, y - 24, 120, 21, "#F97316")}
          ${[-18, 18].map(dx => `<line x1="${x + 62 + dx}" y1="${y - 2}" x2="${x + 62 + dx * .6}" y2="${y - 44}" stroke="#2B3445" stroke-width="4"/>`).join("")}
          <circle cx="${x + 62}" cy="${y - 64}" r="27" fill="${F("sphW")}" stroke="#64748B"/><ellipse cx="${x + 62}" cy="${y - 64}" rx="27" ry="5" fill="${F("goldb")}"/>
          <path d="M${x + 26} ${y - 44} L${x + 36} ${y - 54}" stroke="${F("goldb")}" stroke-width="5"/>${beacon(x + 62, y - 94)}
          <rect x="${x - 86}" y="${y - 16}" width="20" height="14" fill="#FACC15" stroke="#111827"/><text x="${x - 76}" y="${y - 5}" font-size="11" font-weight="900" text-anchor="middle" fill="#111827">!</text></g>` : ghost("tank", 150, 80); }

      /* ---------- Startrampe: Rakete mit zwei Boostern, roter Startturm, Versorgungsarm, Lampen ---------- */
      { const [x, y] = Rp;
        mods += on("rampe") ? `<g class="mod" data-mod="rampe">
          <ellipse cx="${x}" cy="${y}" rx="100" ry="22" fill="${F("pad")}" stroke="#57534E"/><ellipse cx="${x}" cy="${y}" rx="82" ry="17" fill="none" stroke="#FACC15" stroke-width="3.5"/><ellipse cx="${x}" cy="${y - 2}" rx="34" ry="8" fill="#1F2937"/>
          ${[[-86, -6], [86, -6], [-50, 12], [50, 12]].map(([dx, dy]) => `<line x1="${x + dx}" y1="${y + dy}" x2="${x + dx}" y2="${y + dy - 14}" stroke="#2B3445" stroke-width="3"/>${glowDot(x + dx, y + dy - 16, 3.5)}`).join("")}
          ${shadow(x - 56, y, 24, 170, .45)}<g>${Array.from({ length: 9 }, (_, i) => `<path d="M${x - 70} ${y - 6 - i * 22} L${x - 46} ${y - 28 - i * 22} M${x - 46} ${y - 6 - i * 22} L${x - 70} ${y - 28 - i * 22}" stroke="#DC2626" stroke-width="2"/>`).join("")}
            <path d="M${x - 70} ${y} L${x - 70} ${y - 206} M${x - 46} ${y} L${x - 46} ${y - 206}" stroke="#EF4444" stroke-width="5"/><rect x="${x - 76}" y="${y - 214}" width="36" height="8" fill="#2B3445"/>${beacon(x - 58, y - 220)}
            <rect x="${x - 46}" y="${y - 150}" width="36" height="6" fill="${F("hab")}"/><rect x="${x - 46}" y="${y - 96}" width="36" height="6" fill="${F("hab")}"/></g>
          ${shadow(x + 8, y - 2, 60, 150, .55)}
          <g class="mrocket">
            ${[-27, 27].map(dx => `<rect x="${x + dx - 8}" y="${y - 96}" width="16" height="88" rx="3" fill="${F("hab")}" stroke="#475569"/><path d="M${x + dx - 8} ${y - 96} Q${x + dx} ${y - 124} ${x + dx + 8} ${y - 96}Z" fill="${F("redG")}"/>`).join("")}
            <path d="M${x - 15} ${y - 10} L${x - 15} ${y - 156} L${x + 15} ${y - 156} L${x + 15} ${y - 10}Z" fill="${F("hab")}" stroke="#475569" stroke-width="1.5"/>
            <path d="M${x - 15} ${y - 156} Q${x - 12} ${y - 188} ${x} ${y - 202} Q${x + 12} ${y - 188} ${x + 15} ${y - 156}Z" fill="${F("redG")}" stroke="#7F1D1D"/>
            <rect x="${x - 15}" y="${y - 116}" width="30" height="10" fill="${F("redG")}"/><rect x="${x - 15}" y="${y - 46}" width="30" height="5" fill="#2B3445"/>
            <circle cx="${x}" cy="${y - 134}" r="6" fill="#5EEAD4" stroke="#334155" stroke-width="1.5"/>
            <path d="M${x - 15} ${y - 34} L${x - 26} ${y - 4} L${x - 15} ${y - 12}Z M${x + 15} ${y - 34} L${x + 26} ${y - 4} L${x + 15} ${y - 12}Z" fill="${F("redG")}"/>
            <path d="M${x - 15} ${y - 10} L${x - 12} ${y - 156} L${x - 4} ${y - 156} L${x - 6} ${y - 10}Z" fill="#fff" opacity=".45"/>
            <path class="mflame" d="M${x - 11} ${y - 8} Q${x} ${y + 60} ${x + 11} ${y - 8}Z" fill="#FFB020" opacity="0"/></g></g>` : ghost("rampe", 150, 200); }

      /* Kinder, die gerade da sind */
      const P = (o.present || []).slice(0, 8);
      mods += P.map((k, i) => { const x = 322 + i * 50, y = 612; return `<ellipse cx="${x + 20}" cy="${y + 2}" rx="18" ry="4" fill="#000" opacity=".35"/><svg x="${x}" y="${y - 62}" width="40" height="64" viewBox="0 0 200 320">${window.AL_ASTRO.svg(k.avatar || { model: "m", skin: 1 }, (k.avatar || {}).outfit || {}, { noPet: true }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")}</svg><text x="${x + 20}" y="${y + 18}" font-size="13" font-weight="800" text-anchor="middle" fill="#F1F5F9" stroke="#0B0F1A" stroke-width="3" paint-order="stroke">${String(k.first_name).replace(/[<&>"]/g, "")}</text>`; }).join("");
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
    <linearGradient id="${id}hab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".5" stop-color="#CBD2DB"/><stop offset="1" stop-color="#6B7380"/></linearGradient>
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
    <linearGradient id="${id}goldb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FDE68A"/><stop offset=".4" stop-color="#D9A441"/><stop offset="1" stop-color="#78501A"/></linearGradient>
    <linearGradient id="${id}blueT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#93C5FD"/><stop offset=".45" stop-color="#3B82F6"/><stop offset="1" stop-color="#1E3A8A"/></linearGradient>
    <linearGradient id="${id}redG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FCA5A5"/><stop offset=".4" stop-color="#E23B3B"/><stop offset="1" stop-color="#7F1D1D"/></linearGradient>
    <radialGradient id="${id}sphM" cx=".32" cy=".3" r=".8"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".45" stop-color="#B8C1CC"/><stop offset="1" stop-color="#4B5563"/></radialGradient>
    <radialGradient id="${id}sphW" cx=".32" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#CBD2DB"/><stop offset="1" stop-color="#5B6472"/></radialGradient>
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
  
  <rect x="0" y="560" width="1200" height="81" fill="${F("fade")}"/>
  <g filter="${F("dust")}">${mods}</g>
  <rect width="1200" height="640" fill="${F("grain")}" mask="url(#${id}mm)" opacity=".35" pointer-events="none"/>
  ${tag("treff", "Treffpunkt", "🏠", 58)}${tag("garten", "Gewächshaus", "🌱", 30)}${tag("obs", "Observatorium", "🔭", 30)}${tag("werk", "Werkstatt", "🛠️", 30)}${tag("tank", "Treibstofflager", "⛽", 36)}${tag("rampe", "Startrampe", "🚀", 40)}
</svg>`;
  }
  window.AL_MOON = { scene };
})();
