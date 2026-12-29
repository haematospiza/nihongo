// 日本語 · аккаунт и облако (Supabase). Имя + пароль, прогресс хранится в базе.
// Нет связи: всё работает локально, при следующем входе прогресс сольётся.
(function () {
  const {LS, st, mem} = NH;
  const CFG = window.NIHONGO_CONFIG || {};
  const ready = !!(CFG.supabaseUrl && CFG.supabaseKey && !/ВСТАВЬ/.test(CFG.supabaseKey));
  const headers = () => { const h = {apikey: CFG.supabaseKey, "Content-Type": "application/json"}; if (/^eyJ/.test(CFG.supabaseKey)) h.Authorization = "Bearer " + CFG.supabaseKey; return h };
  async function rpc(fn, body) {
    const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {method: "POST", headers: headers(), body: JSON.stringify(body)});
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  const synced = () => document.dispatchEvent(new Event("nh-sync"));

  // acct: unknown (не вошёл), ok, open (старое имя без пароля: сохранить нельзя, пока не задан пароль),
  // locked (пароль на устройстве не подходит), wait (5 неверных паролей: имя закрыто на 5 минут), offline
  st.pass = LS.get("pass", ""); st.acct = "unknown";
  const setUser = (name, pass) => { st.name = name; LS.set("name", name); st.pass = pass; LS.set("pass", pass) };

  async function login() {
    if (!ready || !st.name) { st.acct = "unknown"; return st.acct }
    try {
      const r = await rpc("load_progress", {p_name: st.name, p_pass: st.pass});
      st.acct = r.status === "free" ? "open" : r.status;
      if (r.data) mem.merge(r.data);
      if (st.acct === "ok") push(true);
    } catch (e) { st.acct = "offline" }
    synced(); syncSets();
    return st.acct;
  }

  // ===== Свои наборы (mysets.js). Сверяем только на главной: там они видны и правятся, остальные страницы берут с устройства.
  // cloud: ok, off (нет связи или база ещё без этой функции: наборы только на устройстве)
  const HOME = !!document.getElementById("menu");
  async function syncSets() {
    if (!HOME || st.acct !== "ok") return;
    try {
      const r = await rpc("load_sets", {p_name: st.name, p_pass: st.pass});
      if (r.status !== "ok") throw new Error(r.status);
      const m = NH.mysets.merge(r.data);
      if (m.cloud) { const res = await rpc("save_sets", {p_name: st.name, p_pass: st.pass, p_data: m.data}); if (res !== "ok") throw new Error(res) }
      NH.mysets.cloud = "ok";
    } catch (e) { NH.mysets.cloud = "off" }
    refresh();
  }
  // Наборы встраиваются при загрузке страницы: изменились (другое устройство, другой аккаунт), перечитываем её.
  // Открыт редактор: не трогаем, подхватится потом
  function refresh() {
    if (!HOME || NH.mysets.now() === NH.mysets.shown || !document.getElementById("sheet").hidden) return;
    location.reload();
  }

  // Сохранение: сначала забираем то, что в облаке (могли играть с другого устройства), сливаем, потом пишем
  let timer = null;
  function push(now) {
    if (!ready || !st.name || st.acct !== "ok") return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const r = await rpc("load_progress", {p_name: st.name, p_pass: st.pass});
        if (r.status !== "ok") { st.acct = r.status === "free" ? "open" : r.status; synced(); return }
        mem.merge(r.data);
        const res = await rpc("save_progress", {p_name: st.name, p_pass: st.pass, p_data: {stats: mem.stats(), hist2: mem.hist(), runs: mem.runs()}});
        if (res !== "ok") { st.acct = {need_pass: "open", wait: "wait"}[res] || "locked"; synced() }
      } catch (e) {}
    }, now ? 0 : 1500);
  }

  // Вход: имя + пароль сразу. Новое имя создаётся с этим паролем (от 6 символов), занятое открывается только верным.
  // Старые короткие пароли (3–5) продолжают работать. 5 ошибок подряд: имя закрыто на 5 минут (сервер).
  async function signIn(name, pass) {
    name = name.trim().slice(0, 20);
    if (!name) return "name";
    if (pass.length < 3) return "short";
    if (!ready) return "offline";
    try {
      const r = await rpc("load_progress", {p_name: name, p_pass: pass});
      if (r.status === "locked") return "wrong";
      if (r.status === "wait") return "wait";
      if (r.status === "free" || r.status === "open") {
        if (pass.length < 6) return "short";
        const c = await rpc("set_password", {p_name: name, p_old: "", p_new: pass});
        if (c !== "ok") return c === "wait" || c === "short" ? c : "wrong";
      }
      const fromAnon = !st.name, anon = mem.stats(), anonHist = mem.hist(), anonSets = NH.mysets.all("");
      setUser(name, pass); mem.reload();
      if (fromAnon) { mem.adopt(anon, anonHist); NH.mysets.merge(anonSets); LS.set("mysets:", {}) } // свои наборы, сделанные до входа, переезжают в аккаунт
      st.acct = "ok"; mem.merge(r.data); push(true);
      synced(); syncSets();
      return "ok";
    } catch (e) { return "offline" }
  }
  function signOut() { setUser("", ""); st.acct = "unknown"; mem.reload(); synced(); refresh() }
  async function setPassword(np) {
    if (np.length < 6) return "short";
    const r = await rpc("set_password", {p_name: st.name, p_old: st.pass, p_new: np});
    if (r === "ok") { st.pass = np; LS.set("pass", np); st.acct = "ok"; push(true); synced() }
    return r;
  }

  Object.assign(NH, {push, signIn, signOut, setPassword});
  setTimeout(login, 0);
  // открыл без сети: ответы копятся на устройстве, а когда связь вернулась, входим и отправляем их сразу
  addEventListener("online", () => { if (st.acct === "offline") login() });
})();
