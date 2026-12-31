/* =========================================================
   M1 · Módulos y roles
   - Catálogo de módulos: los incluidos, los gratuitos y los de pago
     que se pueden instalar (con sus dependencias).
   - Roles y accesos: nivel de acceso de cada rol en cada módulo
     instalado. "Sin acceso" oculta el módulo del escritorio.
   Prototipo: el estado se guarda en el navegador (localStorage).
   Django: app "modulos" (modelos Modulo, NivelAcceso, Rol) y Group/Permission.
   Se carga también en escritorio.html para aplicar instalaciones y accesos.
   ========================================================= */

const MOD_STORE = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};

/* Módulos que vienen con el sistema (los de APPS) */
const MOD_CATEGORIA = {
  pacientes: "Administración", catalogos: "Administración", seguridad: "Administración", ajustes: "Administración", modulos: "Administración",
  recepcion: "Atención al paciente", agenda: "Atención al paciente", portal: "Atención al paciente",
  hce: "Atención clínica", tele: "Atención clínica",
  imagen: "Apoyo diagnóstico", ordenes: "Apoyo diagnóstico",
  caja: "Finanzas", reportes: "Reportes y análisis",
};
const MOD_BASE = ["pacientes", "seguridad", "ajustes", "modulos"];   /* no se pueden desinstalar */

/* Módulos nuevos que se pueden instalar.  ic = ícono de Healthicons */
const MOD_NUEVOS = [
  { key: "emergencias", name: "Emergencias", cat: "Atención clínica", ic: "emergencias", tipo: "gratis", nuevo: true, deps: ["recepcion", "hce"],
    desc: "Admisión rápida, clasificación por colores y boxes de atención de urgencias.",
    incluye: ["Triaje de urgencias con 5 niveles de prioridad", "Tablero de boxes en tiempo real", "Alta, referencia u hospitalización desde la misma atención"] },
  { key: "hospitalizacion", name: "Hospitalización", cat: "Atención clínica", ic: "hospitalizacion", tipo: "gratis", deps: ["hce"],
    desc: "Camas, ingresos, evolución diaria, kardex de enfermería y alta hospitalaria.",
    incluye: ["Mapa de camas por piso y sala", "Evolución médica y notas de enfermería", "Epicrisis y alta"] },
  { key: "farmacia", name: "Farmacia", cat: "Farmacia e inventario", ic: "farmacia", tipo: "gratis", deps: ["catalogos"],
    desc: "Dispensación de recetas, control de lotes y vencimientos, stock por sede.",
    incluye: ["Dispensa desde la receta de la consulta", "Alertas de vencimiento y stock mínimo", "Kardex por producto"] },
  { key: "inventario", name: "Inventario y almacén", cat: "Farmacia e inventario", ic: "objects/register-book", tipo: "gratis", deps: [],
    desc: "Insumos médicos, entradas y salidas, transferencias entre sedes y stock mínimo.",
    incluye: ["Ingresos por compra y donación", "Transferencias entre sedes", "Inventario físico y ajustes"] },
  { key: "encuestas", name: "Encuestas de satisfacción", cat: "Comunicación", ic: "people/group-discussion_meeting", tipo: "gratis", deps: ["portal"],
    desc: "Encuesta corta al paciente después de cada atención y reporte de satisfacción.",
    incluye: ["Envío automático al terminar la atención", "Resultados por servicio y profesional"] },
  { key: "quirofano", name: "Quirófano", cat: "Atención clínica", ic: "quirofano", tipo: "pago", precio: 450, nuevo: true, deps: ["hospitalizacion"],
    desc: "Programación de cirugías, lista de verificación quirúrgica y protocolo operatorio.",
    incluye: ["Agenda de salas quirúrgicas", "Lista de verificación de cirugía segura", "Protocolo operatorio y consumo de insumos"] },
  { key: "convenios", name: "Convenios y aseguradoras", cat: "Finanzas", ic: "aseguradoras", tipo: "pago", precio: 300, deps: ["caja"],
    desc: "Coberturas, copagos, autorizaciones previas y liquidación mensual a aseguradoras y la CNS.",
    incluye: ["Planes y coberturas por aseguradora", "Autorizaciones previas", "Liquidación y conciliación mensual"] },
  { key: "lis", name: "Conexión con equipos de laboratorio", cat: "Apoyo diagnóstico", ic: "devices/microscope", tipo: "pago", precio: 500, deps: ["ordenes"],
    desc: "Recibe los resultados directo de los analizadores, sin transcribir.",
    incluye: ["Interfaz con analizadores (HL7 / ASTM)", "Validación por lote", "Control de calidad"] },
  { key: "pacs", name: "Visor de imágenes DICOM", cat: "Apoyo diagnóstico", ic: "devices/xray", tipo: "pago", precio: 550, deps: ["imagen"],
    desc: "Rayos X, tomografías y ecografías en el navegador, adjuntas al informe.",
    incluye: ["Visor web con medidas y zoom", "Imágenes en la historia clínica y el portal"] },
  { key: "whatsapp", name: "Recordatorios por WhatsApp", cat: "Comunicación", ic: "symbols/communication", tipo: "pago", precio: 250, nuevo: true, deps: ["agenda"],
    desc: "Confirmación de citas, recordatorio 24 h antes y aviso de resultados listos.",
    incluye: ["Confirmar o cancelar la cita respondiendo el mensaje", "Aviso de resultados publicados"] },
  { key: "firma", name: "Firma digital", cat: "Integraciones", ic: "objects/i-certificate_paper", tipo: "pago", precio: 200, deps: ["hce"],
    desc: "Firma electrónica de recetas, certificados e informes con validez legal.",
    incluye: ["Firma con token o certificado digital", "Verificación por código QR"] },
  { key: "bi", name: "Tableros de gestión (BI)", cat: "Reportes y análisis", ic: "graphs/chart-pie", tipo: "pago", precio: 600, deps: ["reportes"],
    desc: "Indicadores en tiempo real por sede, servicio y profesional, con exportación a Excel.",
    incluye: ["Tableros configurables", "Comparativos por periodo", "Envío programado por correo"] },
];

