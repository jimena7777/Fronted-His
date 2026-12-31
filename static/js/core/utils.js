/* =========================================================
   HIS · Utilidades comunes
   Selectores, íconos, insignias de estado, toast, modal y sesión.
   En Django: template tags / filtros y request.user.
   ========================================================= */

/* ---------- Utilidades ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const svg = (name, size = 18, sw = 1.8) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
/* Ícono de módulo: Healthicons si existe, si no el ícono de línea */
const appIcon = (key, fallback, size = 52) => HICONS[key]
  ? `<svg class="hi" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">${HICONS[key]}</svg>`
  : svg(fallback, size, 1.5);
/* Ícono de pantalla (sidebar / recuadros): Healthicons según la etiqueta */
const uiIcon = (label, fallback = "chev", size = 20) => {
  const k = SB_ICON[label];
  return k && HICONS_UI[k] ? `<svg class="hi" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">${HICONS_UI[k]}</svg>` : svg(fallback, size);
};
const badge = t => STATE_CLASS[t] ? `<span class="badge ${STATE_CLASS[t]}">${t}</span>` : t;
const initials = n => n.replace(/^(Dra?\.|Lic\.|Téc\.)\s*/, "").split(" ").slice(0, 2).map(x => x[0]).join("").toUpperCase();
const BADGE_COLS = ["Estado", "Pago", "Pago en línea", "Prioridad"];
/* Origen de la atención: cómo se reservó */
const ORIGEN = {
  "En línea":   { cls: "o-web", ic: "devices/mobile", txt: "Reserva en línea", tip: "Reservó desde el portal del paciente o la web" },
  "Presencial": { cls: "o-pre", ic: "people/person",  txt: "Presencial",       tip: "Reservó o sacó ficha en ventanilla del hospital" },
};
const origen = (v, short) => { const o = ORIGEN[v]; if (!o) return v;
  const ico = typeof HICONS_UI !== "undefined" && HICONS_UI[o.ic] ? `<svg class="hi" width="13" height="13" viewBox="0 0 48 48">${HICONS_UI[o.ic]}</svg>` : "";
  return `<span class="org ${o.cls}" title="${o.tip}">${ico}${short ? v : o.txt}</span>`; };

/* Aviso flotante. Tipo: "ok" (verde), "info", "warn", "bad".
   Si no se indica, se deduce del mensaje. */
const TOAST_IC = {
  ok:   '<path d="m5 12.5 4.2 4.2L19 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.1"/>',
  warn: '<path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4M12 17v.1"/>',
  bad:  '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
};
function toast(msg, tipo) {
  tipo = tipo || (/no se pudo|error|escriba|ya existe|sin acceso|no hay|inválid|incorrect/i.test(msg) ? "bad"
    : /anulad|desinstal|pendiente|vence|bloque|cancelad|rechaz/i.test(msg) ? "warn"
    : /^(editar|abrir|ver|imprimiendo|descargando|enviando|llamando|buscar|lista)|actualizad/i.test(msg) ? "info" : "ok");
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.className = `toast toast-${tipo} hidden`;
  t.innerHTML = `<span class="t-ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${TOAST_IC[tipo] || TOAST_IC.ok}</svg></span>
    <span class="t-msg"></span><button class="t-x" title="Cerrar" onclick="this.parentNode.classList.add('hidden')">✕</button><span class="t-bar"></span>`;
  t.querySelector(".t-msg").textContent = msg;
  void t.offsetWidth; t.classList.remove("hidden");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), 2800);
}

function modal(title, body, actions = "") {
  closeModal();
  const m = document.createElement("div");
  m.className = "modal-bg"; m.id = "modal";
  m.innerHTML = `<div class="modal"><header><h3>${title}</h3><button class="icon-btn" style="color:var(--muted)" onclick="closeModal()">✕</button></header>
    <div class="body">${body}</div><footer>${actions || '<button class="btn btn-neutral" onclick="closeModal()">Cerrar</button>'}</footer></div>`;
  m.addEventListener("click", e => { if (e.target === m) closeModal(); });
  document.body.appendChild(m);
}
function closeModal() { const m = $("#modal"); if (m) m.remove(); }

/* ---------- Ambiente: producción solo en el dominio principal ----------
   fronted-his.pages.dev        → Producción (rama produccion, sale de un Release)
   main.fronted-his.pages.dev   → Ambiente de pruebas (rama main)
   localhost / 127.0.0.1        → Ambiente de pruebas (local) */
const ES_PRODUCCION = location.hostname === "fronted-his.pages.dev";
const AMBIENTE = ES_PRODUCCION ? "Producción" : "Ambiente de pruebas";

/* ---------- Sesión (en Django: request.user + middleware) ---------- */
const Session = {
  get() { try { return JSON.parse(sessionStorage.getItem("his_session")); } catch { return null; } },
  set(s) { sessionStorage.setItem("his_session", JSON.stringify(s)); },
  clear() { sessionStorage.removeItem("his_session"); },
  require() { const s = this.get(); if (!s) location.href = "index.html"; return s; },
};
function appsFor(role) { return APPS.filter(a => a.roles.includes(role)); }
