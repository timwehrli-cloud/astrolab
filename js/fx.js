/* =====================================================================
   Astrolab · gemeinsame 3D-Effekte für alle SVG-Bilder
   Licht kommt überall von links oben (wie auf der Mondbasis).
   AL_FX.defs(id)  – SVG-Filter: #{id}v3 (rundet Flächen ab: Licht, Schatten, Glanz), #{id}v3s (sanfter, für grosse Flächen),
                     #{id}sh (weicher Schatten), Muster #{id}grain (feines Korn)
   AL_FX.grain()   – Bild mit feinem Korn (einmal erzeugt)
   ===================================================================== */
(function () {
  let G = null;
  function grain() {
    if (G !== null) return G;
    try {
      const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), im = g.createImageData(256, 256);
      let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < im.data.length; i += 4) { const v = r(); im.data[i] = im.data[i + 1] = im.data[i + 2] = v < .5 ? 0 : 255; im.data[i + 3] = Math.floor(Math.abs(v - .5) * 2 * 60); }
      g.putImageData(im, 0, 0); G = c.toDataURL();
    } catch (e) { G = ""; }
    return G;
  }
  /* blur = wie stark die Kanten gerundet werden (in Bild-Einheiten) */
  const bevel = (fid, blur, scale, spec, amb) => `<filter id="${fid}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="${scale}" diffuseConstant="1" lighting-color="#FFFFFF" result="d"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting>
      <feComponentTransfer in="d" result="d2"><feFuncR type="linear" slope="1" intercept="${amb}"/><feFuncG type="linear" slope="1" intercept="${amb}"/><feFuncB type="linear" slope="1" intercept="${amb}"/></feComponentTransfer>
      <feComposite in="SourceGraphic" in2="d2" operator="arithmetic" k1="1.04" k2="0" k3="0" k4="0" result="lit"/>
      <feSpecularLighting in="b" surfaceScale="${scale}" specularConstant="${spec}" specularExponent="24" lighting-color="#FFFFFF" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="lit" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="o"/>
      <feComposite in="o" in2="SourceAlpha" operator="in"/>
    </filter>`;
  function defs(id) {
    return `${bevel(id + "v3", 3, 3.2, .5, .2)}${bevel(id + "v3s", 7, 5, .35, .22)}${bevel(id + "v3f", 1.6, 2.2, .45, .2)}
      <filter id="${id}sh" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
      <pattern id="${id}grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${grain()}" width="256" height="256"/></pattern>`;
  }
  window.AL_FX = { defs, grain };
})();