/* Niveles de acceso de cada módulo (como los grupos de acceso de un ERP).
   El primero siempre es "Sin acceso"; el último es el de mayor permiso. */
const NIVELES_STD = ["Sin acceso", "Usuario", "Responsable", "Administrador"];
const NIVELES = {
  hce:      ["Sin acceso", "Triaje (enfermería)", "Médico tratante", "Supervisor clínico"],
  agenda:   ["Sin acceso", "Ver", "Solo su agenda", "Gestiona citas", "Administrador"],
  ordenes:  ["Sin acceso", "Ver y solicitar", "Carga de resultados", "Administrador"],
  caja:     ["Sin acceso", "Ver cobros", "Cajero", "Supervisor de caja"],
  reportes: ["Sin acceso", "Su área", "Todos los reportes"],
  catalogos:["Sin acceso", "Usar", "Editar", "Administrador"],
  portal:   ["Sin acceso", "Activa accesos", "Configura"],
  modulos:  ["Sin acceso", "Administrador"],
  seguridad:["Sin acceso", "Administrador"],
};
/* Nivel inicial de cada rol (índice en NIVELES) cuando no es el genérico */
const NIVEL_INICIAL = {
  hce: { enfermeria: 1, medico: 2 }, agenda: { enfermeria: 1, medico: 2, recepcion: 3 },
  ordenes: { recepcion: 1, enfermeria: 1, medico: 1, cajero: 1, laboratorio: 2 }, caja: { cajero: 2 },
  catalogos: { recepcion: 1, enfermeria: 1, medico: 1, laboratorio: 1, cajero: 1 },
  pacientes: { recepcion: 2 }, recepcion: { recepcion: 2 }, portal: { recepcion: 1 }, tele: { medico: 2 },
};
const ROL_PROTEGIDO = { admin: ["modulos", "seguridad"] };   /* evita que el admin se quede fuera */

const APPS_ORIG = APPS.map(a => ({ ...a, roles: [...a.roles] }));
const ROL_KEYS = Object.keys(ROLES);
const niveles = k => NIVELES[k] || NIVELES_STD;

