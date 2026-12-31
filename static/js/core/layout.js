/* =========================================================
   HIS · Estructura de pantalla
   Barra superior, menú de usuario, paleta de comandos (Ctrl+K),
   escritorio de módulos y sidebar.
   En Django: templates/partials/topbar.html, escritorio.html, sidebar.html
   ========================================================= */

/* =========================================================
   BARRA SUPERIOR
   ========================================================= */
function topbar(app) {
  const s = Session.get();
  const menus = app && app.menus ? app.menus.map((m, i) => `
    <div data-menu="${i}">
      <button onclick="toggleMenu(${i})">${m.label}</button>
      <div class="dropdown">${m.items.map(([l, v]) => `<a href="${v.startsWith("link:") ? v.slice(5) : `app.html#${app.key}/${v}`}">${l}</a>`).join("")}</div>
    </div>`).join("") : "";

  $("#topbar").classList.toggle("light", !!app);
  $("#topbar").innerHTML = `
    ${app ? `<button class="home-btn tb-burger" style="border:0;background:none" title="Mostrar/ocultar menú" onclick="toggleSidebar()">${svg("list", 20)}</button>` : ""}
    <a class="home-btn" href="escritorio.html" title="Escritorio">${svg("grid", 24, 2)}</a>
    ${app ? ""
          : `<div class="app-title"><span class="dot" style="font-weight:800">Q</span>QQ Medical · HIS</div>`}
    <div class="top-right">
      <button class="chip" onclick="openCmd()" style="cursor:pointer;background:transparent">${svg("search", 14)} <span class="cmd-label">Buscar</span> <span class="kbd cmd-label" style="background:transparent;color:#d1fae5;border-color:rgba(255,255,255,.3)">Ctrl K</span></button>
      <label class="chip sede-chip" style="margin:0;font-weight:400">${svg("pin", 14, 2)}
        <select onchange="changeSede(this.value)">${SEDES.map(x => `<option ${x === s.sede ? "selected" : ""}>${x}</option>`).join("")}</select>
      </label>
      <button class="icon-btn" title="Notificaciones" onclick="showNotifs()">${svg("bell", 18)}<span class="count">3</span></button>
      <div class="user-menu" id="userMenu">
        <button class="icon-btn" style="width:auto;padding:0 6px;gap:8px;display:flex" onclick="$('#userMenu').classList.toggle('open')">
          <span class="avatar">${initials(s.name)}</span>
          <span class="u-name">${s.name}<br><span style="font-size:11px;opacity:.75">${ROLES[s.role].label}</span></span>
        </button>
        <div class="dropdown">
          <div class="sep">Cuenta</div>
          <a href="#" onclick="miPerfil();return false">Mi perfil</a>
          <a href="#" onclick="toast('Verificación en dos pasos: activa');return false">Seguridad de la cuenta</a>
          <div class="sep">Demo · cambiar rol</div>
          ${Object.entries(ROLES).map(([k, r]) => `<a href="#" onclick="switchRole('${k}');return false">${k === s.role ? "● " : ""}${r.label}</a>`).join("")}
          <div class="sep"></div>
          <a href="#" onclick="logout();return false" style="color:var(--bad)">Cerrar sesión</a>
        </div>
      </div>
    </div>`;
}
function toggleMenu(i) {
  $$(".menu > div").forEach(d => d.classList.toggle("open", d.dataset.menu == i && !d.classList.contains("open")));
}
document.addEventListener("click", e => {
  if (!e.target.closest(".menu")) $$(".menu > div").forEach(d => d.classList.remove("open"));
  if (!e.target.closest("#userMenu")) $("#userMenu")?.classList.remove("open");
  if (e.target.closest(".dropdown a")) $$(".menu > div").forEach(d => d.classList.remove("open"));
});
function changeSede(v) { const s = Session.get(); s.sede = v; Session.set(s); toast(`Sede activa: ${v}`); }
function switchRole(r) {
  const s = Session.get(); s.role = r; s.name = DEMO_USERS[r].name; Session.set(s);
  location.href = "escritorio.html";
}
function logout() { Session.clear(); location.href = "index.html"; }
function miPerfil() {
  const s = Session.get();
  modal("Mi perfil", `
    <div style="display:flex;gap:14px;align-items:center;margin:10px 0"><span class="avatar" style="width:52px;height:52px;font-size:18px">${initials(s.name)}</span>
    <div><b style="font-size:16px">${s.name}</b><div class="muted">${ROLES[s.role].label} · ${s.sede}</div></div></div>
    <label>Correo</label><input value="${s.user}@qqmedical.bo">
    <label>Teléfono</label><input value="70000000">
    <label>Verificación en dos pasos</label><select><option>Activa (aplicación autenticadora)</option><option>Desactivada</option></select>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-success" onclick="closeModal();toast('Perfil actualizado')">Guardar</button>`);
}
function showNotifs() {
  modal("Notificaciones", `
    <div class="log"><span class="badge s-ok">Resultado</span><div>LAB-5510 de <b>María F. López</b> tiene resultado.<div class="muted small">hace 10 min</div></div></div>
    <div class="log"><span class="badge s-warn">Demora</span><div><b>Ana L. Torres</b> espera triaje hace 25 min.<div class="muted small">hace 2 min</div></div></div>
    <div class="log"><span class="badge s-bad">Factura</span><div>F-000453 fue <b>observada</b> por Impuestos Nacionales.<div class="muted small">hace 30 min</div></div></div>`);
}

