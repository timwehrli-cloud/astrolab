/* =====================================================================
   Astrolab · Animiertes Logo
   AL_LOGO.mark(opts)  – Bildmarke (Planet, Ring, kreisende Rakete, Sterne)
   AL_LOGO.full(opts)  – Bildmarke + Schriftzug «Astrolab»
   opts.still = true   – ohne Animation (z. B. für PDF/Favicon)
   ===================================================================== */
(function () {
  let uid = 0;
  const ORBIT = "M8.6 76.7 A54 17 -18 1 0 111.4 43.3 A54 17 -18 1 0 8.6 76.7";   // Ellipse um den Planeten (geneigt)

  function rocket(id) {
    return `<g><path d="M-9 0 Q-14 -2.6 -20 0 Q-14 2.6 -9 0Z" fill="url(#${id}fl)"><animate attributeName="d" dur=".18s" repeatCount="indefinite" values="M-9 0 Q-14 -2.6 -20 0 Q-14 2.6 -9 0Z;M-9 0 Q-15 -3.2 -24 0 Q-15 3.2 -9 0Z;M-9 0 Q-14 -2.6 -20 0 Q-14 2.6 -9 0Z"/></path>
      <path d="M-9 -3.4 L3 -3.4 Q10 -3 12 0 Q10 3 3 3.4 L-9 3.4Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width=".7"/>
      <path d="M3 -3.4 Q10 -3 12 0 Q10 3 3 3.4Z" fill="#EF4444"/>
      <path d="M-8 -3.4 L-12 -7 L-5 -3.4Z M-8 3.4 L-12 7 L-5 3.4Z" fill="#EF4444"/>
      <circle cx="-1" cy="0" r="1.8" fill="#38BDF8" stroke="#1E293B" stroke-width=".6"/></g>`;
  }

  function mark(opts) {
    opts = opts || {}; const id = "lg" + (++uid), still = !!opts.still;
    const A = (s) => still ? "" : s;
    const spark = (x, y, r, d, b) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#FFE58A">${A(`<animateTransform attributeName="transform" type="scale" additive="sum" values="1;.3;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.35;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/>`)}</path>`;
    const sparkle = (x, y, r, d, b) => `<g transform="translate(${x} ${y})">${spark(0, 0, r, d, b)}</g>`;
    const dur = opts.speed || 7;
    const rk = still ? "" : `<g>${rocket(id)}<animateMotion dur="${dur}s" repeatCount="indefinite" rotate="auto" path="${ORBIT}"/></g>`;
    const rkStill = still ? `<g transform="translate(92 76) rotate(-28)">${rocket(id)}</g>` : "";
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="al-logo" role="img" aria-label="Astrolab">
  <defs>
    <radialGradient id="${id}pl" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#C4B5FD"/><stop offset=".35" stop-color="#8B5CF6"/><stop offset=".75" stop-color="#4C1D95"/><stop offset="1" stop-color="#1E1048"/></radialGradient>
    <linearGradient id="${id}rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FDE68A" stop-opacity=".2"/><stop offset=".3" stop-color="#FFD54A"/><stop offset=".7" stop-color="#FF8A4C"/><stop offset="1" stop-color="#FF5FA2" stop-opacity=".3"/></linearGradient>
    <linearGradient id="${id}fl" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFF7AE"/><stop offset=".4" stop-color="#FFB020"/><stop offset="1" stop-color="#FF5A5A" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}gl" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#8B5CF6" stop-opacity=".55"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="1"><stop offset=".45" stop-color="#0B0620" stop-opacity="0"/><stop offset="1" stop-color="#0B0620" stop-opacity=".7"/></linearGradient>
    <clipPath id="${id}pc"><circle cx="60" cy="60" r="27"/></clipPath>
    <clipPath id="${id}back"><path d="M-20 -40 L140 -40 L140 34 L-20 86Z"/></clipPath>
    <clipPath id="${id}front"><path d="M-20 86 L140 34 L140 160 L-20 160Z"/></clipPath>
  </defs>
  <circle cx="60" cy="60" r="44" fill="url(#${id}gl)">${A(`<animate attributeName="r" values="42;46;42" dur="4s" repeatCount="indefinite"/>`)}</circle>
  ${sparkle(14, 20, 5, 2.2, 0)}${sparkle(104, 16, 4, 2.8, .7)}${sparkle(108, 96, 3.5, 2.4, 1.3)}${sparkle(18, 100, 3, 3, .4)}
  <!-- Ring hinten + Rakete hinten -->
  <g clip-path="url(#${id}back)"><ellipse cx="60" cy="60" rx="50" ry="13" transform="rotate(-18 60 60)" fill="none" stroke="url(#${id}rg)" stroke-width="5"/>
    <path d="${ORBIT}" fill="none" stroke="#7DD3FC" stroke-width="1.2" stroke-dasharray="2 6" opacity=".5">${A(`<animate attributeName="stroke-dashoffset" values="0;-40" dur="2s" repeatCount="indefinite"/>`)}</path>${rk}</g>
  <!-- Planet -->
  <circle cx="60" cy="60" r="27" fill="url(#${id}pl)"/>
  <g clip-path="url(#${id}pc)" opacity=".55">
    <g>${A(`<animateTransform attributeName="transform" type="translate" values="0 0;-60 0" dur="12s" repeatCount="indefinite"/>`)}
      ${[0, 60].map(o => `<path d="M${10 + o} 47 q15 -5 30 0 t30 0" stroke="#DDD6FE" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M${4 + o} 58 q15 4 30 0 t30 0" stroke="#A78BFA" stroke-width="5" fill="none" opacity=".8"/><path d="M${14 + o} 70 q15 -4 30 0 t30 0" stroke="#C4B5FD" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="${48 + o}" cy="66" r="4" fill="#6D28D9" opacity=".8"/>`).join("")}
    </g>
  </g>
  <circle cx="60" cy="60" r="27" fill="url(#${id}sh)"/>
  <path d="M42 44 Q50 36 62 35" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>
  <circle cx="60" cy="60" r="27.5" fill="none" stroke="#C4B5FD" stroke-width="1" opacity=".6"/>
  <!-- Ring vorne + Rakete vorne -->
  <g clip-path="url(#${id}front)"><ellipse cx="60" cy="60" rx="50" ry="13" transform="rotate(-18 60 60)" fill="none" stroke="url(#${id}rg)" stroke-width="5"/>
    <path d="${ORBIT}" fill="none" stroke="#7DD3FC" stroke-width="1.2" stroke-dasharray="2 6" opacity=".5">${A(`<animate attributeName="stroke-dashoffset" values="0;-40" dur="2s" repeatCount="indefinite"/>`)}</path>${rk}${rkStill}</g>
</svg>`;
  }

  function full(opts) {
    opts = opts || {};
    return `<span class="al-full${opts.big ? " big" : ""}">${mark(opts)}<span class="al-word"><b>Astrolab</b>${opts.sub ? `<small>${opts.sub}</small>` : ""}</span></span>`;
  }

  window.AL_LOGO = { mark, full };
})();