/* Catálogo completo: incluidos + nuevos, con su estado actual */
function modCatalogo() {
  const est = MOD_STORE.get("his_mod_estado", {});
  const incl = APPS_ORIG.map(a => ({ key: a.key, name: a.name, cat: MOD_CATEGORIA[a.key] || "Administración", ic: a.key, tipo: "incluido",
    desc: a.desc, deps: [], base: MOD_BASE.includes(a.key), estado: est[a.key] || "instalado",
    incluye: (a.menus || []).flatMap(m => m.items.map(i => i[0])).slice(0, 5) }));
  const nuevos = MOD_NUEVOS.map(m => ({ ...m, estado: est[m.key] || "disponible" }));
  return [...incl, ...nuevos];
}
const modGet = k => modCatalogo().find(m => m.key === k);
const modInstalado = m => m.estado === "instalado" || m.estado === "prueba";

function nivelInicial(rol, key) {
  const orig = APPS_ORIG.find(a => a.key === key);
  if (!orig) return rol === "admin" ? niveles(key).length - 1 : 0;   /* módulo nuevo: solo el admin */
  if (!orig.roles.includes(rol)) return 0;
  return NIVEL_INICIAL[key]?.[rol] ?? (rol === "admin" ? niveles(key).length - 1 : 1);
}
function nivelDe(rol, key) {
  if (ROL_PROTEGIDO[rol]?.includes(key)) return niveles(key).length - 1;
  const acc = MOD_STORE.get("his_mod_accesos", {});
  return acc[rol]?.[key] ?? nivelInicial(rol, key);
}

/* Aplica instalaciones y accesos sobre APPS (menú y escritorio) */
function modAplicar() {
  const cat = modCatalogo();
  APPS.length = 0;
  for (const m of cat.filter(modInstalado)) {
    if (!HICONS[m.key]) HICONS[m.key] = HICONS[m.ic] || HICONS_UI[m.ic] || "";
    const base = APPS_ORIG.find(a => a.key === m.key) || {
      key: m.key, name: m.name, mod: m.tipo === "pago" ? "Módulo de pago" : "Módulo adicional", desc: m.desc, icon: "grid", color: C.slate,
      menus: [{ label: m.name, items: [["Inicio del módulo", "custom:mod_inicio"]] }] };
    APPS.push({ ...base, roles: ROL_KEYS.filter(r => nivelDe(r, m.key) > 0) });
  }
}
modAplicar();

Object.assign(SB_ICON, { "Catálogo de módulos": "symbols/ui-menu_grid", "Roles y accesos": "people/group-discussion_meeting", "Inicio del módulo": "symbols/ui-menu" });

/* ---------- Íconos y etiquetas ---------- */
const modIc = (m, size = 30) => {
  const p = HICONS[m.key] || HICONS[m.ic] || HICONS_UI[m.ic];
  return p ? `<svg class="hi" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">${p}</svg>` : svg("grid", size);
};
const modPrecio = m => m.tipo === "pago" ? `<span class="ac-tag pay">Bs ${m.precio} / mes</span>`
  : m.tipo === "gratis" ? `<span class="ac-tag free">Gratis</span>` : `<span class="ac-tag">Incluido</span>`;
const modEstado = m => m.estado === "instalado" ? `<span class="badge s-ok">Instalado</span>`
  : m.estado === "prueba" ? `<span class="badge s-warn">Prueba · 30 días</span>` : "";

/* ---------- Catálogo de módulos ---------- */
const MODF = { cat: "Todas", est: "Todos" };

function modFiltro(tipo, v) { MODF[tipo] = v; modDibujar(); }

