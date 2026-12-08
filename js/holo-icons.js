/* =====================================================================
   Astrolab · Hologramm-Symbole (Helm-Display-Stil) statt Emojis
   AL_HOLO.icon(name)        – Zoomstufen & Knöpfe: erde, sonne, planeten, sterne, galaxie, weltall, rakete
   AL_HOLO.body(o)           – Symbol für ein Objekt in der Reiseziel-Liste (Farbe des Planeten als Schimmer)
   ===================================================================== */
(function () {
  const C = "#5EEAD4", L = "#CFFFF8";
  const wrap = (inner, cls) => `<svg viewBox="0 0 48 48" class="hico ${cls || ""}" aria-hidden="true">${inner}</svg>`;
  const spin = (dur, rev) => `<animateTransform attributeName="transform" type="rotate" from="${rev ? 360 : 0} 24 24" to="${rev ? 0 : 360} 24 24" dur="${dur}s" repeatCount="indefinite"/>`;
  const globe = (fill, op) => `<circle cx="24" cy="24" r="15" fill="${fill || C}" fill-opacity="${op == null ? .14 : op}" stroke="${C}" stroke-width="1.8"/>
    <ellipse cx="24" cy="24" rx="15" ry="5.5" fill="none" stroke="${C}" stroke-width="1" opacity=".7"/>
    <ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="${L}" stroke-width="1" opacity=".8"><animate attributeName="rx" values="15;1;15" dur="4s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="24" cy="24" rx="1" ry="15" fill="none" stroke="${C}" stroke-width="1" opacity=".6"><animate attributeName="rx" values="1;15;1" dur="4s" repeatCount="indefinite"/></ellipse>`;
  const scan = `<line x1="7" y1="10" x2="41" y2="10" stroke="${L}" stroke-width="1" opacity=".0"><animate attributeName="y1" values="9;39;9" dur="3s" repeatCount="indefinite"/><animate attributeName="y2" values="9;39;9" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="3s" repeatCount="indefinite"/></line>`;
  const star4 = (x, y, r, d) => `<path d="M${x} ${y - r} Q${x + r * .18} ${y - r * .18} ${x + r} ${y} Q${x + r * .18} ${y + r * .18} ${x} ${y + r} Q${x - r * .18} ${y + r * .18} ${x - r} ${y} Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${C}" fill-opacity=".25" stroke="${C}" stroke-width="1.4"><animate attributeName="opacity" values="1;.35;1" dur="${2 + d}s" begin="${d}s" repeatCount="indefinite"/></path>`;
  const ICONS = {
    erde: () => wrap(`${globe()}<path d="M15 19 q4 -3 7 0 q2 4 -2 6 q-3 1 -5 -2Z M27 15 q5 0 6 4 q-2 3 -5 2 q-3 -2 -1 -6Z M26 27 q5 -1 6 3 q-2 5 -5 6 q-2 -4 -1 -9Z" fill="${C}" fill-opacity=".45" stroke="none"/>${scan}`),
    sonne: () => wrap(`<g>${spin(24)}${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r1 = 13, r2 = i % 2 ? 19 : 21.5; return `<line x1="${(24 + Math.cos(a) * r1).toFixed(1)}" y1="${(24 + Math.sin(a) * r1).toFixed(1)}" x2="${(24 + Math.cos(a) * r2).toFixed(1)}" y2="${(24 + Math.sin(a) * r2).toFixed(1)}" stroke="${C}" stroke-width="1.8" stroke-linecap="round"/>`; }).join("")}</g>
      <circle cx="24" cy="24" r="10" fill="${C}" fill-opacity=".25" stroke="${L}" stroke-width="1.8"><animate attributeName="r" values="9.5;10.5;9.5" dur="2.4s" repeatCount="indefinite"/></circle><circle cx="20.5" cy="21" r="2" fill="${L}" opacity=".7"/>`),
    planeten: () => wrap(`<ellipse cx="24" cy="25" rx="21" ry="6.5" fill="none" stroke="${C}" stroke-width="1.6" opacity=".55" transform="rotate(-18 24 25)"/>
      <circle cx="24" cy="24" r="10" fill="${C}" fill-opacity=".2" stroke="${L}" stroke-width="1.8"/><path d="M15 21 H33 M14.5 26 H33.5" stroke="${C}" stroke-width="1" opacity=".6"/>
      <path d="M3.5 29.8 Q24 37 44.5 20.2" fill="none" stroke="${C}" stroke-width="1.8" transform="rotate(0 24 25)"/>
      <circle r="2.2" fill="${L}"><animateMotion dur="5s" repeatCount="indefinite" path="M24 4 A20 20 0 1 1 23.9 4"/></circle>`),
    sterne: () => wrap(`${star4(17, 18, 10, 0)}${star4(34, 13, 6, .7)}${star4(33, 33, 8, 1.3)}<circle cx="10" cy="36" r="1.4" fill="${L}"><animate attributeName="opacity" values=".2;1;.2" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="42" cy="25" r="1.2" fill="${L}"><animate attributeName="opacity" values="1;.2;1" dur="2.2s" repeatCount="indefinite"/></circle>`),
    galaxie: () => wrap(`<g>${spin(18)}<ellipse cx="24" cy="24" rx="5" ry="3.5" fill="${L}" opacity=".9"/>
      <path d="M24 24 C30 18 40 20 41 27 M24 24 C18 30 8 28 7 21" fill="none" stroke="${C}" stroke-width="2" stroke-linecap="round"/>
      <path d="M24 24 C27 13 36 9 42 14 M24 24 C21 35 12 39 6 34" fill="none" stroke="${C}" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>
      ${[[36, 17], [13, 31], [40, 30], [9, 17], [30, 37], [18, 11]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + (i % 2) * .5}" fill="${L}" opacity=".8"/>`).join("")}</g>`),
    weltall: () => { const P = [[8, 12], [22, 7], [38, 11], [14, 25], [28, 22], [41, 28], [9, 38], [24, 39], [36, 41]], E = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8]];
      return wrap(`${E.map(([a, b], i) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${C}" stroke-width="1.2" opacity=".55"><animate attributeName="opacity" values=".2;.8;.2" dur="${2.5 + (i % 4) * .4}s" begin="${i * .2}s" repeatCount="indefinite"/></line>`).join("")}${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 4 ? 3.2 : 2}" fill="${i === 4 ? L : C}"/>`).join("")}`); },
    rakete: () => wrap(`<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.5;0 0" dur="1.2s" repeatCount="indefinite"/>
      <path d="M24 5 C31 11 32 21 30 31 H18 C16 21 17 11 24 5Z" fill="${C}" fill-opacity=".18" stroke="${L}" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="24" cy="17" r="3.6" fill="none" stroke="${C}" stroke-width="1.6"/><path d="M18 24 L12 32 L18 31 M30 24 L36 32 L30 31" fill="none" stroke="${C}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M20 34 Q24 46 28 34" fill="${C}" fill-opacity=".35" stroke="${C}" stroke-width="1.4"><animate attributeName="d" values="M20 34 Q24 46 28 34;M20 34 Q24 41 28 34;M20 34 Q24 46 28 34" dur=".35s" repeatCount="indefinite"/></path></g>`)
  };
  function icon(n) { return (ICONS[n] || ICONS.planeten)(); }

  /* Objekt-Symbol: Farbe des Objekts als Schimmer, Form nach Art */
  function body(o) {
    o = o || {}; const col = o.color || C;
    if (o.comet) return wrap(`<path d="M30 18 L6 6 M30 20 L4 14 M31 22 L8 22" stroke="${C}" stroke-width="1.4" opacity=".55" stroke-linecap="round"/><circle cx="33" cy="22" r="7" fill="${col}" fill-opacity=".35" stroke="${L}" stroke-width="1.8"/>`);
    if (o.size) return wrap(`${star4(24, 24, 15, 0)}<circle cx="24" cy="24" r="5" fill="${col}" fill-opacity=".6"/>`);
    if (o.galaxy || o.id === "milchstrasse" || o.id === "andromeda") return ICONS.galaxie();
    if (o.cluster || o.id === "laniakea" || o.id === "lokalegruppe" || o.id === "universum") return ICONS.weltall();
    if (o.probe) return wrap(`<rect x="19" y="19" width="10" height="10" fill="${C}" fill-opacity=".2" stroke="${L}" stroke-width="1.6"/><rect x="4" y="21" width="13" height="6" fill="none" stroke="${C}" stroke-width="1.4"/><rect x="31" y="21" width="13" height="6" fill="none" stroke="${C}" stroke-width="1.4"/><path d="M24 19 V11 M19 9 Q24 14 29 9" fill="none" stroke="${C}" stroke-width="1.4"/>`);
    if (o.ring) return wrap(`<ellipse cx="24" cy="24" rx="20" ry="9" fill="none" stroke="${C}" stroke-width="1.4" stroke-dasharray="2 3"><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="30s" repeatCount="indefinite"/></ellipse>${[[8, 24], [40, 24], [24, 15], [24, 33], [13, 18], [35, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${L}"/>`).join("")}`);
    const ringed = o.id === "saturn" || o.id === "uranus";
    return wrap(`${globe(col, .62)}${ringed ? `<ellipse cx="24" cy="24" rx="22" ry="5.5" fill="none" stroke="${L}" stroke-width="1.6" transform="rotate(${o.id === "uranus" ? 80 : -16} 24 24)"/>` : ""}`);
  }
  window.AL_HOLO = { icon, body };
})();
