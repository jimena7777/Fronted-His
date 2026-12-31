/* =========================================================
   Portal del paciente · "Mi salud"
   Django: app `portal`, vistas por sección y datos filtrados por request.user.paciente
   ========================================================= */
const $ = s => document.querySelector(s);
const hi = (k, size = 22) => `<svg class="hi" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">${HICONS_UI[k] || ""}</svg>`;
const bs = n => "Bs " + n.toFixed(2);
function toast(m) {
  let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = m; t.classList.remove("hidden"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), 2400);
}
function sheet(title, body, actions = "") {
  closeSheet();
  const m = document.createElement("div"); m.id = "sheet"; m.className = "pp-sheet-bg";
  m.onclick = e => { if (e.target === m) closeSheet(); };
  m.innerHTML = `<div class="pp-sheet"><div class="pp-sheet-h"><b>${title}</b><button onclick="closeSheet()" aria-label="Cerrar">✕</button></div><div class="pp-sheet-b">${body}</div>${actions ? `<div class="pp-sheet-f">${actions}</div>` : ""}</div>`;
  document.body.appendChild(m);
}
function closeSheet() { const m = $("#sheet"); if (m) m.remove(); }

/* ---------- Datos de la paciente (simulados) ---------- */
const P = {
  nombre: "María Fernanda López Rojas", corto: "María Fernanda", hc: "HC-000124", ci: "6254871 LP", nac: "14/03/1992 (34 años)",
  sangre: "O Rh+", seguro: "Particular", tel: "70712345", mail: "mf.lopez@correo.bo", dir: "Calle 21 de Calacoto N.º 845, La Paz",
  contacto: "Jorge López (padre) · 71544321", alergias: ["Penicilina", "AINEs"], cronicas: ["Hipertensión arterial (I10)"],
};
const CITAS = [
  { f: "Mar 12 ene 2027", h: "08:20", tipo: "Control · Medicina general", med: "Dra. Valeria Ríos", lugar: "Sede Central · Consultorio C-101 · Piso 1", modo: "Presencial", est: "Confirmada", pago: "Pendiente", monto: 120 },
  { f: "Jue 21 ene 2027", h: "16:00", tipo: "Teleconsulta · Cardiología", med: "Dr. Marcelo Antezana", lugar: "Videollamada desde el portal", modo: "Virtual", est: "Agendada", pago: "Pagada", monto: 180 },
];
const CITAS_PAS = [
  ["29/12/2026", "Consulta · Medicina general", "Dra. Valeria Ríos", "Atendida"],
  ["28/12/2026", "Ecografía abdominal", "Imagenología", "Atendida"],
  ["15/11/2026", "Toma de muestra · Laboratorio", "Laboratorio", "Atendida"],
  ["02/09/2026", "Consulta · Cardiología", "Dr. Marcelo Antezana", "No asistió"],
];
const RES = [
  { id: "LAB-5510", f: "28/12/2026", n: "Creatinina y electrolitos", area: "Laboratorio", nuevo: true, est: "Disponible",
    v: [["Creatinina", "1.32", "mg/dL", "0.50 – 1.10", "alto"], ["Sodio", "139", "mmol/L", "135 – 145", ""], ["Potasio", "4.1", "mmol/L", "3.5 – 5.1", ""], ["Cloro", "102", "mmol/L", "98 – 107", ""]],
    nota: "La Dra. Valeria Ríos revisó este resultado: «La creatinina está levemente elevada. Lo vemos en su control del 12 de enero; mantenga buena hidratación.»" },
  { id: "IMG-1195", f: "28/12/2026", n: "Ecografía abdominal", area: "Imagenología", nuevo: false, est: "En revisión",
    nota: "El informe estará disponible cuando el radiólogo lo firme. Le avisaremos por SMS y correo." },
  { id: "LAB-5122", f: "15/11/2026", n: "Perfil lipídico", area: "Laboratorio", nuevo: false, est: "Disponible",
    v: [["Colesterol total", "212", "mg/dL", "< 200", "alto"], ["HDL", "48", "mg/dL", "> 40", ""], ["LDL", "138", "mg/dL", "< 130", "alto"], ["Triglicéridos", "130", "mg/dL", "< 150", ""]] },
  { id: "LAB-4980", f: "20/10/2026", n: "Hemograma completo", area: "Laboratorio", nuevo: false, est: "Disponible",
    v: [["Hemoglobina", "13.4", "g/dL", "12.0 – 16.0", ""], ["Leucocitos", "6 800", "/µL", "4 500 – 11 000", ""], ["Plaquetas", "245 000", "/µL", "150 000 – 450 000", ""]] },
  { id: "IMG-0911", f: "02/06/2026", n: "Radiografía de tórax PA", area: "Imagenología", nuevo: false, est: "Disponible", nota: "Sin hallazgos patológicos." },
];
const MEDS = [
  { n: "Losartán 50 mg", d: "1 comprimido cada 24 horas, en la mañana", desde: "20/10/2026", med: "Dra. Valeria Ríos", rx: "RX-2026-0981", quedan: 12, total: 30 },
  { n: "Omeprazol 20 mg", d: "1 cápsula en ayunas, por 14 días", desde: "29/12/2026", med: "Dra. Valeria Ríos", rx: "RX-2026-0981", quedan: 13, total: 14 },
];
const MSG = [
  { de: "Dra. Valeria Ríos", rol: "Medicina general", f: "Hoy · 08:42", asunto: "Su resultado de creatinina", txt: "Hola María Fernanda, revisé su resultado. Está levemente elevado; no es urgente. Lo conversamos en el control del 12 de enero. Tome 2 litros de agua al día.", nuevo: true },
  { de: "Caja · QQ Medical", rol: "Facturación", f: "Ayer · 17:10", asunto: "Pago pendiente de su próxima cita", txt: "Puede pagar su control del 12/01/2027 por QR o tarjeta desde el portal y evitar la fila de caja.", nuevo: true },
  { de: "Recepción · Sede Central", rol: "Recepción", f: "26/12/2026", asunto: "Cita confirmada", txt: "Su cita del 12/01/2027 a las 08:20 está confirmada. Llegue 15 minutos antes con su CI.", nuevo: false },
];
const PAGOS = [
  ["29/12/2026", "Consulta · Medicina general", "F-000451", 120, "Pagada"],
  ["28/12/2026", "Ecografía abdominal", "F-000437", 220, "Pagada"],
  ["28/12/2026", "Creatinina y electrolitos", "F-000436", 85, "Pagada"],
  ["15/11/2026", "Perfil lipídico", "F-000390", 110, "Pagada"],
];