function modDibujar() {
  const cat = modCatalogo();
  const cats = ["Todas", ...new Set(cat.map(m => m.cat))];
  const ests = [["Todos", () => true], ["Instalados", modInstalado], ["Disponibles", m => !modInstalado(m)], ["Gratis", m => m.tipo === "gratis"], ["De pago", m => m.tipo === "pago"]];
  const fEst = ests.find(e => e[0] === MODF.est)[1];
  /* primero los que se pueden instalar (nuevos arriba), luego los instalados */
  const orden = m => (modInstalado(m) ? 2 : 0) + (m.nuevo ? 0 : 1);
  const lista = cat.filter(m => (MODF.cat === "Todas" || m.cat === MODF.cat) && fEst(m)).sort((a, b) => orden(a) - orden(b));
  const item = (tipo, v, n) => `<button class="ms-item ${MODF[tipo] === v ? "on" : ""}" onclick="modFiltro('${tipo}','${v}')"><span>${v}</span><b>${n}</b></button>`;

  $("#mods-side").innerHTML = `
    <div class="ms-sec">Estado</div>${ests.map(([v, f]) => item("est", v, cat.filter(f).length)).join("")}
    <div class="ms-sec">Categorías</div>${cats.map(c => item("cat", c, c === "Todas" ? cat.length : cat.filter(m => m.cat === c).length)).join("")}`;

  $("#mods-grid").innerHTML = lista.length ? lista.map(m => `
    <div class="app-card ${modInstalado(m) ? "inst" : ""}" data-row>
      <div class="ac-top">
        <div class="ac-ic">${modIc(m, 34)}</div>
        <div class="ac-tit"><div class="ac-name">${m.name}${m.nuevo && !modInstalado(m) ? `<span class="ac-new">Nuevo</span>` : ""}</div><div class="ac-meta">${m.cat}</div></div>
      </div>
      <p class="ac-desc">${m.desc}</p>
      <div class="ac-foot">
        <div class="ac-tags">${modPrecio(m)}${modEstado(m)}</div>
        <div class="ac-btns">
          <button class="btn btn-outline btn-sm" onclick="modInfo('${m.key}')">Más información</button>
          ${modInstalado(m) ? "" : m.tipo === "pago"
            ? `<button class="btn btn-sm ac-buy" onclick="modComprar('${m.key}')">Obtener</button>`
            : `<button class="btn btn-primary btn-sm" onclick="modInstalar('${m.key}')">Instalar</button>`}
        </div>
      </div>
    </div>`).join("") : `<div class="card empty" style="grid-column:1/-1">No hay módulos con este filtro.</div>`;
  const q = $("#q"); if (q && q.value) filterRows(q.value);
}

/* Ficha del módulo */
function modInfo(k) {
  const m = modGet(k), cat = modCatalogo();
  const deps = m.deps.map(d => cat.find(x => x.key === d)).filter(Boolean);
  const usan = cat.filter(x => x.deps.includes(k));
  const accion = m.base ? `<span class="muted small" style="margin-right:auto">Módulo base: no se puede desinstalar.</span><button class="btn btn-neutral" onclick="closeModal()">Cerrar</button>`
    : modInstalado(m) ? `<button class="btn btn-danger" onclick="modDesinstalar('${k}')">Desinstalar</button>${m.estado === "prueba" ? `<button class="btn ac-buy" onclick="modComprar('${k}')">Comprar licencia</button>` : ""}<button class="btn btn-neutral" onclick="closeModal()">Cerrar</button>`
    : m.tipo === "pago" ? `<button class="btn btn-neutral" onclick="closeModal()">Cerrar</button><button class="btn ac-buy" onclick="modComprar('${k}')">Obtener</button>`
    : `<button class="btn btn-neutral" onclick="closeModal()">Cerrar</button><button class="btn btn-primary" onclick="modInstalar('${k}')">Instalar</button>`;
  modal(m.name, `
    <div class="mi-head"><div class="ac-ic big">${modIc(m, 44)}</div><div><div class="ac-meta">${m.cat} · versión 1.0 · QQ Medical</div><div class="ac-tags" style="margin-top:6px">${modPrecio(m)}${modEstado(m)}</div></div></div>
    <p>${m.desc}</p>
    <div class="mi-sec">Incluye</div><ul class="mi-list">${m.incluye.map(i => `<li>${i}</li>`).join("")}</ul>
    ${deps.length ? `<div class="mi-sec">Requiere</div><div class="ac-tags">${deps.map(d => `<span class="badge ${modInstalado(d) ? "s-ok" : "s-gray"}">${d.name}${modInstalado(d) ? "" : " · se instalará"}</span>`).join("")}</div>` : ""}
    ${usan.length ? `<div class="mi-sec">Lo usan</div><div class="ac-tags">${usan.map(d => `<span class="badge s-gray">${d.name}</span>`).join("")}</div>` : ""}
    <div class="mi-sec">Niveles de acceso</div><div class="ac-tags">${niveles(k).slice(1).map(n => `<span class="badge s-brand">${n}</span>`).join("")}</div>
    <p class="muted small">Asigna el nivel de cada rol en <a href="#modulos/custom:roles_acc" onclick="closeModal()">Roles y accesos</a>.</p>`, accion);
}