/* ---------- Paleta de comandos (Ctrl+K): apps, menús y pacientes ---------- */
function openCmd() {
  const s = Session.get();
  const entries = [];
  appsFor(s.role).forEach(a => {
    entries.push({ t: a.name, sub: a.mod, href: a.href || `app.html#${a.key}`, icon: a.icon });
    (a.menus || []).forEach(m => m.items.forEach(([l, v]) => !v.startsWith("link:") && entries.push({ t: l, sub: a.name, href: `app.html#${a.key}/${v}`, icon: a.icon })));
  });
  DATA.pacientes.rows.forEach((r, i) => entries.push({ t: r[1], sub: `${r[0]} · CI ${r[2]}`, href: `app.html#pacientes/form:pacientes:${i}`, icon: "pacientes" }));
  closeModal();
  const m = document.createElement("div");
  m.className = "modal-bg"; m.id = "modal";
  m.innerHTML = `<div class="modal cmd"><input id="cmdq" placeholder="Buscar módulo, pantalla o paciente (nombre, CI, N.º HC)..." autocomplete="off"><div class="res" id="cmdres"></div></div>`;
  m.addEventListener("click", e => { if (e.target === m) closeModal(); });
  document.body.appendChild(m);
  const draw = q => {
    const res = entries.filter(e => (e.t + " " + e.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
    $("#cmdres").innerHTML = res.map((e, i) => `<a href="${e.href}" class="${i === 0 ? "sel" : ""}" onclick="closeModal()"><span style="color:var(--ok)">${appIcon(e.icon, e.icon, 22)}</span><span>${e.t}<div class="muted small">${e.sub}</div></span></a>`).join("") || `<div class="empty">Sin resultados</div>`;
  };
  draw(""); const q = $("#cmdq"); q.focus();
  q.addEventListener("input", () => draw(q.value));
  q.addEventListener("keydown", e => { if (e.key === "Enter") { const a = $("#cmdres a"); if (a) { closeModal(); location.href = a.getAttribute("href"); if (location.pathname.endsWith("app.html")) route(); } } });
}
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
  if (e.key === "Escape") closeModal();
});

/* =========================================================
   ESCRITORIO
   ========================================================= */