/* ---------- Navegación ---------- */
const NAV = [
  ["inicio", "Inicio", "symbols/health"],
  ["citas", "Mis citas", "objects/calendar"],
  ["resultados", "Resultados", "symbols/lab-search"],
  ["medicamentos", "Medicamentos", "medications/pills-2"],
  ["mensajes", "Mensajes", "symbols/communication"],
  ["pagos", "Pagos y facturas", "objects/bills"],
  ["perfil", "Mi información", "symbols/ui-user_profile"],
];
const TABBAR = ["inicio", "citas", "resultados", "mensajes", "perfil"];
function go(k) { location.hash = k; }
function render() {
  const k = (location.hash.slice(1) || "inicio").split("/")[0];
  const cur = NAV.find(n => n[0] === k) ? k : "inicio";
  const nuevos = { resultados: RES.filter(r => r.nuevo).length, mensajes: MSG.filter(m => m.nuevo).length, pagos: 1 };
  $("#nav").innerHTML = NAV.map(([key, l, ic]) => `<a href="#${key}" class="${key === cur ? "on" : ""}">${hi(ic, 21)}<span>${l}</span>${nuevos[key] ? `<i>${nuevos[key]}</i>` : ""}</a>`).join("") +
    `<div class="pp-help"><b>¿Necesita ayuda?</b><span>Central de citas</span><a href="tel:22790000">2 279 0000</a><small>Lun a sáb · 07:00 – 20:00</small></div>`;
  $("#tabbar").innerHTML = TABBAR.map(key => { const n = NAV.find(x => x[0] === key); return `<a href="#${key}" class="${key === cur ? "on" : ""}">${hi(n[2], 22)}<span>${n[1].replace("Mi información", "Perfil").replace("Mis citas", "Citas")}</span>${nuevos[key] ? `<i></i>` : ""}</a>`; }).join("");
  $("#main").innerHTML = VIEWS[cur]();
  window.scrollTo(0, 0);
}