/* Dependencias que faltan instalar (recursivo) */
function modFaltan(k, cat = modCatalogo(), out = []) {
  for (const d of cat.find(m => m.key === k).deps) {
    const dm = cat.find(m => m.key === d);
    if (dm && !modInstalado(dm) && !out.includes(d)) { modFaltan(d, cat, out); out.push(d); }
  }
  return out;
}

function modInstalar(k, prueba = false) {
  const m = modGet(k), faltan = modFaltan(k);
  const extra = faltan.length ? `<div class="alert alert-info">${svg("alert", 16)} También se instalará: <b>${faltan.map(d => modGet(d).name).join(", ")}</b>.</div>` : "";
  modal(`${prueba ? "Probar" : "Instalar"} ${m.name}`, `${extra}
    <p>El módulo aparecerá en el escritorio del <b>Administrador</b>. Para que otros roles lo vean, asígnales un nivel en <b>Roles y accesos</b>.</p>
    ${prueba ? `<p class="muted small">Prueba gratuita de 30 días. Al terminar se pide la licencia (Bs ${m.precio} / mes); los datos se conservan.</p>` : ""}`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="modInstalarOk('${k}',${prueba})">${prueba ? "Empezar prueba" : "Instalar"}</button>`);
}
function modInstalarOk(k, prueba) {
  const est = MOD_STORE.get("his_mod_estado", {});
  modFaltan(k).forEach(d => (est[d] = "instalado"));
  est[k] = prueba ? "prueba" : "instalado";
  MOD_STORE.set("his_mod_estado", est);
  modAplicar(); closeModal(); modDibujar();
  toast(`${modGet(k).name} instalado · ya aparece en el escritorio`);
}

function modComprar(k) {
  const m = modGet(k);
  modal(`Obtener ${m.name}`, `
    <div class="mi-head"><div class="ac-ic big">${modIc(m, 44)}</div><div><b>${m.name}</b><div class="muted small">${m.desc}</div></div></div>
    <div class="plan-grid">
      <div class="plan"><div class="muted small">Mensual</div><div class="plan-p">Bs ${m.precio}</div><div class="muted small">por mes · todas las sedes</div></div>
      <div class="plan best"><div class="muted small">Anual <span class="ac-new">2 meses gratis</span></div><div class="plan-p">Bs ${m.precio * 10}</div><div class="muted small">por año · todas las sedes</div></div>
    </div>
    <p class="muted small">Prototipo: no se realiza ningún cobro. La solicitud llega al equipo comercial de QQ Medical, que envía la cotización y la factura.</p>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button>
     ${m.estado === "prueba" ? "" : `<button class="btn btn-outline" onclick="modInstalar('${k}',true)">Probar 30 días gratis</button>`}
     <button class="btn ac-buy" onclick="closeModal();toast('Solicitud de licencia enviada · le contactaremos en 24 h')">Solicitar licencia</button>`);
}

function modDesinstalar(k) {
  const m = modGet(k), cat = modCatalogo();
  const dependen = [];
  const busca = key => cat.filter(x => modInstalado(x) && x.deps.includes(key) && !dependen.includes(x.key)).forEach(x => { dependen.push(x.key); busca(x.key); });
  busca(k);
  modal(`Desinstalar ${m.name}`, `
    <div class="alert alert-warn">${svg("alert", 16)} El módulo deja de verse para todos los usuarios. Los datos no se borran: quedan archivados y vuelven al reinstalarlo.</div>
    ${dependen.length ? `<p>También se desinstalará: <b>${dependen.map(d => modGet(d).name).join(", ")}</b>, porque lo necesitan.</p>` : ""}`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="modDesinstalarOk('${k}','${dependen.join(",")}')">Desinstalar</button>`);
}
function modDesinstalarOk(k, dep) {
  const est = MOD_STORE.get("his_mod_estado", {});
  [k, ...dep.split(",").filter(Boolean)].forEach(d => (est[d] = "disponible"));
  MOD_STORE.set("his_mod_estado", est);
  modAplicar(); closeModal(); modDibujar();
  toast(`${modGet(k).name} desinstalado`);
}

