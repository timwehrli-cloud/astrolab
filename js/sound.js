/* =====================================================================
   Astrolab · Töne (alles live erzeugt mit Web Audio, keine Dateien)
   AL_SOUND.play("blip" | "chime" | "coin" | "fanfare" | "error" | "radio" | "beep" | "go" | "launch")
   AL_SOUND.ambient(true/false)   – leiser Weltraum-Klangteppich
   AL_SOUND.on / setOn(bool)       – Ton an/aus (wird auf dem Gerät gespeichert)
   ===================================================================== */
(function () {
  let ctx = null, master = null, amb = null, wantAmb = false;
  const KEY = "astrolab.sound";
  let on = (() => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } })();
  let classOff = false;

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? .7 : 0; master.connect(ctx.destination);
    return ctx;
  }
  // Browser erlauben Ton erst nach einer Berührung
  ["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, () => { init(); if (ctx && ctx.state === "suspended") ctx.resume(); if (wantAmb && !amb) startAmb(); }, { passive: true }));

  const now = () => ctx.currentTime;
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f, t, a, peak, d, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, peak, d); o.connect(g); g.connect(master); o.start(t); o.stop(t + a + d + .05);
  }
  let NOISE = null;
  function noise(sec) {
    if (!NOISE) { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NOISE = b; }
    const s = ctx.createBufferSource(); s.buffer = NOISE; s.loop = sec > 2; return s;
  }

  const FX = {
    blip() { const t = now(); tone("sine", 880, t, .005, .12, .07, 1320); },
    beep() { const t = now(); tone("sine", 660, t, .01, .2, .16); },
    go() { const t = now(); tone("sine", 990, t, .01, .22, .35); tone("triangle", 1485, t, .01, .08, .3); },
    error() { const t = now(); tone("sawtooth", 160, t, .01, .09, .22, 110); },
    coin() { const t = now(); tone("square", 988, t, .005, .06, .08); tone("square", 1319, t + .08, .005, .06, .28); },
    chime() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone("triangle", f, t + i * .075, .01, .16, .55)); tone("sine", 3136, t + .3, .01, .04, .6); },
    fanfare() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .4]].forEach(([f, d]) => { tone("triangle", f, t + d, .02, .18, d === .4 ? 1.1 : .35); tone("sine", f * 2, t + d, .02, .05, .3); }); },
    radio() {
      const t = now(), s = noise(1), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = .9; g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < 9; i++) { const k = t + i * .035; g.gain.setValueAtTime(Math.random() * .16 + .02, k); }
      g.gain.exponentialRampToValueAtTime(0.0001, t + .38);
      s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + .4);
      tone("sine", 1250, t + .4, .005, .1, .08); tone("sine", 1250, t + .52, .005, .1, .08);
    },
    thrust() {
      const t = now(), s = noise(4), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(90, t); lp.frequency.exponentialRampToValueAtTime(900, t + 1.1); lp.frequency.exponentialRampToValueAtTime(260, t + 3.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.38, t + .5); g.gain.setValueAtTime(.38, t + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
      s.connect(lp); lp.connect(g); g.connect(master); s.start(t); s.stop(t + 3.7);
      tone("sawtooth", 55, t, .4, .06, 2.6, 90); tone("sine", 220, t + .9, .3, .05, 1.6, 660);
    },
    brake() {
      const t = now();
      for (let i = 0; i < 3; i++) { const s = noise(1), hp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = "highpass"; hp.frequency.value = 2500; const k = t + i * .28; g.gain.setValueAtTime(0.0001, k); g.gain.exponentialRampToValueAtTime(.12, k + .02); g.gain.exponentialRampToValueAtTime(0.0001, k + .2); s.connect(hp); hp.connect(g); g.connect(master); s.start(k); s.stop(k + .25); }
      tone("sine", 880, t + .9, .01, .08, .25, 660);
    },
    scan() {
      const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(1500, t + 2.4);
      lfo.frequency.value = 14; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .15); g.gain.setValueAtTime(.07, t + 2.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + 2.7); lfo.stop(t + 2.7);
      for (let i = 0; i < 8; i++) tone("square", 1800 + i * 60, t + .2 + i * .28, .004, .025, .04);
    },
    launch() {
      const t = now(), s = noise(6), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(120, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 2.2); lp.frequency.exponentialRampToValueAtTime(300, t + 5);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .8); g.gain.setValueAtTime(.5, t + 2.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
      s.connect(lp); lp.connect(g); g.connect(master); s.start(t); s.stop(t + 5.3);
      tone("sawtooth", 48, t, .6, .12, 4, 30);
    }
  };

  /* ---------- Klangteppich ---------- */
  function startAmb() {
    if (!ctx || amb || !on || classOff) return;
    const t = now(), out = ctx.createGain(), lp = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(.06, t + 4);
    lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 2;
    lfo.frequency.value = .05; lfoG.gain.value = 260; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    const oscs = [[55, "sine", 1], [82.4, "sine", .7], [220, "triangle", .35], [277.2, "triangle", .25], [329.6, "triangle", .25], [110.3, "sine", .5]].map(([f, ty, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 12; g.gain.value = v; o.connect(g); g.connect(lp); o.start(); return o;
    });
    lp.connect(out); out.connect(master);
    const twinkle = () => { if (!amb) return; const notes = [880, 988, 1175, 1319, 1568, 1760]; tone("sine", notes[Math.floor(Math.random() * notes.length)], now(), .4, .018, 2.5); amb.tw = setTimeout(twinkle, 3500 + Math.random() * 6000); };
    amb = { out, oscs, lfo, tw: setTimeout(twinkle, 2500) };
  }
  function stopAmb() {
    if (!amb) return; const a = amb; amb = null; clearTimeout(a.tw);
    const t = now(); a.out.gain.cancelScheduledValues(t); a.out.gain.setValueAtTime(a.out.gain.value, t); a.out.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    setTimeout(() => { a.oscs.forEach(o => o.stop()); a.lfo.stop(); a.out.disconnect(); }, 1400);
  }

  /* Kosmos Stimme: Aufnahme abspielen, mit leichtem Helm-Funk-Klang (Höhen und Tiefen etwas beschnitten) */
  const VBUF = {}; let vsrc = null, vtok = 0, an = null, abuf = null;
  function voiceStop() { vtok++; if (vsrc) { try { vsrc.onended = null; vsrc.stop(); } catch (e) { } vsrc = null; } }
  async function voice(url, onStart, onEnd) {
    voiceStop(); const my = vtok;
    if (!init()) return onEnd && onEnd(false);
    try {
      if (ctx.state === "suspended") await ctx.resume();
      if (!VBUF[url]) { const r = await fetch(url); if (!r.ok) throw 0; const ab = await r.arrayBuffer(); VBUF[url] = await new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)); }
      if (my !== vtok) return;
      const src = ctx.createBufferSource(); src.buffer = VBUF[url];
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 160;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7000;
      const pk = ctx.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 2600; pk.gain.value = 3; pk.Q.value = .8;
      const dl = ctx.createDelay(); dl.delayTime.value = .018; const dg = ctx.createGain(); dg.gain.value = .12;   // kurzer Hall wie im Helm
      const g = ctx.createGain(); g.gain.value = 1.25;
      src.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(g); lp.connect(dl); dl.connect(dg); dg.connect(g); g.connect(master);
      if (!an) { an = ctx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = .55; abuf = new Uint8Array(an.frequencyBinCount); }
      g.connect(an);                                        // für Kosmos Sprech-Animation
      if (amb) { amb.out.gain.setTargetAtTime(.02, now(), .15); src.addEventListener("ended", () => amb && amb.out.gain.setTargetAtTime(.06, now(), .5)); }
      vsrc = src; src.onended = () => { if (vsrc === src) vsrc = null; onEnd && onEnd(true); };
      src.start(now() + .25); onStart && setTimeout(onStart, 250);
    } catch (e) { if (my === vtok) onEnd && onEnd(false); }
  }

  /* Lautstärke-Spektrum der Stimme (0–255 je Band) oder null, wenn gerade keine Aufnahme läuft */
  function spectrum() { if (!an || !vsrc) return null; an.getByteFrequencyData(abuf); return abuf; }
  window.AL_SOUND = {
    voice, voiceStop, spectrum,
    get on() { return on && !classOff; },
    get classOff() { return classOff; },
    setClassOff(v) { classOff = !!v; if (master) master.gain.value = this.on ? .7 : 0; if (!this.on) stopAmb(); },
    setOn(v) { on = !!v; try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) { } init(); if (master) master.gain.value = this.on ? .7 : 0; if (this.on && wantAmb) startAmb(); else stopAmb(); },
    play(name) { if (!this.on || !init() || !FX[name]) return; if (ctx.state === "suspended") ctx.resume(); try { FX[name](); } catch (e) { } },
    ambient(v) { wantAmb = !!v; if (!wantAmb) return stopAmb(); if (ctx && this.on) startAmb(); }
  };
})();