/* ---------- Componentes ---------- */
const chip = (t, c) => `<span class="pp-chip ${c}">${t}</span>`;
const stateChip = s => chip(s, { "Confirmada": "ok", "Agendada": "info", "Pendiente": "warn", "Pagada": "ok", "Disponible": "ok", "En revisión": "info", "Atendida": "gray", "No asistió": "bad" }[s] || "gray");
const head = (t, sub, extra = "") => `<div class="pp-h"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${extra}</div>`;
const citaCard = (c, big) => `<div class="pp-cita ${big ? "big" : ""}">
    <div class="pp-cal"><span>${c.f.split(" ")[2]}</span><b>${c.f.split(" ")[1]}</b><small>${c.f.split(" ")[0]}</small></div>
    <div class="pp-cita-b"><div class="pp-cita-t"><b>${c.tipo}</b>${stateChip(c.est)}</div>
      <div class="pp-meta">${hi("people/doctor-female", 16)} ${c.med}</div>
      <div class="pp-meta">${hi(c.modo === "Virtual" ? "symbols/video" : "symbols/geo-location", 16)} ${c.h} · ${c.lugar}</div>
      <div class="pp-actions">
        ${c.modo === "Virtual" ? `<button class="btn btn-primary btn-sm" onclick="toast('La sala se habilita 10 minutos antes de la hora')">Entrar a la videollamada</button>` : `<button class="btn btn-primary btn-sm" onclick="checkin()">Hacer check-in</button><button class="btn btn-outline btn-sm" onclick="toast('Abriendo mapa de la Sede Central')">Cómo llegar</button>`}
        ${c.pago === "Pendiente" ? `<button class="btn btn-warn btn-sm" onclick="pagar(${c.monto},'${c.tipo}')">Pagar ${bs(c.monto)}</button>` : ""}
        <button class="btn btn-link btn-sm" onclick="reprogramar()">Reprogramar</button>
      </div></div></div>`;
const flag = f => f === "alto" ? `<span class="pp-flag hi">Alto</span>` : f === "bajo" ? `<span class="pp-flag lo">Bajo</span>` : `<span class="pp-flag ok">Normal</span>`;

