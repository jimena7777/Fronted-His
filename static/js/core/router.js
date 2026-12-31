/* =========================================================
   HIS · Router por hash
   app.html#<app>/<tipo>:<dataset>[:<id>]   tipo = list | kanban | form | custom
   En Django: urls.py de cada app.
   ========================================================= */

/* Vistas propias de cada módulo: las registra cada archivo de static/js/modules/ */
const CUSTOM = {};

let CURRENT_APP = null;
function route() {
  const s = Session.require(); if (!s) return;
  const [appKey, view] = location.hash.slice(1).split("/");
  const app = APPS.find(a => a.key === appKey);
  if (!app || !app.roles.includes(s.role)) {
    topbar(null);
    if ($("#sidebar")) $("#sidebar").innerHTML = "";
    $("#view").innerHTML = `<div class="content"><div class="card empty"><h3>Sin acceso</h3><p>Tu rol (${ROLES[s.role].label}) no tiene permiso para este módulo.</p><a class="btn btn-primary" href="escritorio.html">Volver al escritorio</a></div></div>`;
    return;
  }
  CURRENT_APP = app;
  document.title = `${app.name} · HIS`;
  topbar(app);
  const v = view || app.menus[0].items[0][1];
  sidebar(app, v);
  $(".shell")?.classList.remove("open-mobile");
  const [type, ds, id] = v.split(":");
  window.scrollTo(0, 0);
  if (type === "list")   return viewList(ds);
  if (type === "kanban") return viewKanban(ds);
  if (type === "form" && ds === "ordenes" && id !== "new" && CUSTOM.resultado) { RS.sel = DATA.ordenes.rows[+id][0]; RS.f = "all"; return CUSTOM.resultado(); }
  if (type === "form")   return viewForm(ds, id);
  if (type === "custom") return (CUSTOM[ds] || (() => ($("#view").innerHTML = `<div class="content"><div class="card empty">Vista en construcción</div></div>`)))();
}
