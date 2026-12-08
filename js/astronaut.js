/* =====================================================================
   Astrolab · Astronaut:innen-Figur (SVG, Comic-Stil)
   AL_ASTRO.svg(avatar, outfit, opts) → SVG-Text
   avatar: { model: "m"|"f", skin: 0..5 }
   outfit: { suit, visor, patch, hat, pet }  (IDs aus AL_DATA.SHOP)
   ===================================================================== */
(function () {
  const SKINS = ["#FBE0CC", "#F4C9A4", "#E2A97E", "#C68657", "#9A6440", "#6B4429"];
  const HAIR = ["#3B2A1E", "#5A3A22", "#2A1C14", "#1E1510", "#17110D", "#120D0A"];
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
    if (kind === "antenne") return `<line x1="124" y1="34" x2="138" y2="8" stroke="${suitDark}" stroke-width="4" stroke-linecap="round"/><circle cx="139" cy="7" r="7" fill="#F43F5E" stroke="#9F1239" stroke-width="2"/>`;
    if (kind === "lampe") return `<circle cx="100" cy="27" r="15" fill="#FEF08A" opacity=".25"/><rect x="86" y="20" width="28" height="14" rx="5" fill="#334155" stroke="#1E293B" stroke-width="2"/><circle cx="100" cy="27" r="5" fill="#FEF9C3"/>`;
    if (kind === "ohren") return `<path d="M64 46 L60 12 L88 30 Z" fill="${suit}" stroke="${suitDark}" stroke-width="3" stroke-linejoin="round"/><path d="M68 40 L66 22 L80 31 Z" fill="#FDA4AF"/><path d="M136 46 L140 12 L112 30 Z" fill="${suit}" stroke="${suitDark}" stroke-width="3" stroke-linejoin="round"/><path d="M132 40 L134 22 L120 31 Z" fill="#FDA4AF"/>`;
    if (kind === "propeller") return `<rect x="97" y="12" width="6" height="16" fill="#64748B"/><ellipse cx="86" cy="11" rx="16" ry="4.5" fill="#F43F5E"/><ellipse cx="114" cy="11" rx="16" ry="4.5" fill="#3B82F6"/><circle cx="100" cy="11" r="5" fill="#FACC15" stroke="#A16207" stroke-width="1.5"/>`;
    if (kind === "krone") return `<path d="M74 32 L78 6 L90 20 L100 2 L110 20 L122 6 L126 32 Z" fill="#FACC15" stroke="#A16207" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="22" r="4" fill="#EF4444"/><circle cx="86" cy="25" r="3" fill="#3B82F6"/><circle cx="114" cy="25" r="3" fill="#22C55E"/>`;
    return "";
  }

  function patchSvg(p) {
    if (!p) return "";
    if (p === "ch") return `<g transform="translate(70 132)"><rect width="16" height="16" rx="3" fill="#E11D48"/><rect x="6.5" y="3" width="3" height="10" fill="#fff"/><rect x="3" y="6.5" width="10" height="3" fill="#fff"/></g>`;
    return `<circle cx="78" cy="140" r="10" fill="#fff" stroke="#CBD5E1" stroke-width="1.5"/><text x="78" y="144.5" font-size="12" text-anchor="middle">${p}</text>`;
  }

  function face(model, skin, hair, expr) {
    const eyes = expr === "wow"
      ? `<circle cx="89" cy="78" r="4.2" fill="#1F2937"/><circle cx="111" cy="78" r="4.2" fill="#1F2937"/>`
      : `<ellipse cx="89" cy="78" rx="3.6" ry="4.6" fill="#1F2937"/><ellipse cx="111" cy="78" rx="3.6" ry="4.6" fill="#1F2937"/>`;
    const glint = `<circle cx="90.3" cy="76.3" r="1.3" fill="#fff"/><circle cx="112.3" cy="76.3" r="1.3" fill="#fff"/>`;
    const mouth = expr === "wow" ? `<ellipse cx="100" cy="93" rx="4.5" ry="5.5" fill="#7F1D1D"/>` : `<path d="M91 90 Q100 99 109 90" stroke="#7F1D1D" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    const cheeks = `<circle cx="82" cy="88" r="4" fill="#F87171" opacity=".35"/><circle cx="118" cy="88" r="4" fill="#F87171" opacity=".35"/>`;
    let hairBack = "", hairFront;
    if (model === "f") {
      hairBack = `<path d="M70 80 Q68 50 100 48 Q132 50 130 80 L132 108 Q118 112 114 100 L86 100 Q82 112 68 108 Z" fill="${hair}"/>`;
      hairFront = `<path d="M73 74 Q76 50 100 50 Q124 50 127 74 Q116 62 104 64 Q100 58 96 64 Q84 62 73 74Z" fill="${hair}"/>`;
    } else {
      hairFront = `<path d="M73 74 Q72 50 100 49 Q128 50 127 74 Q124 63 113 62 Q104 54 92 60 Q80 60 73 74Z" fill="${hair}"/>`;
    }
    const lashes = model === "f" ? `<path d="M84.5 74.5 L82.5 72.5 M93.5 74.5 L95.5 72.5 M106.5 74.5 L104.5 72.5 M115.5 74.5 L117.5 72.5" stroke="#1F2937" stroke-width="1.6" stroke-linecap="round"/>` : "";
    return `${hairBack}<ellipse cx="100" cy="80" rx="27" ry="28" fill="${skin}"/><circle cx="73" cy="82" r="4" fill="${skin}"/><circle cx="127" cy="82" r="4" fill="${skin}"/>${hairFront}${eyes}${glint}${lashes}${cheeks}${mouth}`;
  }

  function svg(avatar, outfit, opts) {
    avatar = avatar || { model: "m", skin: 1 }; outfit = outfit || {}; opts = opts || {};
    const id = "a" + (++uid);
    const suitI = item("suit", outfit.suit), visI = item("visor", outfit.visor), patI = item("patch", outfit.patch), hatI = item("hat", outfit.hat), petI = item("pet", outfit.pet);
    const galaxy = suitI[3] === "galaxy";
    const suit = galaxy ? `url(#${id}g)` : suitI[3];
    const base = galaxy ? "#4C3A9E" : suitI[3];
    const dark = shade(base, base === "#F4F6FB" ? -0.22 : -0.3);
    const light = shade(base, 0.25);
    const skin = SKINS[avatar.skin] || SKINS[1], hair = HAIR[avatar.skin] || HAIR[1];
    const vis = visI[3];
    const tint = vis === "mirror" ? `<circle cx="100" cy="76" r="37" fill="url(#${id}m)" opacity=".82"/>`
      : vis === "#BFE8FF" ? "" : `<circle cx="100" cy="76" r="37" fill="${vis}" opacity="${vis === "#FFCF5A" ? .5 : .32}"/>`;
    const wave = opts.wave;
    const armL = `<g transform="rotate(14 60 122)"><rect x="48" y="118" width="22" height="54" rx="11" fill="${suit}" stroke="${dark}" stroke-width="3"/><circle cx="59" cy="174" r="10" fill="${dark}"/></g>`;
    const armR = wave
      ? `<g transform="rotate(-150 140 122)"><rect x="130" y="118" width="22" height="54" rx="11" fill="${suit}" stroke="${dark}" stroke-width="3"/><circle cx="141" cy="174" r="10" fill="${dark}"/></g>`
      : `<g transform="rotate(-14 140 122)"><rect x="130" y="118" width="22" height="54" rx="11" fill="${suit}" stroke="${dark}" stroke-width="3"/><circle cx="141" cy="174" r="10" fill="${dark}"/></g>`;
    return `<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" class="astro${opts.cls ? " " + opts.cls : ""}" role="img" aria-label="Astronaut:in">
  <defs>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B1B6B"/><stop offset=".5" stop-color="#6D3FD6"/><stop offset="1" stop-color="#1E3A8A"/></linearGradient>
    <linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".45" stop-color="#94A3B8"/><stop offset=".55" stop-color="#E2E8F0"/><stop offset="1" stop-color="#64748B"/></linearGradient>
    <clipPath id="${id}v"><circle cx="100" cy="76" r="37"/></clipPath>
  </defs>
  ${opts.noPet ? "" : pet(petI[3])}
  <rect x="58" y="108" width="84" height="80" rx="16" fill="${shade(base === "#F4F6FB" ? "#CBD5E1" : base, -0.15)}" stroke="${dark}" stroke-width="3"/>
  <rect x="74" y="176" width="22" height="44" rx="9" fill="${suit}" stroke="${dark}" stroke-width="3"/>
  <rect x="104" y="176" width="22" height="44" rx="9" fill="${suit}" stroke="${dark}" stroke-width="3"/>
  <rect x="70" y="210" width="28" height="20" rx="8" fill="#5B6478" stroke="#3A4150" stroke-width="3"/>
  <rect x="102" y="210" width="28" height="20" rx="8" fill="#5B6478" stroke="#3A4150" stroke-width="3"/>
  ${armL}
  <rect x="62" y="110" width="76" height="80" rx="26" fill="${suit}" stroke="${dark}" stroke-width="3"/>
  ${galaxy ? `<g fill="#fff"><circle cx="76" cy="168" r="1.2"/><circle cx="124" cy="126" r="1.4"/><circle cx="118" cy="176" r="1"/><circle cx="70" cy="120" r="1"/></g>` : ""}
  <rect x="88" y="130" width="34" height="24" rx="6" fill="${shade(base, base === "#F4F6FB" ? -0.08 : -0.45)}" stroke="${dark}" stroke-width="2"/>
  <circle cx="97" cy="142" r="3.5" fill="#F43F5E"/><circle cx="106" cy="142" r="3.5" fill="#22C55E"/><circle cx="115" cy="142" r="3.5" fill="#38BDF8"/>
  <rect x="62" y="172" width="76" height="9" fill="${dark}"/><rect x="94" y="171" width="12" height="11" rx="2" fill="#FACC15"/>
  ${patchSvg(patI[3])}
  ${armR}
  <rect x="74" y="112" width="52" height="12" rx="6" fill="${dark}"/>
  ${hat(hatI[3], suit, dark)}
  <circle cx="100" cy="74" r="49" fill="${suit}" stroke="${dark}" stroke-width="3.5"/>
  <circle cx="100" cy="76" r="39" fill="${dark}"/>
  <circle cx="100" cy="76" r="37" fill="#BFE8FF"/>
  <g clip-path="url(#${id}v)">${face(avatar.model, skin, hair, opts.expr)}</g>
  ${tint}
  <path d="M74 60 Q82 44 100 41" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
  <circle cx="122" cy="52" r="3" fill="#fff" opacity=".7"/>
  <circle cx="58" cy="78" r="6" fill="${light}" stroke="${dark}" stroke-width="2"/><circle cx="142" cy="78" r="6" fill="${light}" stroke="${dark}" stroke-width="2"/>
</svg>`;
  }

  /* Nur der Kopf (für runde Profilbilder) */
  function head(avatar, outfit) {
    return svg(avatar, outfit, { noPet: true }).replace('viewBox="0 0 200 240"', 'viewBox="35 2 130 130"');
  }

  window.AL_ASTRO = { svg, head, SKINS, shade };
})();