/* ---------- Roles y accesos ---------- */
const MODR = { rol: null };
const ROL_DESC = () => Object.fromEntries(((DATA.roles && DATA.roles.rows) || []).map(r => [r[0], [r[1], r[2]]]));

function rolesTodos() {
  const d = ROL_DESC();
  const sis = ROL_KEYS.map(k => ({ key: k, label: ROLES[k].label, desc: d[ROLES[k].label]?.[0] || "", usuarios: d[ROLES[k].label]?.[1] || "0", sistema: true }));
  return [...sis, ...MOD_STORE.get("his_roles_extra", [])];
}

function modRol(k) { MODR.rol = k; location.hash = "modulos/custom:rol_form"; }

function rolGuardar() {
  const extra = MOD_STORE.get("his_roles_extra", []);
  let k = MODR.rol;
  const nombre = $("#rol-nombre").value.trim();
  if (!nombre) return toast("Escriba el nombre del rol");
  if (k === "new") {
    k = "r_" + nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_");
    if (rolesTodos().some(r => r.key === k)) return toast("Ya existe un rol con ese nombre");
    extra.push({ key: k, label: nombre, desc: $("#rol-desc").value, usuarios: "0", sistema: false });
  } else {
    const r = extra.find(x => x.key === k); if (r) { r.label = nombre; r.desc = $("#rol-desc").value; }
  }
  MOD_STORE.set("his_roles_extra", extra);
  const acc = MOD_STORE.get("his_mod_accesos", {});
  acc[k] = Object.fromEntries($$("[data-acc]").map(s => [s.dataset.acc, +s.value]));
  MOD_STORE.set("his_mod_accesos", acc);
  modAplicar();
  toast(`Rol «${nombre}» guardado · cambio registrado en la bitácora`);
  location.hash = "modulos/custom:roles_acc";
}

function rolRestablecer(k) {
  const acc = MOD_STORE.get("his_mod_accesos", {}); delete acc[k]; MOD_STORE.set("his_mod_accesos", acc);
  modAplicar(); toast("Accesos restablecidos a los valores iniciales"); CUSTOM.rol_form();
}