/* ---------- Vistas ---------- */
const VIEWS = {
  inicio() {
    const nuevo = RES.find(r => r.nuevo);
    return `
    <section class="pp-hello">
      <div><p>Buenos días,</p><h1>${P.corto}</h1><span>${P.hc} · ${P.seguro}</span></div>
      <div class="pp-quick">
        <button onclick="reservar()">${hi("objects/calendar", 26)}<span>Reservar cita</span></button>
        <button onclick="go('resultados')">${hi("symbols/lab-search", 26)}<span>Ver resultados</span></button>
        <button onclick="go('mensajes')">${hi("symbols/communication", 26)}<span>Escribir al médico</span></button>
      </div>
    </section>

    <div class="pp-alerts">
      <div class="pp-alert warn">${hi("objects/bills", 20)}<div><b>Tiene un pago pendiente de ${bs(120)}</b><span>Control del 12/01/2027 · pague por QR y evite la fila de caja.</span></div><button class="btn btn-warn btn-sm" onclick="pagar(120,'Control · Medicina general')">Pagar</button></div>
      <div class="pp-alert info">${hi("symbols/lab-search", 20)}<div><b>Resultado nuevo: ${nuevo.n}</b><span>Ya fue revisado por su médica.</span></div><button class="btn btn-outline btn-sm" onclick="verRes('${nuevo.id}')">Ver</button></div>
    </div>

    <div class="pp-grid">
      <section class="pp-card span2">
        <div class="pp-card-h"><h2>Próximas citas</h2><a href="#citas">Ver todas</a></div>
        ${CITAS.map((c, i) => citaCard(c, i === 0)).join("")}
      </section>

      <section class="pp-card">
        <div class="pp-card-h"><h2>Medicamentos activos</h2><a href="#medicamentos">Ver</a></div>
        ${MEDS.map(m => `<div class="pp-med"><div><b>${m.n}</b><span>${m.d}</span></div>
          <div class="pp-bar"><i style="width:${Math.round(m.quedan / m.total * 100)}%"></i></div><small>Quedan ${m.quedan} de ${m.total}</small></div>`).join("")}
        <button class="btn btn-outline btn-sm pp-full" onclick="toast('Solicitud de renovación enviada a la Dra. Ríos')">Pedir renovación de receta</button>
      </section>

      <section class="pp-card">
        <div class="pp-card-h"><h2>Mis últimos controles</h2><span class="pp-muted">29/12/2026</span></div>
        <div class="pp-vitals">
          <div><span>Presión arterial</span><b>132/84</b><small class="w">mmHg · algo elevada</small></div>
          <div><span>Peso</span><b>68.5</b><small>kg</small></div>
          <div><span>IMC</span><b>25.2</b><small class="w">sobrepeso leve</small></div>
          <div><span>Frec. cardíaca</span><b>76</b><small>lpm</small></div>
        </div>
      </section>

      <section class="pp-card">
        <div class="pp-card-h"><h2>Mensajes</h2><a href="#mensajes">Ver todos</a></div>
        ${MSG.slice(0, 2).map(m => `<div class="pp-msg-mini ${m.nuevo ? "new" : ""}" onclick="go('mensajes')"><span class="pp-av sm">${m.de.split(" ").filter(x => !x.endsWith(".")).slice(0, 2).map(x => x[0]).join("")}</span><div><b>${m.de}</b><span>${m.asunto}</span></div><small>${m.f}</small></div>`).join("")}
      </section>

      <section class="pp-card">
        <div class="pp-card-h"><h2>Mi información clínica</h2><a href="#perfil">Ver</a></div>
        <div class="pp-kv"><span>Alergias</span><div>${P.alergias.map(a => chip(a, "bad")).join(" ")}</div></div>
        <div class="pp-kv"><span>Condiciones</span><div>${P.cronicas.join(", ")}</div></div>
        <div class="pp-kv"><span>Grupo sanguíneo</span><div>${P.sangre}</div></div>
      </section>
    </div>`;
  },

  citas() {
    return head("Mis citas", "Reserve, confirme o reprograme sus citas presenciales y virtuales.", `<button class="btn btn-primary" onclick="reservar()">Reservar cita</button>`) + `
      <section class="pp-card"><div class="pp-card-h"><h2>Próximas</h2></div>${CITAS.map((c, i) => citaCard(c, i === 0)).join("")}</section>
      <section class="pp-card"><div class="pp-card-h"><h2>Anteriores</h2></div>
        <div class="pp-rows">${CITAS_PAS.map(([f, t, m, e]) => `<div class="pp-row"><div class="pp-row-d">${f}</div><div class="pp-row-m"><b>${t}</b><span>${m}</span></div>${stateChip(e)}${e === "Atendida" ? `<button class="btn btn-link btn-sm" onclick="toast('Descargando resumen de la atención')">Resumen</button>` : `<button class="btn btn-link btn-sm" onclick="reservar()">Reagendar</button>`}</div>`).join("")}</div>
      </section>`;
  },

  resultados() {
    return head("Resultados", "Sus resultados aparecen aquí cuando el laboratorio o el radiólogo los validan.") + `
      <section class="pp-card"><div class="pp-rows">${RES.map(r => `<div class="pp-row click" onclick="verRes('${r.id}')">
        <span class="pp-ric">${hi(r.area === "Laboratorio" ? "devices/microscope" : "devices/xray", 22)}</span>
        <div class="pp-row-m"><b>${r.n} ${r.nuevo ? chip("Nuevo", "info") : ""}</b><span>${r.area} · ${r.f} · ${r.id}</span></div>
        ${r.v && r.v.some(x => x[4]) ? `<span class="pp-flag hi">${r.v.filter(x => x[4]).length} fuera de rango</span>` : ""}
        ${stateChip(r.est)}<span class="pp-chev">›</span></div>`).join("")}</div></section>`;
  },

  medicamentos() {
    return head("Medicamentos", "Lo que su médico le indicó tomar actualmente.") + `
      <div class="pp-alert bad">${hi("symbols/alert-triangle", 20)}<div><b>Alergias registradas: ${P.alergias.join(" · ")}</b><span>Muéstrelas siempre antes de recibir un medicamento nuevo.</span></div></div>
      <div class="pp-grid">${MEDS.map(m => `<section class="pp-card"><div class="pp-medbig"><span class="pp-ric">${hi("medications/pills-2", 24)}</span><div><h2>${m.n}</h2><p>${m.d}</p></div></div>
        <div class="pp-bar"><i style="width:${Math.round(m.quedan / m.total * 100)}%"></i></div><small class="pp-muted">Quedan ${m.quedan} de ${m.total} · desde ${m.desde}</small>
        <div class="pp-kv"><span>Indicado por</span><div>${m.med}</div></div><div class="pp-kv"><span>Receta</span><div>${m.rx}</div></div>
        <div class="pp-actions"><button class="btn btn-outline btn-sm" onclick="toast('Descargando receta ${m.rx}')">Descargar receta</button><button class="btn btn-link btn-sm" onclick="toast('Solicitud de renovación enviada')">Pedir renovación</button></div></section>`).join("")}</div>`;
  },

  mensajes() {
    return head("Mensajes", "Comuníquese con su equipo de salud. Respuesta en un máximo de 48 horas hábiles.", `<button class="btn btn-primary" onclick="nuevoMsg()">Nuevo mensaje</button>`) + `
      <div class="pp-alert info">${hi("symbols/alert-triangle", 20)}<div><b>No use los mensajes para emergencias</b><span>Ante una emergencia llame al 165 o acuda a Emergencias de la Sede Central.</span></div></div>
      <section class="pp-card"><div class="pp-rows">${MSG.map(m => `<div class="pp-msg ${m.nuevo ? "new" : ""}"><span class="pp-av sm">${m.de.split(" ").filter(x => !x.endsWith(".")).slice(0, 2).map(x => x[0]).join("")}</span>
        <div><div class="pp-msg-h"><b>${m.de}</b><small>${m.rol}</small><span>${m.f}</span></div><b class="pp-subj">${m.asunto}</b><p>${m.txt}</p>
        <button class="btn btn-link btn-sm" onclick="nuevoMsg('${m.de}')">Responder</button></div></div>`).join("")}</div></section>`;
  },

  pagos() {
    return head("Pagos y facturas", "Pague en línea por QR o tarjeta y descargue sus facturas electrónicas.") + `
      <section class="pp-card pp-due"><div><span>Saldo pendiente</span><b>${bs(120)}</b><small>Control · Medicina general · 12/01/2027</small></div>
        <button class="btn btn-primary" onclick="pagar(120,'Control · Medicina general')">Pagar ahora</button></section>
      <section class="pp-card"><div class="pp-card-h"><h2>Historial</h2></div>
        <div class="pp-rows">${PAGOS.map(([f, c, fac, m, e]) => `<div class="pp-row"><div class="pp-row-d">${f}</div><div class="pp-row-m"><b>${c}</b><span>Factura ${fac}</span></div><b class="pp-amt">${bs(m)}</b>${stateChip(e)}<button class="btn btn-link btn-sm" onclick="toast('Descargando factura ${fac} (PDF)')">Factura</button></div>`).join("")}</div>
      </section>`;
  },

  perfil() {
    const kv = (l, v) => `<div class="pp-kv"><span>${l}</span><div>${v}</div></div>`;
    return head("Mi información", "Si algún dato no es correcto, puede pedir su actualización.") + `
      <div class="pp-grid">
        <section class="pp-card"><div class="pp-card-h"><h2>Datos personales</h2><button class="btn btn-link btn-sm" onclick="toast('Solicitud de actualización enviada a Admisión')">Solicitar cambio</button></div>
          ${kv("Nombre", P.nombre)}${kv("CI", P.ci)}${kv("Nacimiento", P.nac)}${kv("Historia clínica", P.hc)}${kv("Tipo de paciente", P.seguro)}</section>
        <section class="pp-card"><div class="pp-card-h"><h2>Contacto</h2><button class="btn btn-link btn-sm" onclick="toast('Datos de contacto guardados')">Editar</button></div>
          ${kv("Celular", P.tel)}${kv("Correo", P.mail)}${kv("Dirección", P.dir)}${kv("Contacto de emergencia", P.contacto)}</section>
        <section class="pp-card"><div class="pp-card-h"><h2>Información clínica</h2></div>
          ${kv("Grupo sanguíneo", P.sangre)}${kv("Alergias", P.alergias.map(a => chip(a, "bad")).join(" "))}${kv("Condiciones", P.cronicas.join(", "))}</section>
        <section class="pp-card"><div class="pp-card-h"><h2>Seguridad y avisos</h2></div>
          ${kv("Verificación en dos pasos", chip("Activada", "ok"))}${kv("Avisos por SMS", chip("Sí", "ok"))}${kv("Avisos por correo", chip("Sí", "ok"))}
          <div class="pp-actions"><button class="btn btn-outline btn-sm" onclick="toast('Le enviamos un enlace para cambiar su contraseña')">Cambiar contraseña</button><button class="btn btn-link btn-sm" onclick="toast('Descargando copia de su historia clínica')">Descargar mi historia clínica</button></div></section>
      </div>`;
  },
};