function renderDesk() {
  const s = Session.require(); if (!s) return;
  topbar(null);
  const apps = appsFor(s.role);
  const style = "color";   /* cada módulo con su color hex (ver his.css → [data-app]) */
  const h = new Date().getHours();
  const saludo = h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
  /* [etiqueta, valor, tono, ícono, tendencia, serie del minigráfico, enlace] */
  const stats = {
    admin:       [["Usuarios activos","7","brand","pacientes","+2 este mes",[3,4,4,5,6,6,7],"app.html#seguridad/list:usuarios"],["Sesiones abiertas","12","info","tele","en 3 sedes",[6,9,8,11,10,13,12],"app.html#seguridad/list:sesiones"],["Eventos hoy","248","ok","reportes","+18% vs ayer",[120,160,150,190,210,230,248],"app.html#seguridad/list:bitacora"],["Fichas duplicadas","2","bad","alert","por revisar",[5,4,4,3,3,2,2],"app.html#pacientes/list:duplicados"]],
    recepcion:   [["Citas de hoy","32","brand","agenda","+4 vs ayer",[22,25,24,28,27,30,32],"app.html#agenda/custom:agenda_cal"],["En espera","4","warn","recepcion","prom. 12 min",[2,5,3,6,4,5,4],"app.html#recepcion/custom:recepcion_dia"],["Atendidos","11","ok","hce","34% del día",[1,3,4,6,8,9,11],"app.html#recepcion/list:llegadas"],["No asistieron","1","bad","alert","3% ausentismo",[2,1,3,2,1,2,1],"app.html#agenda/list:citas"]],
    enfermeria:  [["En cola de triaje","3","warn","recepcion","1 prioritario",[2,4,3,5,4,3,3],"app.html#hce/list:triaje"],["Prioritarios","1","bad","alert","adulto mayor",[0,1,1,2,1,1,1],"app.html#hce/list:triaje"],["Triajes hoy","14","ok","hce","+3 vs ayer",[2,4,6,8,10,12,14],"app.html#hce/custom:signos"],["Espera promedio","12 min","info","agenda","−2 min",[18,16,15,14,13,13,12],"app.html#hce/list:triaje"]],
    medico:      [["Mis citas de hoy","9","brand","agenda","2 virtuales",[6,7,8,7,9,8,9],"app.html#agenda/custom:agenda_cal"],["En espera","2","warn","recepcion","prom. 9 min",[1,3,2,2,3,1,2],"app.html#hce/list:atenciones"],["Sin firmar","1","bad","hce","borrador abierto",[3,2,2,1,2,1,1],"app.html#hce/custom:consulta"],["Resultados nuevos","3","ok","ordenes","lab. e imagen",[0,1,1,2,2,3,3],"app.html#ordenes/kanban:ordenes"]],
    laboratorio: [["Órdenes solicitadas","8","brand","ordenes","+2 en 1 h",[3,4,5,5,6,7,8],"app.html#ordenes/kanban:ordenes"],["Muestras tomadas","5","info","ordenes","en proceso",[1,2,2,3,4,4,5],"app.html#ordenes/kanban:ordenes"],["Por validar","3","warn","alert","prom. 25 min",[4,3,5,4,3,4,3],"app.html#ordenes/custom:resultado"],["Entregados hoy","21","ok","hce","+12% vs ayer",[5,8,11,14,16,19,21],"app.html#ordenes/list:ordenes"]],
    cajero:      [["Pendientes de cobro","4","warn","caja","Bs 725.00",[6,5,7,5,4,5,4],"app.html#caja/list:cuentas"],["Cobrado hoy","Bs 460","ok","reportes","+8% vs ayer",[60,120,180,250,300,400,460],"app.html#caja/custom:caja_turno"],["Comprobantes","3","brand","caja","1 anulado ayer",[0,1,1,2,2,3,3],"app.html#caja/list:comprobantes"],["Facturas observadas","1","bad","alert","corregir hoy",[0,0,1,0,1,1,1],"app.html#caja/list:facturas"]],
  }[s.role];
  const spark = (v, tone) => {
    const mx = Math.max(...v), mn = Math.min(...v), w = 120, h = 40;
    const pts = v.map((y, i) => [i * (w / (v.length - 1)), h - 4 - ((y - mn) / (mx - mn || 1)) * (h - 8)]);
    const line = pts.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ");
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="g${tone}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--tone)" stop-opacity=".35"/><stop offset="1" stop-color="var(--tone)" stop-opacity="0"/></linearGradient></defs>
      <polygon points="0,${h} ${line} ${w},${h}" fill="url(#g${tone})"/><polyline points="${line}" fill="none" stroke="var(--tone)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  };

  $("#desk").innerHTML = `
    <div class="desk-inner">
      <div class="desk-search" onclick="openCmd()"><span>${svg("search", 18)}</span><input readonly placeholder="Buscar paciente, módulo o pantalla…" style="cursor:pointer"><span class="kbd desk-kbd">Ctrl K</span></div>
      <div class="mods">
        ${apps.map(a => `<a class="mod-card" data-app="${a.key}" href="${a.href || "app.html#" + a.key}">
          <div class="mc-txt"><div class="mc-name">${a.name}</div><p>${a.desc || ""}</p></div>
          <div class="mc-ic">${appIcon(a.key, a.icon, 52)}</div></a>`).join("")}
      </div>
    </div>`;
}

/* ---------- Sidebar del módulo ---------- */
function sidebar(app, v) {
  const [t, ds] = v.split(":");
  const isOn = iv => iv === v || (t === "form" && iv === "list:" + ds) || (v === "custom:recepcion_atencion" && iv === "custom:recepcion_dia");
  const ico = iv => iv.startsWith("list") ? "list" : iv.startsWith("kanban") ? "kanban" : iv.includes("cal") ? "cal" : iv.startsWith("link") ? "portal" : "chev";
  /* contador: registros abiertos del dataset (no cerrados/anulados) */
  const CLOSED = ["Atendida", "Anulada", "Anulado", "Cancelada", "Archivado", "Inactivo", "Inactiva", "Pagada", "Informado", "Con resultado", "Cerrado", "Cerrada", "Firmada", "Emitida", "No asistió", "Finalizada", "Aprobado", "Activo", "Activa"];
  const count = iv => {
    const [ty, dsn] = iv.split(":"); const d = DATA[dsn];
    if (!d || !["list", "kanban"].includes(ty)) return iv === "custom:recepcion_dia" ? DATA.llegadas.rows.filter(r => r[7] === "En espera").length : "";
    const si = d.cols.indexOf(d.state);
    const n = si < 0 ? 0 : d.rows.filter(r => !CLOSED.includes(r[si])).length;
    return n || "";
  };
  const s = Session.get() || {};
  $("#sidebar").innerHTML = `
    <button class="sb-collapse" onclick="toggleSidebar()" title="Contraer o expandir menú" aria-label="Contraer o expandir menú">${svg("chevl", 16, 2.2)}</button>
    <div class="sb-app fixed">
      <span class="ic app-icon" data-app="${app.key}">${appIcon(app.key, app.icon, 30)}</span>
      <div><b>${app.name}</b></div>
    </div>
    <nav class="sb-nav">
    ${app.menus.map(m => `<div class="sb-sec">${m.label}</div>
      ${m.items.map(([l, iv]) => { const c = count(iv); return `<a class="sb-link ${isOn(iv) ? "on" : ""}" title="${l}" href="${iv.startsWith("link:") ? iv.slice(5) : `#${app.key}/${iv}`}">${uiIcon(l, ico(iv), 19)}<span class="sb-txt">${l}</span>${c !== "" ? `<span class="sb-count">${c}</span>` : ""}</a>`; }).join("")}`).join("")}
    </nav>
    <div class="sb-ver">
      <div class="sb-ver-full"><b>QQ Medical · HIS</b><span>Versión 1.0.0 · compilación 2026.12</span><span>${s.sede || "Sede Central"} · Ambiente de pruebas</span><span>Soporte: interno 120 · soporte@qqmedical.bo</span><span>© 2026 QQ Medical</span></div>
      <div class="sb-ver-mini" title="QQ Medical · HIS · Versión 1.0.0">v1.0</div>
    </div>
`;
}
function toggleSidebar() {
  const sh = $(".shell");
  if (window.innerWidth <= 860) return sh.classList.toggle("open-mobile");
  sh.classList.toggle("collapsed");
  localStorage.setItem("his_sb_collapsed", sh.classList.contains("collapsed") ? "1" : "");
}