Object.assign(CUSTOM, {
  modulos() {
    $("#view").innerHTML = controlPanel({ title: "Módulos", crumbs: "Catálogo de módulos",
      extra: `<button class="btn-g" onclick="toast('Lista de módulos actualizada · ${MOD_NUEVOS.length} disponibles para instalar')">${svg("search", 15)} Buscar actualizaciones</button>` }) + `
      <div class="content"><div class="mods-layout">
        <aside class="card mods-side" id="mods-side"></aside>
        <div class="mods-grid" id="mods-grid"></div>
      </div></div>`;
    $("#facet")?.remove();
    modDibujar();
  },

  roles_acc() {
    const inst = modCatalogo().filter(modInstalado);
    const roles = rolesTodos();
    $("#view").innerHTML = controlPanel({ title: "Roles y accesos", crumbs: "Roles",
      extra: `<button class="btn btn-new" onclick="modRol('new')">${svg("plus", 16, 2.4)}<span>Nuevo rol</span></button>` }) + `
      <div class="content"><div class="card" style="overflow:auto"><table class="list"><thead><tr><th>Rol</th><th>Descripción</th><th>Usuarios</th><th>Módulos con acceso</th><th>Tipo</th></tr></thead><tbody>
        ${roles.map(r => { const n = inst.filter(m => nivelDe(r.key, m.key) > 0).length; return `<tr data-row style="cursor:pointer" onclick="modRol('${r.key}')">
          <td><b>${r.label}</b></td><td class="muted">${r.desc || "—"}</td><td>${r.usuarios}</td>
          <td><div class="acc-bar"><span style="width:${Math.round(n / inst.length * 100)}%"></span></div><span class="small">${n} de ${inst.length}</span></td>
          <td>${r.sistema ? `<span class="badge s-gray">Sistema</span>` : `<span class="badge s-brand">Personalizado</span>`}</td></tr>`; }).join("")}
      </tbody></table></div>
      <p class="muted small" style="margin-top:10px">Haga clic en un rol para elegir su nivel de acceso en cada módulo instalado. «Sin acceso» oculta el módulo del escritorio de ese rol.</p></div>`;
    $("#facet")?.remove();
  },

  rol_form() {
    const k = MODR.rol;
    if (!k) { location.hash = "modulos/custom:roles_acc"; return; }
    const r = k === "new" ? { key: "new", label: "", desc: "", sistema: false } : rolesTodos().find(x => x.key === k);
    const inst = modCatalogo().filter(modInstalado);
    const cats = [...new Set(inst.map(m => m.cat))];
    const acc = MOD_STORE.get("his_mod_accesos", {});
    const fila = m => {
      const prot = ROL_PROTEGIDO[k]?.includes(m.key), v = k === "new" ? 0 : nivelDe(k, m.key);
      return `<div class="acc-row"><label><span class="acc-ic">${modIc(m, 22)}</span>${m.name}</label>
        <select data-acc="${m.key}" ${prot ? "disabled title='El Administrador siempre conserva este acceso'" : ""} class="${v ? "" : "none"}" onchange="this.classList.toggle('none',this.value==='0')">
          ${niveles(m.key).map((n, i) => `<option value="${i}" ${i === v ? "selected" : ""}>${n}</option>`).join("")}</select></div>`;
    };
    $("#view").innerHTML = controlPanel({ title: k === "new" ? "Nuevo rol" : r.label, crumbs: `<a href="#modulos/custom:roles_acc">Roles</a> / ${k === "new" ? "Nuevo" : r.label}`, search: false,
      extra: `${acc[k] ? `<button class="btn-g" onclick="rolRestablecer('${k}')">Restablecer</button>` : ""}<button class="btn-g" onclick="location.hash='modulos/custom:roles_acc'">Cancelar</button><button class="btn-g solid" onclick="rolGuardar()">Guardar</button>` }) + `
      <div class="content" style="max-width:1000px"><div class="sheet">
        <div class="grid g2">
          <div class="field"><label class="fl">Nombre del rol</label><div class="fc"><input id="rol-nombre" value="${r.label}" placeholder="Ej.: Jefe de enfermería" ${r.sistema ? "disabled" : ""}></div></div>
          <div class="field"><label class="fl">Tipo</label><div class="fc"><span class="badge ${r.sistema ? "s-gray" : "s-brand"}">${r.sistema ? "Rol del sistema" : "Personalizado"}</span></div></div>
          <div class="field" style="grid-column:1/-1"><label class="fl">Descripción</label><div class="fc"><input id="rol-desc" value="${r.desc || ""}" placeholder="Qué hace este rol" ${r.sistema ? "disabled" : ""}></div></div>
        </div>
        <h3 class="acc-title">Derechos de acceso</h3>
        <p class="muted small" style="margin-top:-6px">Elija el nivel en cada módulo instalado. Los niveles más altos incluyen los permisos de los anteriores.</p>
        ${cats.map(c => `<div class="acc-cat">${c}</div><div class="acc-grid">${inst.filter(m => m.cat === c).map(fila).join("")}</div>`).join("")}
      </div></div>`;
  },

  /* Pantalla de inicio de un módulo recién instalado */
  mod_inicio() {
    const m = modGet(CURRENT_APP.key);
    $("#view").innerHTML = controlPanel({ title: m.name, search: false }) + `
      <div class="content" style="max-width:820px"><div class="card card-pad">
        <div class="mi-head"><div class="ac-ic big">${modIc(m, 44)}</div><div><h2 style="margin:0">${m.name}</h2><div class="ac-tags" style="margin-top:6px">${modPrecio(m)}${modEstado(m)}</div></div></div>
        <p>${m.desc}</p>
        <div class="mi-sec">Incluye</div><ul class="mi-list">${m.incluye.map(i => `<li>${i}</li>`).join("")}</ul>
        <div class="alert alert-info">${svg("alert", 16)} Módulo instalado. Sus pantallas se agregan en la próxima versión del prototipo.</div>
        <a class="btn btn-outline" href="app.html#modulos/custom:modulos">Ver en Módulos</a>
      </div></div>`;
  },
});