/* ---------- Acciones ---------- */
function verRes(id) {
  const r = RES.find(x => x.id === id);
  sheet(r.n, `<div class="pp-muted">${r.area} · ${r.f} · ${r.id}</div>
    ${r.v ? `<table class="pp-tbl"><thead><tr><th>Prueba</th><th>Resultado</th><th>Referencia</th><th></th></tr></thead><tbody>${r.v.map(([n, v, u, ref, f]) => `<tr class="${f ? "out" : ""}"><td>${n}</td><td><b>${v}</b> ${u}</td><td>${ref}</td><td>${flag(f)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${r.nota ? `<div class="pp-note">${r.nota}</div>` : ""}`,
    `${r.est === "Disponible" ? `<button class="btn btn-outline" onclick="toast('Descargando PDF firmado')">Descargar PDF</button>` : ""}<button class="btn btn-primary" onclick="closeSheet();nuevoMsg('Dra. Valeria Ríos')">Consultar a mi médica</button>`);
}
function pagar(monto, concepto) {
  sheet("Pagar en línea", `<div class="pp-pay"><span>${concepto}</span><b>${bs(monto)}</b></div>
    <div class="pp-paytabs"><button class="on" onclick="payTab(this,'qr')">QR Simple</button><button onclick="payTab(this,'card')">Tarjeta</button></div>
    <div id="payBody"><div class="pp-qr"><div class="pp-qrbox"></div><p>Escanee con la app de su banco.<br><small>El QR vence en 15:00 minutos.</small></p></div></div>
    <p class="pp-muted small">Recibirá su factura electrónica en ${P.mail}.</p>`,
    `<button class="btn btn-outline" onclick="closeSheet()">Cancelar</button><button class="btn btn-primary" onclick="closeSheet();toast('Pago registrado. Su factura llegará por correo.')">Ya pagué</button>`);
}
function payTab(btn, t) {
  btn.parentNode.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === btn));
  $("#payBody").innerHTML = t === "qr" ? `<div class="pp-qr"><div class="pp-qrbox"></div><p>Escanee con la app de su banco.<br><small>El QR vence en 15:00 minutos.</small></p></div>`
    : `<div class="pp-form"><label>Número de tarjeta<input placeholder="Tarjeta de prueba" disabled></label><div class="pp-2"><label>Vence<input placeholder="MM/AA" disabled></label><label>CVV<input placeholder="•••" disabled></label></div>
       <p class="pp-muted small">Demo: el pago con tarjeta lo procesa la pasarela; aquí no se ingresan datos.</p></div>`;
}
/* ---------- Reservar cita: 1 Cita → 2 Pago → 3 Confirmada ----------
   La cita solo queda reservada cuando se paga. Reprogramar no cobra de nuevo. */
