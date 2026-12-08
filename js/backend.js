/* =====================================================================
   Astrolab · Datenspeicher
   SupabaseBackend: Online-Datenbank (alle Geräte gleich)
   DemoBackend:     nur dieses Gerät (localStorage) – mit ?demo=1
   ===================================================================== */
(function () {
  const ERR = {
    PIN_FALSCH: "Die Emojis stimmen nicht. Versuch es nochmal!",
    GESPERRT: "Zu viele Versuche. Warte 2 Minuten und versuch es dann nochmal.",
    NICHT_GEFUNDEN: "Dieses Kind gibt es in der Klasse nicht mehr.",
    SITZUNG_UNGUELTIG: "Du bist nicht mehr angemeldet.",
    KLASSE_FEHLT: "Diesen Klassencode gibt es nicht. Frag deine Lehrperson.",
    "Invalid login credentials": "E-Mail oder Passwort stimmen nicht.",
    "Email not confirmed": "Bitte bestätige zuerst deine E-Mail-Adresse (Link im Mail).",
    "User already registered": "Mit dieser E-Mail gibt es schon ein Konto. Melde dich an."
  };
  class ALError extends Error { constructor(code) { super(ERR[code] || code); this.code = code; } }
  const pickErr = e => {
    const m = String((e && (e.message || e.code)) || e);
    const k = Object.keys(ERR).find(k => m.includes(k));
    return k ? new ALError(k) : (e instanceof Error ? e : new Error(m));
  };
  const randPin = () => [0, 1, 2].map(() => Math.floor(Math.random() * 9)).join("-");
  const WORDS = ["KOMET", "ORBIT", "NOVA", "MOND", "RAKETE", "STERN", "ASTRO", "PLUTO", "GALAXIE", "SATURN"];
  const randCode = () => WORDS[Math.floor(Math.random() * WORDS.length)] + "-" + String(Math.floor(1000 + Math.random() * 9000));
  const cleanName = n => String(n || "").replace(/\s+/g, " ").trim().slice(0, 30);

  /* ================================================================= Supabase */
  class SupabaseBackend {
    constructor(url, key) {
      this.mode = "online";
      this.sb = window.supabase.createClient(url, key, { auth: { persistSession: true, storageKey: "astrolab.lp" } });
    }
    async rpc(fn, args) {
      const { data, error } = await this.sb.rpc(fn, args);
      if (error) throw pickErr(error);
      if (data && data.error) throw new ALError(data.error);
      return data;
    }
    async q(p) { const { data, error } = await p; if (error) throw pickErr(error); return data; }
    /* Kinder */
    async classByCode(code) { const c = await this.rpc("kid_class", { p_code: code }); if (!c) throw new ALError("KLASSE_FEHLT"); return c; }
    login(code, id, pin) { return this.rpc("kid_login", { p_code: code, p_student: id, p_pin: pin }); }
    me(token) { return this.rpc("kid_me", { p_token: token }); }
    award(token, mod, act, stars, data) { return this.rpc("kid_award", { p_token: token, p_module: mod, p_activity: act, p_stars: stars, p_data: data || {} }); }
    saveExtras(token, data) { return this.rpc("kid_extras_set", { p_token: token, p_data: data || {} }); }
    async logout(token) { try { await this.rpc("kid_logout", { p_token: token }); } catch (e) { /* egal */ } }
    classMission(token) { return this.rpc("kid_class_mission", { p_token: token }); }
    lpSaveSettings(id, settings) { return this.q(this.sb.from("classes").update({ settings }).eq("id", id)); }
    /* Lehrpersonen */
    async lpUser() { const { data } = await this.sb.auth.getSession(); return data && data.session ? data.session.user : null; }
    async lpSignIn(email, pw) { const { error } = await this.sb.auth.signInWithPassword({ email, password: pw }); if (error) throw pickErr(error); }
    async lpSignUp(email, pw) {
      const { data, error } = await this.sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw pickErr(error);
      return !!(data && data.session);   // true = sofort angemeldet
    }
    async lpReset(email) { const { error } = await this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw pickErr(error); }
    async lpSignOut() { await this.sb.auth.signOut(); }
    lpClasses() { return this.q(this.sb.from("classes").select("id,name,code,settings,created_at").order("created_at")); }
    async lpCreateClass(name) {
      for (let i = 0; i < 5; i++) {
        const { data, error } = await this.sb.from("classes").insert({ name: cleanName(name).slice(0, 40), code: randCode() }).select().single();
        if (!error) return data;
        if (!String(error.message).includes("duplicate")) throw pickErr(error);
      }
      throw new Error("Klassencode konnte nicht erstellt werden.");
    }
    lpRenameClass(id, name) { return this.q(this.sb.from("classes").update({ name: cleanName(name).slice(0, 40) }).eq("id", id)); }
    lpDeleteClass(id) { return this.q(this.sb.from("classes").delete().eq("id", id)); }
    async lpKids(classId) {
      const kids = await this.q(this.sb.from("students").select("id,first_name,pin,created_at").eq("class_id", classId).order("first_name"));
      const ids = kids.map(k => k.id);
      if (!ids.length) return [];
      const [prog, ext] = await Promise.all([
        this.q(this.sb.from("progress").select("student_id,module_id,activity_id,stars,updated_at").in("student_id", ids)),
        this.q(this.sb.from("extras").select("student_id,data,updated_at").in("student_id", ids))
      ]);
      return kids.map(k => ({ ...k, progress: prog.filter(p => p.student_id === k.id), extras: (ext.find(e => e.student_id === k.id) || {}).data || {} }));
    }
    lpAddKids(classId, names) { return this.q(this.sb.from("students").insert(names.map(n => ({ class_id: classId, first_name: cleanName(n), pin: randPin() })))); }
    lpDeleteKid(id) { return this.q(this.sb.from("students").delete().eq("id", id)); }
    lpNewPin(id) { return this.q(this.sb.from("students").update({ pin: randPin(), fails: 0, locked_until: null }).eq("id", id)); }
    lpRenameKid(id, name) { return this.q(this.sb.from("students").update({ first_name: cleanName(name) }).eq("id", id)); }
    lpResetKid(id) { return Promise.all([this.q(this.sb.from("progress").delete().eq("student_id", id)), this.q(this.sb.from("extras").delete().eq("student_id", id))]); }
  }

  /* ================================================================= Demo (localStorage) */
  class DemoBackend {
    constructor() {
      this.mode = "demo";
      this.key = "astrolab.demo";
      let db = null; try { db = JSON.parse(localStorage.getItem(this.key)); } catch (e) { db = null; }
      if (!db) {
        db = { classes: [{ id: "c1", name: "Demo-Klasse", code: "DEMO-6I", settings: {} }], students: [], sessions: {}, progress: [], extras: {} };
        ["Lena", "Noah", "Mia", "Luca", "Herr Wehrli"].forEach((n, i) => db.students.push({ id: "s" + (i + 1), class_id: "c1", first_name: n, pin: i === 0 ? "0-1-2" : randPin() }));
      }
      this.db = db; this.lp = !!localStorage.getItem("astrolab.demo.lp");
    }
    save() { localStorage.setItem(this.key, JSON.stringify(this.db)); }
    wait(v) { return new Promise(r => setTimeout(() => r(v), 120)); }
    kid(token) { const id = this.db.sessions[token]; const s = this.db.students.find(x => x.id === id); if (!s) throw new ALError("SITZUNG_UNGUELTIG"); return s; }
    async classByCode(code) {
      const c = this.db.classes.find(c => c.code === String(code).trim().toUpperCase());
      if (!c) throw new ALError("KLASSE_FEHLT");
      return this.wait({ id: c.id, name: c.name, code: c.code, students: this.db.students.filter(s => s.class_id === c.id).sort((a, b) => a.first_name.localeCompare(b.first_name)).map(s => ({ id: s.id, first_name: s.first_name, avatar: (this.db.extras[s.id] || {}).avatar || null })) });
    }
    async login(code, id, pin) {
      const s = this.db.students.find(x => x.id === id); if (!s) throw new ALError("NICHT_GEFUNDEN");
      if (s.pin !== pin) throw new ALError("PIN_FALSCH");
      const t = "t" + Math.random().toString(36).slice(2); this.db.sessions[t] = s.id; this.save(); return this.wait({ token: t });
    }
    async me(token) {
      const s = this.kid(token), c = this.db.classes.find(c => c.id === s.class_id);
      return this.wait(JSON.parse(JSON.stringify({ student: { id: s.id, first_name: s.first_name, class_id: s.class_id }, class_name: c.name, class_settings: c.settings, extras: this.db.extras[s.id] || {}, progress: this.db.progress.filter(p => p.student_id === s.id) })));
    }
    async award(token, mod, act, stars, data) {
      const s = this.kid(token); let p = this.db.progress.find(p => p.student_id === s.id && p.module_id === mod && p.activity_id === act);
      if (!p) { p = { student_id: s.id, module_id: mod, activity_id: act, stars: 0, data: {} }; this.db.progress.push(p); }
      p.stars = Math.max(p.stars, Math.min(100, stars)); p.data = Object.assign(p.data, data || {}); p.updated_at = new Date().toISOString(); this.save(); return this.wait(p.stars);
    }
    async saveExtras(token, data) { const s = this.kid(token); this.db.extras[s.id] = data; this.save(); return this.wait(); }
    async logout(token) { delete this.db.sessions[token]; this.save(); }
    async classMission(token) { const s = this.kid(token), c = this.db.classes.find(c => c.id === s.class_id), ids = new Set(this.db.students.filter(x => x.class_id === s.class_id).map(x => x.id));
      return this.wait({ count: this.db.progress.filter(p => ids.has(p.student_id) && p.module_id === "entdeckt").length, goal: +((c.settings || {}).goal) || 300, kids: ids.size, mine: this.db.progress.filter(p => p.student_id === s.id && p.module_id === "entdeckt").length }); }
    async lpSaveSettings(id, settings) { this.db.classes.find(c => c.id === id).settings = settings; this.save(); }
    async lpUser() { return this.lp ? { email: "demo@astrolab" } : null; }
    async lpSignIn() { this.lp = true; localStorage.setItem("astrolab.demo.lp", "1"); }
    async lpSignUp() { await this.lpSignIn(); return true; }
    async lpReset() { }
    async lpSignOut() { this.lp = false; localStorage.removeItem("astrolab.demo.lp"); }
    async lpClasses() { return this.wait(JSON.parse(JSON.stringify(this.db.classes))); }
    async lpCreateClass(name) { const c = { id: "c" + Date.now(), name: cleanName(name), code: randCode(), settings: {} }; this.db.classes.push(c); this.save(); return c; }
    async lpRenameClass(id, name) { this.db.classes.find(c => c.id === id).name = cleanName(name); this.save(); }
    async lpDeleteClass(id) { this.db.classes = this.db.classes.filter(c => c.id !== id); this.db.students = this.db.students.filter(s => s.class_id !== id); this.save(); }
    async lpKids(classId) {
      return this.wait(this.db.students.filter(s => s.class_id === classId).sort((a, b) => a.first_name.localeCompare(b.first_name))
        .map(s => ({ ...s, progress: this.db.progress.filter(p => p.student_id === s.id), extras: this.db.extras[s.id] || {} })));
    }
    async lpAddKids(classId, names) { names.forEach(n => this.db.students.push({ id: "s" + Math.random().toString(36).slice(2), class_id: classId, first_name: cleanName(n), pin: randPin() })); this.save(); }
    async lpDeleteKid(id) { this.db.students = this.db.students.filter(s => s.id !== id); this.save(); }
    async lpNewPin(id) { this.db.students.find(s => s.id === id).pin = randPin(); this.save(); }
    async lpRenameKid(id, name) { this.db.students.find(s => s.id === id).first_name = cleanName(name); this.save(); }
    async lpResetKid(id) { this.db.progress = this.db.progress.filter(p => p.student_id !== id); delete this.db.extras[id]; this.save(); }
  }

  window.makeBackend = function () {
    const C = window.AL_CONFIG || {};
    const demo = /[?&]demo=1/.test(location.search) || !C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || !window.supabase;
    return demo ? new DemoBackend() : new SupabaseBackend(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  };
})();
