/* =====================================================================
   Astrolab · Astronaut:innen-Figur (SVG, Comic-Stil)
   AL_ASTRO.svg(avatar, outfit, opts) → SVG-Text
   avatar: { model: "m"|"f", skin: 0..5 }
   outfit: { suit, visor, patch, hat, pet }  (IDs aus AL_DATA.SHOP)
   ===================================================================== */
(function () {
  const SKINS = ["#F6D7C3", "#EBC09C", "#D7A27A", "#B97F56", "#8C5B3A", "#5E3D27"];
  const HAIRC = [["schwarz", "#151010"], ["dunkelbraun", "#3A2417"], ["braun", "#6B4226"], ["hellbraun", "#9A6B3E"], ["blond", "#D4AE68"], ["rot", "#A3462A"], ["grau", "#A8A8AE"]];
  const DEF_HC = [3, 2, 1, 1, 0, 0];
  const STYLES = [["kurz", "Kurz"], ["scheitel", "Scheitel"], ["buzz", "Ganz kurz"], ["locken", "Locken"], ["afro", "Afro"], ["lang", "Lang"], ["pony", "Pony"], ["dutt", "Dutt"]];
  let uid = 0;
  const shade = (hex, f) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))));
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const item = (cat, id) => {
    const S = window.AL_DATA.SHOP[cat].items;
    return S.find(i => i[0] === id) || S[0];
  };

  function pet(kind) {
    const g = (s) => `<g class="pet" transform="translate(164 176)">${s}</g>`;
    if (kind === "robo") return g(`<rect x="-14" y="-12" width="28" height="22" rx="7" fill="#C9D2E3" stroke="#6B7A99" stroke-width="2"/><circle cx="-5" cy="-1" r="3.5" fill="#38BDF8"/><circle cx="6" cy="-1" r="3.5" fill="#38BDF8"/><line x1="0" y1="-12" x2="0" y2="-20" stroke="#6B7A99" stroke-width="2"/><circle cx="0" cy="-22" r="3" fill="#F43F5E"/><rect x="-9" y="11" width="18" height="8" rx="3" fill="#94A3B8"/>`);
    if (kind === "alien") return g(`<path d="M-15 8 Q-16 -14 0 -15 Q16 -14 15 8 Q0 16 -15 8Z" fill="#7EE081" stroke="#3E9D49" stroke-width="2"/><ellipse cx="-6" cy="-3" rx="4" ry="5.5" fill="#14213D"/><ellipse cx="6" cy="-3" rx="4" ry="5.5" fill="#14213D"/><circle cx="-5" cy="-5" r="1.4" fill="#fff"/><circle cx="7" cy="-5" r="1.4" fill="#fff"/><path d="M-4 7 Q0 10 4 7" stroke="#14213D" stroke-width="1.8" fill="none"/><line x1="-6" y1="-14" x2="-10" y2="-24" stroke="#3E9D49" stroke-width="2"/><circle cx="-10" cy="-25" r="2.6" fill="#7EE081"/><line x1="6" y1="-14" x2="10" y2="-24" stroke="#3E9D49" stroke-width="2"/><circle cx="10" cy="-25" r="2.6" fill="#7EE081"/>`);
    if (kind === "katze") return g(`<circle cx="0" cy="0" r="17" fill="#BFE8FF" opacity=".5" stroke="#fff" stroke-width="2"/><path d="M-10 -4 L-11 -14 L-4 -8 Z M10 -4 L11 -14 L4 -8 Z" fill="#F59E0B"/><circle cx="0" cy="1" r="10" fill="#F59E0B"/><circle cx="-4" cy="0" r="1.8" fill="#1F2937"/><circle cx="4" cy="0" r="1.8" fill="#1F2937"/><path d="M-2 4 L0 5.5 L2 4" stroke="#1F2937" stroke-width="1.2" fill="none"/><path d="M-11 -10 Q-6 -15 -2 -14" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`);
    if (kind === "ufo") return g(`<ellipse cx="0" cy="-5" rx="9" ry="8" fill="#BFE8FF" stroke="#fff" stroke-width="1.5"/><ellipse cx="0" cy="2" rx="19" ry="6.5" fill="#A78BFA" stroke="#6D28D9" stroke-width="2"/><circle cx="-10" cy="2" r="1.8" fill="#FDE047"/><circle cx="0" cy="4" r="1.8" fill="#FDE047"/><circle cx="10" cy="2" r="1.8" fill="#FDE047"/><path d="M-6 9 L-12 22 L12 22 L6 9Z" fill="#FDE047" opacity=".25"/>`);
    return "";
  }

  function hat(kind, suit, suitDark) {
    if (kind === "antenne") return `<line x1="124" y1="34" x2="138" y2="8" stroke="#64748B" stroke-width="4" stroke-linecap="round"/><circle cx="139" cy="7" r="7" fill="#F43F5E" stroke="#9F1239" stroke-width="2"/>`;
    if (kind === "lampe") return `<circle cx="100" cy="27" r="15" fill="#FEF08A" opacity=".25"/><rect x="86" y="20" width="28" height="14" rx="5" fill="#334155" stroke="#1E293B" stroke-width="2"/><circle cx="100" cy="27" r="5" fill="#FEF9C3"/>`;
    if (kind === "ohren") return `<path d="M64 46 L60 12 L88 30 Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="3" stroke-linejoin="round"/><path d="M68 40 L66 22 L80 31 Z" fill="#FDA4AF"/><path d="M136 46 L140 12 L112 30 Z" fill="#F1F5F9" stroke="#94A3B8" stroke-width="3" stroke-linejoin="round"/><path d="M132 40 L134 22 L120 31 Z" fill="#FDA4AF"/>`;
    if (kind === "propeller") return `<rect x="97" y="12" width="6" height="16" fill="#64748B"/><ellipse cx="86" cy="11" rx="16" ry="4.5" fill="#F43F5E"/><ellipse cx="114" cy="11" rx="16" ry="4.5" fill="#3B82F6"/><circle cx="100" cy="11" r="5" fill="#FACC15" stroke="#A16207" stroke-width="1.5"/>`;
    if (kind === "krone") return `<path d="M74 32 L78 6 L90 20 L100 2 L110 20 L122 6 L126 32 Z" fill="#FACC15" stroke="#A16207" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="22" r="4" fill="#EF4444"/><circle cx="86" cy="25" r="3" fill="#3B82F6"/><circle cx="114" cy="25" r="3" fill="#22C55E"/>`;
    return "";
  }

  function patchSvg(p) {
    if (!p) return "";
    const g = s => `<g transform="translate(118 112) rotate(8)">${s}</g>`;
    if (p === "ch") return g(`<rect x="-7" y="-7" width="14" height="14" rx="2" fill="#E11D48" stroke="#7F1D1D" stroke-width=".8"/><rect x="-1.4" y="-4.5" width="2.8" height="9" fill="#fff"/><rect x="-4.5" y="-1.4" width="9" height="2.8" fill="#fff"/>`);
    return g(`<circle r="8" fill="#1E293B" stroke="#CBD5E1" stroke-width="1.5"/><text y="3.6" font-size="10" text-anchor="middle">${p}</text>`);
  }

  function face(model, skin, skinD, skinL, hair, expr, id, style) {
    const f = model === "f";
    const iris = f ? "#5B7B3A" : "#5A3A22";
    const eye = (cx, flip) => `<path d="M${cx - 5.2} 64.5 Q${cx} 60.6 ${cx + 5.2} 64.5 Q${cx} 67.6 ${cx - 5.2} 64.5Z" fill="#F8FAFC"/>
      <circle cx="${cx}" cy="64.3" r="${expr === "wow" ? 2.4 : 2.6}" fill="${iris}"/><circle cx="${cx}" cy="64.3" r="1.25" fill="#0B0B0B"/><circle cx="${cx + .9}" cy="63.4" r=".7" fill="#fff"/>
      <path d="M${cx - 5.6} 64.4 Q${cx} 60 ${cx + 5.6} 64.4" stroke="#2B1B12" stroke-width="${f ? 1.5 : 1.1}" fill="none" stroke-linecap="round"/>
      ${f ? `<path d="M${cx + (flip ? -5.4 : 5.4)} 64.2 l${flip ? -1.8 : 1.8} -1.6" stroke="#2B1B12" stroke-width="1.1" stroke-linecap="round"/>` : ""}
      <path d="M${cx - 4} 66.6 Q${cx} 68 ${cx + 4} 66.6" stroke="${skinD}" stroke-width=".7" fill="none" opacity=".6"/>`;
    const brows = f
      ? `<path d="M85.5 58.6 Q91 55.8 96 57.6" stroke="${hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M104 57.6 Q109 55.8 114.5 58.6" stroke="${hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
      : `<path d="M85 58.8 Q91 55.6 96.5 57.4" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M103.5 57.4 Q109 55.6 115 58.8" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    const nose = `<path d="M100.4 66.5 Q99.6 71 97.2 73.4 Q99.8 75.4 103 73.8" stroke="${skinD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/><ellipse cx="98.4" cy="74.2" rx="1.2" ry=".7" fill="${skinD}" opacity=".7"/><ellipse cx="102.6" cy="74.2" rx="1.2" ry=".7" fill="${skinD}" opacity=".7"/>`;
    const lipC = f ? "#C2615E" : A_mix(skinD, "#9A4A42");
    const mouth = expr === "wow"
      ? `<ellipse cx="100" cy="80.5" rx="3.6" ry="3.2" fill="#5B1A1A"/><path d="M96.4 80 Q100 76.8 103.6 80" stroke="${lipC}" stroke-width="1.4" fill="none"/>`
      : `<path d="M93.6 79.4 Q100 83.6 106.4 79.4 Q100 81.2 93.6 79.4Z" fill="${lipC}"/><path d="M94 79.4 Q97 78 100 78.9 Q103 78 106 79.4" stroke="${lipC}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M93.2 79.2 Q100 82.4 106.8 79.2" stroke="#4A1D1A" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    const hl = `<path d="M87 49 Q97 44.5 110 47.5" stroke="#fff" stroke-width="1.1" fill="none" opacity=".2"/>`;
    const curls = (pts, r) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/><path d="M${x - r * .5} ${y - r * .3} q${r * .5} -${r * .5} ${r} 0" stroke="#fff" stroke-width=".7" fill="none" opacity=".18"/>`).join("");
    const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n }, (_, i) => { const t = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [+(cx + rx * Math.cos(t)).toFixed(1), +(cy + ry * Math.sin(t)).toFixed(1)]; });
    const ST = {
      kurz: [`<path d="M81 62 Q80 40 100 39 Q120 40 119 62 Z" fill="${hair}"/>`,
        `<path d="M82 60 Q81 43 100 42 Q119 43 118 60 Q116 52 110 50 Q101 47 92 50 Q86 52 82 60Z" fill="${hair}"/>` + hl],
      scheitel: [`<path d="M81 62 Q80 40 100 39 Q120 40 119 62 Z" fill="${hair}"/>`,
        `<path d="M82 62 Q81 42 100 41 Q120 42 118.5 61 Q116 50 104 50 Q92 51 86 56 Q84 58 82 62Z" fill="${hair}"/><path d="M93 43 Q99 47 116 52" stroke="#000" stroke-width=".8" fill="none" opacity=".25"/>` + hl],
      buzz: ["", `<path d="M83.4 60 Q83 44.4 100 44 Q117 44.4 116.6 60 Q113 50.5 100 50 Q87 50.5 83.4 60Z" fill="${hair}" opacity=".9"/>`],
      locken: [curls(arc(100, 60, 19, 19, 160, 380, 13), 6.2), curls(arc(100, 51, 15, 6, 190, 350, 7), 4.4)],
      afro: [`<ellipse cx="100" cy="58" rx="27" ry="25" fill="${hair}"/>` + curls(arc(100, 58, 25, 23, 180, 360, 11), 5),
        `<path d="M83 62 Q83 48 100 47.5 Q117 48 117 62 Q113 53 100 52.5 Q87 53 83 62Z" fill="${hair}"/>`],
      lang: [`<path d="M80 60 Q78 38 100 37 Q122 38 120 60 L123 96 Q112 99 106 92 L94 92 Q88 99 77 96 Z" fill="${hair}"/>`,
        `<path d="M81.5 62 Q81 42 100 41 Q119 42 118.5 62 Q115 50 106 47.5 Q96 52 84 60Z" fill="${hair}"/><path d="M82 62 Q81 76 84 86" stroke="${hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M118 62 Q119 76 116 86" stroke="${hair}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` + hl],
      pony: [`<path d="M79 60 Q78 38 100 37 Q122 38 121 60 L121.5 84 Q116 89 111 84 L89 84 Q84 89 78.5 84Z" fill="${hair}"/>`,
        `<path d="M82.4 59 Q82 41.5 100 41 Q118 41.5 117.6 59 Q113 55.4 107 56.4 Q100 54.6 93 56.4 Q87 55.4 82.4 59Z" fill="${hair}"/>` + hl],
      dutt: [`<path d="M81 62 Q80 41 100 40 Q120 41 119 62Z" fill="${hair}"/><circle cx="100" cy="39" r="8" fill="${hair}"/>`,
        `<path d="M82.5 60 Q82 43 100 42.5 Q118 43 117.5 60 Q112 49 100 48.5 Q88 49 82.5 60Z" fill="${hair}"/><path d="M90 46 Q100 43 110 46 M88 50 Q100 45.5 112 50" stroke="#fff" stroke-width=".7" fill="none" opacity=".2"/>`]
    };
    const [hairBack, hairFront] = ST[style] || ST[f ? "lang" : "kurz"];
    return `<rect x="70" y="30" width="60" height="72" fill="#162033"/>
      ${hairBack}
      <path d="M92 84 L92 100 L108 100 L108 84Z" fill="${skinD}"/>
      <ellipse cx="82.6" cy="67" rx="2.6" ry="4.4" fill="${skinD}"/><ellipse cx="117.4" cy="67" rx="2.6" ry="4.4" fill="${skinD}"/>
      <path d="M83 62 Q83 46 100 45.5 Q117 46 117 62 Q117 76 111 83 Q106 89 100 89.5 Q94 89 89 83 Q83 76 83 62Z" fill="url(#${id}k)"/>
      <path d="M89 83 Q94 89 100 89.5 Q106 89 111 83 Q106 86.4 100 86.6 Q94 86.4 89 83Z" fill="${skinD}" opacity=".35"/>
      <ellipse cx="90" cy="74" rx="4" ry="2.6" fill="#E57373" opacity="${f ? .22 : .1}"/><ellipse cx="110" cy="74" rx="4" ry="2.6" fill="#E57373" opacity="${f ? .22 : .1}"/>
      ${hairFront}${brows}${eye(91, true)}${eye(109, false)}${nose}${mouth}
      <path d="M118 70 Q114 82 104 83.5" stroke="#1F2937" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="103.4" cy="83.6" r="1.6" fill="#111827"/>`;
  }
  const A_mix = (a, b) => a;

  function svg(avatar, outfit, opts) {
    avatar = avatar || { model: "m", skin: 1 }; outfit = outfit || {}; opts = opts || {};
    const id = "a" + (++uid);
    const suitI = item("suit", outfit.suit), visI = item("visor", outfit.visor), patI = item("patch", outfit.patch), hatI = item("hat", outfit.hat), petI = item("pet", outfit.pet);
    const galaxy = suitI[3] === "galaxy", flame = suitI[3] === "flame";
    const base = galaxy ? "#4C3A9E" : flame ? "#E8590C" : suitI[3];
    const white = base === "#F4F6FB";
    const light = shade(base, .35), dark = shade(base, white ? -.3 : -.42), line = shade(base, white ? -.48 : -.6);
    const skin = SKINS[avatar.skin] || SKINS[1], hair = HAIRC[avatar.hc != null ? avatar.hc : DEF_HC[avatar.skin] || 1][1];
    const skinD = shade(skin, -.28), skinL = shade(skin, .25);
    const S = `url(#${id}s)`;
    const vis = visI[3];
    const tint = vis === "mirror" ? `<ellipse cx="100" cy="66" rx="26" ry="28" fill="url(#${id}m)" opacity=".86"/>`
      : vis === "#BFE8FF" ? "" : `<ellipse cx="100" cy="66" rx="26" ry="28" fill="${vis}" opacity="${vis === "#FFCF5A" ? .55 : .32}"/>`;
    const limb = (d, w) => `<path d="${d}" stroke="${line}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${S}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const fold = d => `<path d="${d}" stroke="${line}" stroke-width="1.1" fill="none" opacity=".35" stroke-linecap="round"/>`;
    const ring = (x, y, w, r) => `<rect x="${x - w / 2}" y="${y - 3.5}" width="${w}" height="7" rx="2.5" fill="url(#${id}t)" stroke="#475569" stroke-width="1" transform="rotate(${r || 0} ${x} ${y})"/>`;
    const glove = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 9}" y="${y - 8}" width="18" height="8" rx="3" fill="url(#${id}t)" stroke="#475569" stroke-width="1"/><path d="M${x - 9} ${y} Q${x - 11} ${y + 14} ${x - 3} ${y + 17} Q${x + 6} ${y + 18} ${x + 9} ${y + 9} L${x + 9} ${y}Z" fill="#D7DCE3" stroke="#6B7280" stroke-width="1.2"/><path d="M${x - 4} ${y + 6} v7 M${x} ${y + 6} v8 M${x + 4} ${y + 6} v7" stroke="#9CA3AF" stroke-width="1"/><path d="M${x + 9} ${y + 4} q5 2 3 8" stroke="#6B7280" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
    const armR = opts.wave
      ? limb("M131 112 Q150 104 154 84 L156 52", 21) + ring(152, 84, 24, -78) + glove(156, 44, 180)
      : limb("M131 112 Q146 140 144 162 L141 194", 21) + ring(145, 160, 24, 5) + glove(141, 200, -6);
    return `<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg" class="astro${opts.cls ? " " + opts.cls : ""}" role="img" aria-label="Astronaut:in">
  <defs>
    <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="56" y1="0" x2="146" y2="0">
      ${galaxy ? `<stop offset="0" stop-color="#6D3FD6"/><stop offset=".5" stop-color="#3B2A8E"/><stop offset="1" stop-color="#14123F"/>` : flame ? `<stop offset="0" stop-color="#FF9F1C"/><stop offset=".45" stop-color="#E8590C"/><stop offset="1" stop-color="#7C1D06"/>` : `<stop offset="0" stop-color="${light}"/><stop offset=".42" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/>`}
    </linearGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset=".5" stop-color="#94A3B8"/><stop offset="1" stop-color="#64748B"/></linearGradient>
    <linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E5E7EB"/><stop offset="1" stop-color="#9CA3AF"/></linearGradient>
    <radialGradient id="${id}h" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#E2E8F0"/><stop offset="1" stop-color="#94A3B8"/></radialGradient>
    <radialGradient id="${id}k" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="${skinL}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${skinD}"/></radialGradient>
    <radialGradient id="${id}g" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#BFE3FF" stop-opacity=".05"/><stop offset=".8" stop-color="#7DB3E8" stop-opacity=".22"/><stop offset="1" stop-color="#1E3A5F" stop-opacity=".6"/></radialGradient>
    <linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".45" stop-color="#94A3B8"/><stop offset=".55" stop-color="#E2E8F0"/><stop offset="1" stop-color="#475569"/></linearGradient>
    <clipPath id="${id}v"><ellipse cx="100" cy="66" rx="26" ry="28"/></clipPath>
    <linearGradient id="${id}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FFC233"/><stop offset="1" stop-color="#FF6A00" stop-opacity=".2"/></linearGradient>
    ${window.AL_FX ? window.AL_FX.defs(id) : ""}
  </defs>
  ${opts.noPet ? "" : `<g transform="translate(0 92)">${pet(petI[3])}</g>`}
  <rect x="58" y="94" width="84" height="110" rx="9" fill="url(#${id}p)" stroke="#6B7280" stroke-width="1.5" filter="url(#${id}v3s)"/>
  <rect x="64" y="90" width="18" height="8" rx="2" fill="#9CA3AF"/><rect x="118" y="90" width="18" height="8" rx="2" fill="#9CA3AF"/>
  <g filter="url(#${id}v3)"><rect x="68" y="186" width="38" height="110" fill="none"/>${limb("M89 196 L85 246 L87 288", 25)}</g><g filter="url(#${id}v3)"><rect x="94" y="186" width="38" height="110" fill="none"/>${limb("M111 196 L115 246 L113 288", 25)}</g>
  <ellipse cx="85" cy="246" rx="12.5" ry="9" fill="${S}" stroke="${line}" stroke-width="1.2"/><ellipse cx="115" cy="246" rx="12.5" ry="9" fill="${S}" stroke="${line}" stroke-width="1.2"/>
  ${flame ? `<g fill="url(#${id}fl)"><path d="M74 286 Q75 266 79 272 Q80 250 85 264 Q88 238 92 262 Q95 252 99 286Z"><animate attributeName="opacity" values="1;.8;1" dur=".9s" repeatCount="indefinite"/></path><path d="M101 286 Q102 258 106 266 Q109 240 113 262 Q117 250 120 270 Q123 262 126 286Z"><animate attributeName="opacity" values=".85;1;.85" dur="1.1s" repeatCount="indefinite"/></path></g>` : ""}
  ${fold("M78 224 q7 3 14 0")}${fold("M108 226 q7 3 14 0")}${fold("M79 266 q8 3 15 0")}${fold("M106 266 q8 3 15 0")}
  ${ring(87, 284, 26)}${ring(113, 284, 26)}
  <g filter="url(#${id}v3f)"><path d="M73 288 L100 288 L101 306 Q101 312 95 312 L71 312 Q66 312 67 306 Z" fill="#C7CDD6" stroke="#4B5563" stroke-width="1.5"/><rect x="66" y="306" width="36" height="6" rx="2" fill="#374151"/>
  <path d="M100 288 L127 288 L133 306 Q134 312 129 312 L105 312 Q99 312 99 306 Z" fill="#B8BFC9" stroke="#4B5563" stroke-width="1.5"/><rect x="98" y="306" width="36" height="6" rx="2" fill="#374151"/></g>
  <path d="M74 186 L126 186 L125 206 Q100 216 75 206Z" fill="${S}" stroke="${line}" stroke-width="1.5"/>
  <g filter="url(#${id}v3)"><rect x="40" y="100" width="42" height="102" fill="none"/>${limb("M69 112 Q54 140 56 162 L59 194", 21)}</g>${ring(55, 160, 24, -5)}<g filter="url(#${id}v3f)">${glove(59, 200, 6)}</g>
  <path d="M66 102 Q60 140 72 188 L128 188 Q140 140 134 102 Q100 92 66 102Z" fill="${S}" stroke="${line}" stroke-width="1.6" filter="url(#${id}v3s)"/>
  ${flame ? `<path d="M70 186 Q73 166 79 174 Q83 150 90 170 Q95 146 101 168 Q107 150 112 172 Q118 156 122 176 Q127 168 130 186Z" fill="url(#${id}fl)"><animate attributeName="opacity" values="1;.82;1" dur="1s" repeatCount="indefinite"/></path>` : ""}
  ${galaxy ? `<g fill="#fff" opacity=".8"><circle cx="78" cy="170" r=".9"/><circle cx="124" cy="128" r="1.1"/><circle cx="114" cy="176" r=".8"/><circle cx="72" cy="124" r=".8"/><circle cx="96" cy="160" r=".7"/></g>` : ""}
  ${fold("M74 150 q6 4 4 14")}${fold("M126 150 q-6 4 -4 14")}${fold("M86 172 q14 4 28 0")}
  <rect x="70" y="182" width="60" height="9" rx="3" fill="url(#${id}t)" stroke="#475569" stroke-width="1.2"/>
  <path d="M84 146 Q70 154 72 182" stroke="#2563EB" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M116 146 Q130 154 128 182" stroke="#DC2626" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <rect x="80" y="120" width="40" height="28" rx="3" fill="#E5E7EB" stroke="#4B5563" stroke-width="1.4" filter="url(#${id}v3f)"/>
  <rect x="85" y="124" width="17" height="9" rx="1" fill="#0F172A"/><path d="M87 130 l3 -3 3 2 3 -4 3 2" stroke="#4ADE80" stroke-width="1" fill="none"/>
  <circle cx="110" cy="128.5" r="3.4" fill="#475569"/><circle cx="110" cy="128.5" r="1.4" fill="#CBD5E1"/>
  <rect x="85" y="137" width="5" height="6" rx="1" fill="#F59E0B"/><rect x="92" y="137" width="5" height="6" rx="1" fill="#64748B"/><rect x="99" y="137" width="5" height="6" rx="1" fill="#64748B"/><circle cx="111" cy="140" r="2.4" fill="#EF4444"/>
  ${patchSvg(patI[3])}
  ${ring(70, 110, 24, -50)}${ring(130, 110, 24, 50)}
  <g filter="url(#${id}v3)"><rect x="118" y="${opts.wave ? 28 : 100}" width="52" height="${opts.wave ? 96 : 116}" fill="none"/>${armR}</g>
  <rect x="71" y="92" width="58" height="13" rx="5" fill="url(#${id}t)" stroke="#475569" stroke-width="1.3"/>
  <g transform="translate(100 62) scale(.735) translate(-100 -74)">${hat(hatI[3])}</g>
  <circle cx="100" cy="62" r="36" fill="url(#${id}h)" stroke="#64748B" stroke-width="1.6" filter="url(#${id}v3s)"/>
  <path d="M68 74 Q66 40 100 33 Q134 40 132 74" stroke="${galaxy ? "#6D3FD6" : flame ? "#FF9F1C" : white ? "#CBD5E1" : base}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="66" rx="29" ry="31" fill="#334155"/>
  <g clip-path="url(#${id}v)">${face(avatar.model, skin, skinD, skinL, hair, opts.expr, id, avatar.hair || (avatar.model === "f" ? "lang" : "kurz"))}</g>
  <ellipse cx="100" cy="66" rx="26" ry="28" fill="url(#${id}g)"/>
  ${tint}
  <path d="M80 50 Q87 41 99 39.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/><path d="M115 86 Q120 81 122 74" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".35"/>
  <rect x="61" y="52" width="9" height="16" rx="3" fill="#475569" stroke="#1E293B" stroke-width="1"/><circle cx="65.5" cy="57" r="2.4" fill="#FEF3C7"/><circle cx="65.5" cy="63.5" r="1.6" fill="#1E293B"/>
  <rect x="130" y="52" width="9" height="16" rx="3" fill="#475569" stroke="#1E293B" stroke-width="1"/><circle cx="134.5" cy="57" r="2.4" fill="#FEF3C7"/><circle cx="134.5" cy="63.5" r="1.6" fill="#1E293B"/>
</svg>`;
  }

  /* Nur der Kopf (für runde Profilbilder) */
  function head(avatar, outfit) {
    return svg(avatar, outfit, { noPet: true }).replace('viewBox="0 0 200 320"', 'viewBox="52 18 96 96"');
  }

  /* Nur das Gesicht im Visier (für die Frisuren-Auswahl) */
  function face2(avatar) { return svg(avatar, {}, { noPet: true }).replace('viewBox="0 0 200 320"', 'viewBox="70 34 60 60"'); }

  window.AL_ASTRO = { svg, head, face: face2, SKINS, HAIRC, STYLES, DEF_HC, shade };
})();