const RV_ESP = { "Medicina general": 120, "Cardiología": 180, "Ginecología": 150, "Pediatría": 130 };
const RV_PRO = { "Medicina general": ["Dra. Valeria Ríos", "Dr. Andrés Villca"], "Cardiología": ["Dr. Marcelo Antezana"], "Ginecología": ["Dra. Carla Mendoza"], "Pediatría": ["Dr. Luis Quispe"] };
const RV_HORAS = ["08:00", "08:20", "09:40", "10:00", "11:20", "15:00", "15:40", "16:20"];
let RV = {};

function reservar(reprog = false) {
  RV = { reprog, esp: "Medicina general", modo: "Presencial · Sede Central", pro: "Dra. Valeria Ríos", hora: "08:20", motivo: "", metodo: "qr" };
  sheet(reprog ? "Reprogramar cita" : "Reservar cita", `<div id="rvSteps"></div><div id="rvBody"></div>`, `<div id="rvFoot" class="pp-rv-foot"></div>`);
  rvPaso(1);
}
function reprogramar() { reservar(true); }

function rvGuardar() {   /* lee el paso 1 antes de cambiar de paso */
  const v = id => $("#" + id)?.value;
  if ($("#rvEsp")) Object.assign(RV, { esp: v("rvEsp"), modo: v("rvModo"), pro: v("rvPro"), motivo: v("rvMot"), hora: $(".pp-slots button.on")?.textContent || RV.hora });
}
function rvEsp(e) {
  RV.esp = e; RV.pro = RV_PRO[e][0];
  $("#rvPro").innerHTML = RV_PRO[e].map(x => `<option>${x}</option>`).join("") + `<option>Primer profesional disponible</option>`;
  $("#rvPrecio").textContent = bs(RV_ESP[e]);
}

function rvPaso(n) {
  rvGuardar();
  const pasos = RV.reprog ? ["Cita", "Listo"] : ["Cita", "Pago", "Confirmada"];
  const idx = RV.reprog && n === 3 ? 2 : n;
  $("#rvSteps").innerHTML = `<div class="pp-steps">${pasos.map((p, i) => `<div class="${i + 1 < idx ? "done" : i + 1 === idx ? "on" : ""}"><span>${i + 1 < idx ? "✓" : i + 1}</span>${p}</div>`).join("")}</div>`;
  const monto = RV_ESP[RV.esp];
  const resumen = `<div class="pp-rv-sum">
      <div><span>Especialidad</span><b>${RV.esp}</b></div><div><span>Profesional</span><b>${RV.pro}</b></div>
      <div><span>Fecha y hora</span><b>Lun 11 ene 2027 · ${RV.hora}</b></div><div><span>Atención</span><b>${RV.modo}</b></div></div>`;

  if (n === 1) {
    $("#rvBody").innerHTML = `<div class="pp-form">
      <label>Especialidad<select id="rvEsp" onchange="rvEsp(this.value)">${Object.keys(RV_ESP).map(e => `<option ${e === RV.esp ? "selected" : ""}>${e}</option>`).join("")}</select></label>
      <label>Tipo de atención<select id="rvModo">${["Presencial · Sede Central", "Presencial · Sede Norte", "Teleconsulta"].map(m => `<option ${m === RV.modo ? "selected" : ""}>${m}</option>`).join("")}</select></label>
      <label>Profesional<select id="rvPro">${[...RV_PRO[RV.esp], "Primer profesional disponible"].map(x => `<option ${x === RV.pro ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <div class="pp-lbl">Horarios disponibles · lunes 11 de enero</div>
      <div class="pp-slots">${RV_HORAS.map(h => `<button class="${h === RV.hora ? "on" : ""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this))">${h}</button>`).join("")}</div>
      <label>Motivo (opcional)<textarea id="rvMot" rows="2" placeholder="Control de presión arterial">${RV.motivo}</textarea></label></div>
      ${RV.reprog ? `<p class="pp-muted small">Su pago anterior se mantiene: no se cobra de nuevo al reprogramar.</p>` : `<div class="pp-rv-total"><span>Costo de la consulta</span><b id="rvPrecio">${bs(monto)}</b></div>`}`;
    $("#rvFoot").innerHTML = `<button class="btn btn-outline" onclick="closeSheet()">Cancelar</button>
      <button class="btn btn-primary" onclick="rvPaso(${RV.reprog ? 3 : 2})">${RV.reprog ? "Confirmar cambio" : `Continuar al pago →`}</button>`;
  }

  if (n === 2) {
    $("#rvBody").innerHTML = `${resumen}
      <div class="pp-pay"><span>Total a pagar</span><b>${bs(monto)}</b></div>
      <div class="pp-paytabs"><button class="${RV.metodo === "qr" ? "on" : ""}" onclick="RV.metodo='qr';payTab(this,'qr')">QR Simple</button><button class="${RV.metodo === "card" ? "on" : ""}" onclick="RV.metodo='card';payTab(this,'card')">Tarjeta</button></div>
      <div id="payBody"></div>
      <p class="pp-muted small">Su horario queda separado 15 minutos mientras paga. La cita se confirma al registrarse el pago y la factura llega a ${P.mail}.</p>`;
    payTab($(".pp-paytabs button.on"), RV.metodo);
    $("#rvFoot").innerHTML = `<button class="btn btn-outline" onclick="rvPaso(1)">← Atrás</button>
      <button class="btn btn-primary" onclick="rvPaso(3)">Ya pagué · confirmar reserva</button>`;
  }

  if (n === 3) {
    $("#rvBody").innerHTML = `<div class="pp-rv-ok"><div class="pp-rv-check">✓</div>
        <h3>${RV.reprog ? "Cita reprogramada" : "¡Cita reservada y pagada!"}</h3>
        <p class="pp-muted">${RV.reprog ? "Le enviamos el nuevo horario por SMS." : `Pago de ${bs(monto)} registrado · factura enviada a ${P.mail}. Le enviamos la confirmación por SMS.`}</p></div>
      ${resumen}`;
    $("#rvFoot").innerHTML = `<button class="btn btn-outline" onclick="closeSheet();go('citas')">Ver mis citas</button><button class="btn btn-primary" onclick="closeSheet()">Listo</button>`;
  }
}
function checkin() {
  sheet("Check-in de su cita", `<p>Confirme sus datos para avisar a Recepción que llegará. Así no tendrá que hacer fila.</p>
    <div class="pp-kv"><span>Celular</span><div>${P.tel}</div></div><div class="pp-kv"><span>Tipo de paciente</span><div>${P.seguro}</div></div><div class="pp-kv"><span>Alergias</span><div>${P.alergias.join(", ")}</div></div>
    <label class="pp-check"><input type="checkbox" checked> Mis datos están correctos</label>`,
    `<button class="btn btn-outline" onclick="closeSheet()">Cancelar</button><button class="btn btn-primary" onclick="closeSheet();toast('Check-in listo. Muestre su CI en Recepción.')">Confirmar check-in</button>`);
}
function nuevoMsg(para = "") {
  sheet("Nuevo mensaje", `<div class="pp-form"><label>Para<select>${["Dra. Valeria Ríos", "Dr. Marcelo Antezana", "Caja · QQ Medical", "Recepción · Sede Central"].map(x => `<option ${x === para || x.startsWith(para) && para ? "selected" : ""}>${x}</option>`).join("")}</select></label>
    <label>Asunto<input placeholder="Consulta sobre mi resultado"></label><label>Mensaje<textarea rows="4" placeholder="Escriba su consulta"></textarea></label></div>`,
    `<button class="btn btn-outline" onclick="closeSheet()">Cancelar</button><button class="btn btn-primary" onclick="closeSheet();toast('Mensaje enviado')">Enviar</button>`);
}

$("#icMsg").innerHTML = hi("symbols/communication", 22);
window.addEventListener("hashchange", render);
render();
