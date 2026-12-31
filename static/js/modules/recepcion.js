/* =========================================================
   M3 · Recepción
   Pacientes del día, admisión de citas reservadas, asistente de nueva
   atención (paciente → servicio → pago → ticket) y pantalla de turnos.
   ========================================================= */

Object.assign(CUSTOM, {
  /* ---- M3 Recepción: pacientes del día ---- */
  recepcion_dia(f) {
    const d = DATA.llegadas, si = d.cols.indexOf("Estado");
    const CI = ["6254871 LP", "4789563 LP", "8521473 CB", "3698521 SC", "9632587 LP", "5874123 OR", "7412589 LP", "6633120 LP", "8120456 SC", "9011234 LP", "4471209 LP"];
    const rows = d.rows.map((r, i) => ({ r, ci: CI[i] })).sort((x, y) => x.r[0].localeCompare(y.r[0]));
    const orden = ["Agendada", "Confirmada", "En espera", "En cola de triaje", "En atención", "Atendida", "No asistió", "Cancelada"];
    const estados = [...new Set([...orden.filter(e => rows.some(x => x.r[si] === e)), ...rows.map(x => x.r[si])])];
    const flt = window._recF && estados.includes(window._recF) ? window._recF : "Todos";
    const vis = flt === "Todos" ? rows : rows.filter(x => x.r[si] === flt);
    const espera = r => { if (r[1] === "—" || !["En espera", "En cola de triaje", "En triaje"].includes(r[si])) return "—"; const [h, m] = r[1].split(":").map(Number); return Math.max(0, (9 * 60 + 14) - (h * 60 + m)) + " min"; };
    const pagoTxt = v => v === "Pagada" ? `<span class="pay-txt pay-ok">Pagada</span>`
      : v === "Pendiente" ? `<span class="pay-txt pay-warn">Pendiente</span>`
      : v === "Exonerada" ? `<span class="pay-txt muted">Exonerada</span>`
      : `<span class="muted">—</span>`;
    const accion = (r) => ({
      "Agendada": ["Admitir", "act act-admitir", "admitir"],
      "Confirmada": ["Admitir", "act act-admitir", "admitir"],
      "En espera": r[6] === "Pendiente" ? ["Enviar a caja", "act act-caja", "caja"] : null,
      "No asistió": ["Reprogramar", "act act-reprog", "reprog"],
      "Cancelada": ["Reprogramar", "act act-reprog", "reprog"],
    }[r[si]] || null);
    const estOpts = ["Todos", ...estados].map(k => ({
      value: k, label: k === "Todos" ? "Todos los estados" : k,
      count: (k === "Todos" ? rows : rows.filter(x => x.r[si] === k)).length,
    }));
    $("#view").innerHTML = controlPanel({ title: "Pacientes del día",
        views: [["list", "recepcion/custom:recepcion_dia", true], ["kanban", "recepcion/kanban:llegadas", false]] }) + `
      <div class="content rec">
        <div class="flt-bar">
          <div class="flt-sel">
            ${ssRender({ id: "recFltEstado", label: "Estado", value: flt, options: estOpts, onChange: "recSetEstado" })}
          </div>
          <form class="flt-act" onsubmit="event.preventDefault();recDesdeBusqueda(this.q.value)">
            <input name="q" placeholder="CI o nombre del paciente">
            <button class="btn btn-primary btn-new">${svg("plus", 16, 2.4)}<span>Nueva atención</span></button>
          </form>
        </div>
        <div class="tbl-bar"><span class="pager" title="Paginación de la tabla"><span id="listPagerTxt">${vis.length ? `1-${vis.length}` : "0"} / ${vis.length}</span> <button class="btn btn-sm btn-outline" title="Página anterior">‹</button><button class="btn btn-sm btn-outline" title="Página siguiente">›</button></span></div>
        <div class="card" style="overflow:auto"><table class="list rec-tbl">
          <thead><tr><th style="width:64px">Hora</th><th>Paciente</th><th>Atención</th><th>Profesional</th><th style="width:92px">Ingreso</th><th style="width:92px">Pago</th><th style="width:136px">Estado</th><th style="width:126px"></th></tr></thead>
          <tbody>${vis.map(({ r, ci }) => {
            const idx = d.rows.indexOf(r);
            const act = accion(r);
            const actHtml = act
              ? `<button class="btn btn-sm ${act[1]}" onclick="event.stopPropagation();${act[2] === "admitir" ? `recAdmitir(${idx},'${ci}')` : act[2] === "caja" ? `recEnviarCaja(${idx})` : `recReprogramar(${idx})`}">${act[0]}</button>`
              : `<span class="muted">—</span>`;
            return `<tr data-row class="${["No asistió", "Cancelada"].includes(r[si]) ? "dim" : ""}" onclick="recVerDetalle(${idx},'${ci}')">
            <td class="mono">${r[0]}</td>
            <td><b class="rec-pac-name">${r[2]}</b><div class="muted small">CI ${ci}</div></td>
            <td>${r[3]}</td>
            <td>${r[4]}<div class="muted small">${r[5]}</div></td>
            <td class="mono">${r[1]}${espera(r) !== "—" ? `<div class="small ${parseInt(espera(r)) > 15 ? "late" : "muted"}">espera ${espera(r)}</div>` : ""}</td>
            <td>${pagoTxt(r[6])}</td>
            <td>${badge(r[si])}</td>
            <td style="text-align:right">${actHtml}</td></tr>`;
          }).join("") || `<tr><td colspan="8" class="muted" style="padding:28px;text-align:center">No hay pacientes en este estado.</td></tr>`}</tbody>
        </table></div>
      </div>`;
  },
});

function recSetEstado(v) { window._recF = v; CUSTOM.recepcion_dia(); }

function recDesdeBusqueda(q) {
  q = (q || "").trim().toLowerCase();
  const p = q && DATA.pacientes.rows.find(r => (r[0] + r[1] + r[2]).toLowerCase().includes(q));
  recNueva(p ? p[0] : null);
}
function recVerDetalle(i, ci) {
  const r = DATA.llegadas.rows[i]; if (!r) return;
  const fila = (k, v) => `<div class="adm-row"><span>${k}</span><b>${v}</b></div>`;
  const tieneComp = r[6] === "Pagada" || r[7] === "Atendida";
  modal("Detalle de la atención", `
    <div class="adm-head"><span class="adm-av">${initials(r[2])}</span><div><b>${r[2]}</b><div class="muted small">CI ${ci}</div></div>${badge(r[7])}</div>
    <div class="adm-box">
      ${fila("Hora de cita", r[0])}${fila("Hora de ingreso", r[1])}${fila("Atención", r[3])}${fila("Profesional", `${r[4]} · ${r[5]}`)}${fila("Origen", origen(r[8], false))}${fila("Pago", r[6] !== "—" ? badge(r[6]) : "—")}
    </div>`,
    tieneComp ? `<button class="btn btn-g" onclick="closeModal();toast('Mostrando comprobante de ${r[2]}')">${svg("print", 14)} Ver comprobante</button>` : "");
}
function recAgregarATriaje(r, prio = false) {
  const pac = DATA.pacientes.rows.find(p => p[1] === r[2]);
  const edad = pac ? pac[3] : "—";
  const ing = r[1] === "—" ? "09:14" : r[1];
  const [h, m] = ing.split(":").map(Number);
  const esp = isFinite(h) ? Math.max(0, (9 * 60 + 14) - (h * 60 + m)) + " min" : "0 min";
  if (!DATA.triaje.rows.some(t => t[1] === r[2])) {
    DATA.triaje.rows.push([prio ? "Prioritario" : "Normal", r[2], edad, ing, esp, r[4], "En espera"]);
  }
}
const recRequiereTriaje = r => r[3].startsWith("Consulta") && r[5] !== "Virtual";
function recEnviarCaja(i) {
  const r = DATA.llegadas.rows[i]; if (!r) return;
  modal("Enviar a caja", `<p><b>${r[2]}</b> · ${r[3]}</p>
    <div class="alert alert-warn">${svg("alert", 16)} Esta atención tiene pago pendiente. Al enviarlo a caja quedará habilitado para cobro.</div>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button>
     <button class="btn btn-warn" onclick="closeModal();toast('${r[2]} enviado a caja')">Confirmar envío a caja</button>`);
}
function recReprogramar(i) {
  const r = DATA.llegadas.rows[i]; if (!r) return;
  modal("Reprogramar cita", `<p><b>${r[2]}</b> · Estado actual: ${badge(r[7])}</p>
    <p class="muted small">Se abrirá la agenda para asignar una nueva fecha y hora con ${r[4]}.</p>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button>
     <button class="btn btn-primary" onclick="closeModal();location.hash='agenda/custom:agenda_cal';toast('Seleccione el nuevo horario en Agenda')">Ir a Agenda</button>`);
}

/* =========================================================
   M3 Recepción · Atención con ficha (flujo de admisión de consulta externa)
   1) Paciente  2) Servicio y ficha  3) Pago  4) Ticket
   Django: recepcion/views.py -> AtencionWizard (FormWizard o 4 vistas con sesión)
           modelos: Ficha(medico, turno, fecha, numero, paciente, estado)
                    Atencion(paciente, servicio, ficha, comprobante, factura)
   ========================================================= */
const TURNOS = [
  { id: "mg-rios", esp: "Medicina general", cod: "MG", med: "Dra. Valeria Ríos", cons: "C-101", piso: "1", ini: "08:00", dur: 20, total: 20, tomadas: [1, 2, 3, 4, 5, 6, 8, 9, 11], precio: 120, serv: "Consulta medicina general" },
  { id: "mg-quispe", esp: "Medicina general", cod: "MG", med: "Dr. Iván Quispe", cons: "C-103", piso: "1", ini: "08:00", dur: 20, total: 20, tomadas: [1, 2, 3, 5], precio: 120, serv: "Consulta medicina general" },
  { id: "car-antezana", esp: "Cardiología", cod: "CA", med: "Dr. Marcelo Antezana", cons: "C-204", piso: "2", ini: "08:30", dur: 30, total: 12, tomadas: [1, 2, 3, 4, 5, 6, 7, 9, 10], precio: 180, serv: "Consulta cardiología" },
  { id: "gin-paredes", esp: "Ginecología", cod: "GI", med: "Dra. Silvia Paredes", cons: "C-108", piso: "1", ini: "09:00", dur: 30, total: 12, tomadas: [1, 2, 4], precio: 160, serv: "Consulta ginecología" },
  { id: "ped-villca", esp: "Pediatría", cod: "PE", med: "Dr. Andrés Villca", cons: "C-110", piso: "1", ini: "09:00", dur: 20, total: 16, tomadas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], precio: 150, serv: "Consulta pediatría" },
  { id: "lab", area: "lab", esp: "Laboratorio", cod: "LB", med: "Toma de muestras", cons: "LAB-1", piso: "PB", ini: "07:00", dur: 5, total: 60, tomadas: Array.from({ length: 23 }, (_, i) => i + 1), precio: 60, serv: "Hemograma completo" },
  { id: "tra-mendoza", esp: "Traumatología", cod: "TR", med: "Dr. Raúl Mendoza", cons: "C-212", piso: "2", ini: "08:00", dur: 20, total: 15, tomadas: [1, 2, 3, 4, 6], precio: 170, serv: "Consulta traumatología" },
  { id: "tra-cruz", esp: "Traumatología", cod: "TR", med: "Dra. Paola Cruz", cons: "C-214", piso: "2", ini: "10:00", dur: 20, total: 12, tomadas: [1], precio: 170, serv: "Consulta traumatología" },
  { id: "der-luna", esp: "Dermatología", cod: "DE", med: "Dra. Carla Luna", cons: "C-305", piso: "3", ini: "08:30", dur: 20, total: 14, tomadas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], precio: 160, serv: "Consulta dermatología" },
  { id: "oft-arce", esp: "Oftalmología", cod: "OF", med: "Dr. Julio Arce", cons: "C-306", piso: "3", ini: "09:00", dur: 15, total: 20, tomadas: [1, 2, 3, 4, 5, 6, 7], precio: 150, serv: "Consulta oftalmología" },
  { id: "otr-vega", esp: "Otorrinolaringología", cod: "OT", med: "Dr. Mario Vega", cons: "C-307", piso: "3", ini: "08:00", dur: 20, total: 12, tomadas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], precio: 160, serv: "Consulta otorrinolaringología" },
  { id: "neu-sanz", esp: "Neurología", cod: "NE", med: "Dra. Elena Sanz", cons: "C-220", piso: "2", ini: "09:00", dur: 30, total: 8, tomadas: [1, 2, 3, 5], precio: 200, serv: "Consulta neurología" },
  { id: "gas-rocha", esp: "Gastroenterología", cod: "GA", med: "Dr. Fernando Rocha", cons: "C-222", piso: "2", ini: "08:00", dur: 30, total: 10, tomadas: [1, 2], precio: 190, serv: "Consulta gastroenterología" },
  { id: "end-flores", esp: "Endocrinología", cod: "EN", med: "Dra. Mónica Flores", cons: "C-224", piso: "2", ini: "08:30", dur: 30, total: 10, tomadas: [1, 2, 3, 4, 5, 6], precio: 190, serv: "Consulta endocrinología" },
  { id: "uro-paz", esp: "Urología", cod: "UR", med: "Dr. Alberto Paz", cons: "C-226", piso: "2", ini: "10:00", dur: 20, total: 12, tomadas: [1, 2, 3], precio: 180, serv: "Consulta urología" },
  { id: "nut-ortiz", esp: "Nutrición", cod: "NU", med: "Lic. Daniela Ortiz", cons: "C-112", piso: "1", ini: "08:00", dur: 30, total: 10, tomadas: [1, 2, 3, 4], precio: 100, serv: "Consulta nutrición" },
  { id: "psi-gutierrez", esp: "Psicología", cod: "PS", med: "Lic. Andrea Gutiérrez", cons: "C-114", piso: "1", ini: "09:00", dur: 45, total: 6, tomadas: [1, 2], precio: 130, serv: "Consulta psicología" },
  { id: "odo-salas", esp: "Odontología", cod: "OD", med: "Dr. Pablo Salas", cons: "OD-1", piso: "PB", ini: "08:00", dur: 30, total: 12, tomadas: [1, 2, 3, 4, 5, 6, 7], precio: 120, serv: "Consulta odontología" },
  /* Imagenología: requiere orden médica; el precio depende del estudio */
  { id: "rx-1", area: "imagen", esp: "Rayos X", cod: "RX", med: "Lic. Tec. Jhonny Apaza", cons: "RX-1", piso: "PB", ini: "07:00", dur: 10, total: 40, tomadas: Array.from({ length: 14 }, (_, i) => i + 1), precio: 120, serv: "Radiografía",
    estudios: [["Radiografía de tórax PA", 120], ["Radiografía de tórax PA y lateral", 160], ["Radiografía de columna lumbar", 180], ["Radiografía de rodilla (2 proyecciones)", 150], ["Radiografía de mano", 110]], prep: "Retirar objetos metálicos. Avisar si existe posibilidad de embarazo." },
  { id: "eco-salinas", area: "imagen", esp: "Ecografía", cod: "EC", med: "Dr. Hugo Salinas", cons: "ECO-1", piso: "PB", ini: "08:00", dur: 20, total: 18, tomadas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], precio: 220, serv: "Ecografía",
    estudios: [["Ecografía abdominal completa", 220], ["Ecografía obstétrica", 200], ["Ecografía pélvica", 190], ["Ecografía tiroidea", 210], ["Ecografía renal y vías urinarias", 200]], prep: "Abdominal: 6 h de ayuno. Pélvica: vejiga llena (1 L de agua 1 h antes)." },
  { id: "eco-morales", area: "imagen", esp: "Ecografía", cod: "EC", med: "Dra. Lorena Morales", cons: "ECO-2", piso: "PB", ini: "14:00", dur: 20, total: 12, tomadas: [1, 2], precio: 220, serv: "Ecografía",
    estudios: [["Ecografía abdominal completa", 220], ["Ecografía obstétrica", 200], ["Ecografía mamaria", 230], ["Ecografía Doppler venoso", 320]], prep: "Abdominal: 6 h de ayuno. Pélvica: vejiga llena (1 L de agua 1 h antes)." },
  { id: "tc-1", area: "imagen", esp: "Tomografía", cod: "TC", med: "Dr. Gonzalo Arias", cons: "TC-1", piso: "PB", ini: "08:00", dur: 30, total: 12, tomadas: [1, 2, 3, 4, 5], precio: 650, serv: "Tomografía",
    estudios: [["Tomografía de cráneo simple", 650], ["Tomografía de tórax simple", 750], ["Tomografía de abdomen con contraste", 1200]], prep: "Con contraste: 4 h de ayuno y creatinina reciente. Indicar alergias." },
  { id: "mm-1", area: "imagen", esp: "Mamografía", cod: "MM", med: "Dra. Lorena Morales", cons: "MAMO-1", piso: "PB", ini: "08:00", dur: 20, total: 14, tomadas: [1, 2, 3], precio: 280, serv: "Mamografía",
    estudios: [["Mamografía bilateral", 280], ["Mamografía con proyecciones adicionales", 340]], prep: "No usar desodorante, talco ni cremas el día del estudio." },
  { id: "rm-1", area: "imagen", esp: "Resonancia magnética", cod: "RM", med: "Dr. Gonzalo Arias", cons: "RM-1", piso: "S1", ini: "08:00", dur: 45, total: 8, tomadas: [1, 2, 3, 4, 5, 6, 7, 8], precio: 1800, serv: "Resonancia",
    estudios: [["Resonancia de rodilla", 1800], ["Resonancia de columna lumbar", 1900], ["Resonancia de cerebro", 2100]], prep: "Retirar todo objeto metálico. Avisar si tiene marcapasos, prótesis o implantes." },
  /* Telemedicina: videollamada, sin consultorio físico */
  { id: "tele-rios", area: "tele", esp: "Teleconsulta · Medicina general", cod: "VG", med: "Dra. Valeria Ríos", cons: "Virtual", piso: "—", ini: "15:00", dur: 20, total: 9, tomadas: [1, 2, 3], precio: 100, serv: "Teleconsulta medicina general" },
  { id: "tele-antezana", area: "tele", esp: "Teleconsulta · Cardiología", cod: "VC", med: "Dr. Marcelo Antezana", cons: "Virtual", piso: "—", ini: "16:00", dur: 30, total: 4, tomadas: [1], precio: 150, serv: "Teleconsulta cardiología" },
  { id: "tele-ortiz", area: "tele", esp: "Teleconsulta · Nutrición", cod: "VN", med: "Lic. Daniela Ortiz", cons: "Virtual", piso: "—", ini: "14:00", dur: 30, total: 6, tomadas: [1, 2], precio: 80, serv: "Teleconsulta nutrición" },
  { id: "tele-gutierrez", area: "tele", esp: "Teleconsulta · Psicología", cod: "VP", med: "Lic. Andrea Gutiérrez", cons: "Virtual", piso: "—", ini: "17:00", dur: 45, total: 4, tomadas: [1, 2, 3, 4], precio: 110, serv: "Teleconsulta psicología" },
];
const ESP_INFO = {
  "Medicina general": { ic: "devices/stethoscope", tags: "consulta general control chequeo resfrio fiebre presion" },
  "Cardiología": { ic: "specialties/cardiology", tags: "corazon presion arterial electrocardiograma ecg" },
  "Ginecología": { ic: "people/doctor-female", tags: "mujer embarazo prenatal obstetricia papanicolau" },
  "Pediatría": { ic: "people/outpatient", tags: "niño niña bebe infantil vacunas" },
  "Laboratorio": { ic: "devices/microscope", tags: "analisis sangre orina muestra hemograma glucosa" },
  "Traumatología": { ic: "people/person", tags: "hueso fractura rodilla columna esguince" },
  "Dermatología": { ic: "people/person", tags: "piel acne manchas lunares alergia" },
  "Oftalmología": { ic: "symbols/diagnostics", tags: "ojos vista lentes vision" },
  "Otorrinolaringología": { ic: "symbols/diagnostics", tags: "oido nariz garganta otorrino sinusitis" },
  "Neurología": { ic: "symbols/diagnostics", tags: "cabeza migraña dolor de cabeza nervios epilepsia" },
  "Gastroenterología": { ic: "symbols/diagnostics", tags: "estomago gastritis digestion colon" },
  "Endocrinología": { ic: "symbols/diagnostics", tags: "diabetes tiroides hormonas" },
  "Urología": { ic: "symbols/diagnostics", tags: "riñon prostata vias urinarias" },
  "Nutrición": { ic: "symbols/health", tags: "dieta peso alimentacion obesidad" },
  "Psicología": { ic: "people/group-discussion_meeting", tags: "terapia ansiedad emocional salud mental" },
  "Odontología": { ic: "symbols/health", tags: "dientes muela dental odontologo" },
  "Ecografía": { ic: "devices/ultrasound-scanner", tags: "eco imagen ultrasonido obstetrica abdominal doppler" },
  "Rayos X": { ic: "devices/xray", tags: "radiografia placa imagen torax rx" },
  "Tomografía": { ic: "devices/xray", tags: "tac tomografia imagen contraste" },
  "Mamografía": { ic: "devices/sonogram", tags: "mama seno imagen" },
  "Resonancia magnética": { ic: "devices/xray", tags: "resonancia rm imagen" },
  "Teleconsulta · Medicina general": { ic: "symbols/telemedicine", tags: "virtual video teleconsulta online" },
  "Teleconsulta · Cardiología": { ic: "symbols/telemedicine", tags: "virtual video teleconsulta online corazon" },
  "Teleconsulta · Nutrición": { ic: "symbols/telemedicine", tags: "virtual video teleconsulta online dieta" },
  "Teleconsulta · Psicología": { ic: "symbols/telemedicine", tags: "virtual video teleconsulta online terapia" },
};
const sinTilde = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const AREAS = [
  ["consulta", "Consulta externa", "devices/stethoscope", "Especialidades con ficha en consultorio"],
  ["lab", "Laboratorio", "devices/microscope", "Toma de muestras y análisis"],
  ["imagen", "Imagenología", "devices/xray", "Rayos X, ecografía, tomografía y más · requiere orden"],
  ["tele", "Telemedicina", "symbols/telemedicine", "Consulta por videollamada desde el celular"],
];
const areaDe = t => t.area || "consulta";
const ESP_FREC = { consulta: ["Medicina general", "Pediatría", "Ginecología", "Cardiología", "Traumatología", "Odontología"], lab: LAB_CAT.map(c => c[1]),
  imagen: ["Rayos X", "Ecografía", "Tomografía", "Mamografía", "Resonancia magnética"], tele: ["Teleconsulta · Medicina general", "Teleconsulta · Cardiología", "Teleconsulta · Nutrición", "Teleconsulta · Psicología"] };
const esTele = t => t && areaDe(t) === "tele";
const recLabSel = () => LAB_EXAMENES.filter(e => (REC.lab || []).includes(e[0]));
const recServ = () => (areaDe(REC.turno) === "lab" ? "Laboratorio: " + recLabSel().map(e => e[1]).join(", ") : REC.estudio ? REC.estudio[0] : REC.turno.serv);
const COBERTURA = { "Particular": 0, "Asegurado · CNS": 100, "Convenio · BISA Seguros": 80 };
let REC = null;
const recReset = (pac = null) => (REC = { paso: 1, pac, area: "consulta", esp: null, estudio: null, orden: "", lab: [], labCat: null, turno: null, ficha: null, prioridad: false, metodo: "Efectivo", recibido: "", nit: "", razon: "", n: null });
const bsF = n => "Bs " + Number(n).toFixed(2);
const horaFicha = (t, n) => { const [h, m] = t.ini.split(":").map(Number); const x = h * 60 + m + (n - 1) * t.dur; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
const libres = t => t.total - t.tomadas.length;
const fichaTxt = (t, n) => `${t.cod}-${String(n).padStart(2, "0")}`;
function recMontos() {
  const t = REC.turno, cob = COBERTURA[REC.pac[6]] || 0;
  const precio = t ? (areaDe(t) === "lab" ? recLabSel().reduce((n, e) => n + e[5], 0) : REC.estudio ? REC.estudio[1] : t.precio) : 0, cubre = Math.round(precio * cob) / 100;
  return { precio, cob, cubre, paga: precio - cubre };
}

CUSTOM.recepcion_atencion = function () {
  if (!REC) recReset();
  const pasos = ["Paciente", "Servicio y ficha", "Pago", "Ticket"];
  const stepper = `<ol class="wz-steps">${pasos.map((p, i) => `<li class="${i + 1 < REC.paso ? "done" : i + 1 === REC.paso ? "on" : ""}"><span>${i + 1 < REC.paso ? "✓" : i + 1}</span>${p}</li>`).join("")}</ol>`;
  $("#view").innerHTML = controlPanel({ title: "Nueva atención", crumbs: `<a href="#recepcion/custom:recepcion_dia">Pacientes del día</a>`, search: false }) + `
    <div class="content wz">${stepper}<div class="wz-body">${[recPaso1, recPaso2, recPaso3, recPaso4][REC.paso - 1]()}</div></div>`;
  if (REC.paso === 1) { const q = $("#recQ"); if (q) { q.focus(); q.oninput = () => recBuscar(q.value); recBuscar(q.value); } }
  if (REC.paso === 2 && !REC.esp) { const q = $("#espQ"); if (q) { q.focus(); q.oninput = () => { ESP_SEL = 0; espDraw(); }; q.onkeydown = espKeys; espDraw(); } }
  if (REC.paso === 3) recCambio();
};
function recGo(p) { REC.paso = p; CUSTOM.recepcion_atencion(); window.scrollTo(0, 0); }
function recNueva(hc) { recReset(hc ? DATA.pacientes.rows.find(r => r[0] === hc) : null); location.hash = "recepcion/custom:recepcion_atencion"; CUSTOM.recepcion_atencion(); }

/* ---------- 1. Paciente ---------- */
function recPacCard(p) {
  const alerg = p[0] === "HC-000124" ? "Penicilina · AINEs" : p[0] === "HC-000127" ? "Sulfas" : "";
  return `<div class="wz-pac">
    <span class="av big">${initials(p[1])}</span>
    <div class="wz-pac-d"><b>${p[1]}</b><span>${p[0]} · CI ${p[2]} · ${p[3]} años · ${p[4] === "F" ? "Femenino" : "Masculino"} · Cel. ${p[5]}</span>
      <div class="wz-tags">${badge(p[6].startsWith("Particular") ? "Particular" : p[6])} ${alerg ? `<span class="badge s-bad">Alergia: ${alerg}</span>` : `<span class="badge s-gray">Sin alergias registradas</span>`}</div></div>
    <button class="btn btn-outline btn-sm" onclick="REC.pac=null;CUSTOM.recepcion_atencion()">Cambiar</button></div>`;
}
function recPaso1() {
  if (REC.pac) {
    const cita = DATA.llegadas.rows.find(r => r[2] === REC.pac[1] && ["Agendada", "Confirmada"].includes(r[7]));
    return `<div class="card card-pad"><h3 class="wz-h">Paciente</h3>${recPacCard(REC.pac)}
      ${cita ? `<div class="alert alert-info" style="margin-top:14px">${svg("cal", 16)}&nbsp; Tiene cita hoy a las <b>&nbsp;${cita[0]}&nbsp;</b> con ${cita[4]} (${cita[3]}). Se le asignará la ficha de su cita.</div>` : ""}
      <div class="wz-foot"><a class="btn btn-neutral" href="#recepcion/custom:recepcion_dia" onclick="REC=null">Cancelar</a><button class="btn btn-primary" onclick="recGo(2)">Continuar</button></div></div>`;
  }
  return `<div class="card card-pad"><h3 class="wz-h">¿Quién es el paciente?</h3>
    <div class="wz-search">${svg("search", 18)}<input id="recQ" placeholder="Escriba CI, nombre o N.º de historia clínica" autocomplete="off"></div>
    <div id="recRes" class="wz-res"></div>
    <div class="wz-alt"><span>¿No está registrado?</span><a class="btn btn-outline btn-sm" href="#pacientes/form:pacientes:new">Registrar paciente nuevo</a></div></div>`;
}
function recBuscar(q) {
  q = q.trim().toLowerCase();
  const res = DATA.pacientes.rows.filter(r => r[8] === "Activo" && (!q || (r[0] + r[1] + r[2]).toLowerCase().includes(q)));
  $("#recRes").innerHTML = res.length ? res.map(r => `<button class="wz-res-i" onclick="REC.pac=DATA.pacientes.rows.find(x=>x[0]==='${r[0]}');CUSTOM.recepcion_atencion()">
      <span class="av">${initials(r[1])}</span><span class="wz-res-n"><b>${r[1]}</b><small>${r[0]} · CI ${r[2]} · ${r[3]} años</small></span>${badge(r[6].startsWith("Particular") ? "Particular" : r[6])}</button>`).join("")
    : `<div class="muted" style="padding:16px">No se encontró ningún paciente. Verifique el CI o regístrelo como nuevo.</div>`;
}

/* ---------- 2. Servicio y ficha ---------- */
function espResumen(e) {
  const lab = TURNOS.find(t => t.id === "lab");
  if (LAB_CAT.some(c => c[1] === e)) { const ex = LAB_EXAMENES.filter(x => x[2] === e); return { meds: ex.length, libres: libres(lab), desde: Math.min(...ex.map(x => x[5])), ini: lab.ini, cat: true }; }
  if (e === "Laboratorio") return { meds: LAB_EXAMENES.length, libres: libres(lab), desde: Math.min(...LAB_EXAMENES.map(x => x[5])), ini: lab.ini, cat: true };
  const ts = TURNOS.filter(t => t.esp === e);
  return { meds: ts.length, libres: ts.reduce((n, t) => n + libres(t), 0), desde: Math.min(...ts.map(t => t.precio)), ini: ts.map(t => t.ini).sort()[0] };
}
const hiIc = (k, s = 20) => typeof HICONS_UI !== "undefined" && HICONS_UI[k] ? `<svg class="hi" width="${s}" height="${s}" viewBox="0 0 48 48">${HICONS_UI[k]}</svg>` : "";
function recPaso2() {
  const e = REC.esp;
  const buscador = `<div class="card card-pad es-card">
      <h3 class="wz-h">¿Qué servicio necesita el paciente?</h3>
      <div class="ar-tabs">${AREAS.map(([k, l, ic, d]) => `<button class="${REC.area === k ? "on" : ""}" onclick="REC.area='${k}';REC.esp=null;REC.turno=null;REC.ficha=null;REC.estudio=null;CUSTOM.recepcion_atencion()">
        <span class="es-ic">${hiIc(ic, 22)}</span><span><b>${l}</b><small>${d}</small></span></button>`).join("")}</div>
      ${e ? `<div class="es-picked"><span class="es-ic">${hiIc((ESP_INFO[e] || {}).ic, 26)}</span>
          <div><b>${e}</b><span>${espResumen(e).meds} ${espResumen(e).cat ? "exámenes en catálogo" : "profesional(es)"} · ${espResumen(e).libres} fichas libres hoy · desde ${bsF(espResumen(e).desde)}</span></div>
          <button class="btn btn-outline btn-sm" onclick="REC.esp=null;REC.turno=null;REC.ficha=null;REC.estudio=null;CUSTOM.recepcion_atencion()">Cambiar</button></div>`
      : `<div class="es-box">
          <div class="wz-search es-search">${svg("search", 18)}<input id="espQ" placeholder="${{ consulta: "Especialidad, médico o motivo: «cardio», «Ríos», «dolor de cabeza»…", lab: "Laboratorio, análisis: «hemograma», «glucosa»…", imagen: "Estudio de imagen: «tórax», «eco abdominal», «tomografía»…", tele: "Teleconsulta por especialidad o médico…" }[REC.area]}" autocomplete="off"><span class="kbd">↑↓ Enter</span></div>
          <div class="es-drop" id="espDrop"></div>
        </div>
        <div class="es-frec"><span>${REC.area === "consulta" ? "Más solicitadas" : "Servicios"}</span>${ESP_FREC[REC.area].map(x => `<button onclick="recEsp('${x}')">${x}</button>`).join("")}</div>`}
    </div>`;
  if (!e) return buscador + `<div class="wz-foot"><button class="btn btn-neutral" onclick="recGo(1)">Atrás</button></div>`;
  const t = REC.turno;
  const meds = TURNOS.filter(x => x.esp === e);
  return buscador + `<div class="wz-grid">
    <div class="card card-pad"><h3 class="wz-h">${REC.area === "imagen" ? `Equipos y responsables de ${e}` : REC.area === "lab" ? "Punto de toma de muestras" : `Profesionales de ${e}`} · hoy</h3>
      ${meds.map(x => { const l = libres(x); return `
        <button class="wz-turno ${t && t.id === x.id ? "on" : ""} ${l ? "" : "full"}" ${l ? `onclick="recTurno('${x.id}')"` : "disabled"}>
          <span class="av">${initials(x.med)}</span>
          <span class="wz-turno-m"><b>${x.med}</b><small>${esTele(x) ? "Videollamada" : `${x.cons} · Piso ${x.piso}`} · desde ${x.ini} · ${x.dur} min por paciente · ${bsF(x.precio)}</small></span>
          <span class="wz-cupo ${l === 0 ? "none" : l <= 3 ? "low" : ""}">${l ? `${l} libres` : "Sin fichas"}</span></button>`; }).join("")}
      ${meds.every(x => !libres(x)) ? `<div class="alert alert-warn" style="margin-top:10px">${svg("alert", 16)}&nbsp; No quedan fichas hoy en ${e}. Ofrezca una cita para otro día en Agenda.</div>` : ""}
    </div>
    <div class="card card-pad">${t ? `${recExtra(t)}<h3 class="wz-h">${esTele(t) ? "Horarios de videollamada" : "Fichas"} de ${t.med}</h3>
      <div class="muted small" style="margin:-4px 0 12px">Seleccione el número de ficha. Cada ficha tiene una hora aproximada de atención.</div>
      <div class="wz-fichas">${Array.from({ length: t.total }, (_, i) => i + 1).map(n => { const tom = t.tomadas.includes(n); return `
        <button class="${tom ? "tom" : ""} ${REC.ficha === n ? "on" : ""}" ${tom ? "disabled title='Ocupada'" : `onclick="REC.ficha=${n};CUSTOM.recepcion_atencion()"`}><b>${String(n).padStart(2, "0")}</b><small>${horaFicha(t, n)}</small></button>`; }).join("")}</div>
      <div class="wz-legend"><span><i class="lib"></i>Libre</span><span><i class="tom"></i>Ocupada</span><span><i class="sel"></i>Seleccionada</span></div>
      <label class="wz-check"><input type="checkbox" ${REC.prioridad ? "checked" : ""} onchange="REC.prioridad=this.checked"> Atención prioritaria (adulto mayor, embarazo o discapacidad)</label>
      ${REC.ficha ? `<div class="wz-sel"><div><span>Ficha asignada</span><b>${fichaTxt(t, REC.ficha)}</b></div><div><span>Hora aproximada</span><b>${horaFicha(t, REC.ficha)}</b></div><div><span>${esTele(t) ? "Modalidad" : "Consultorio"}</span><b>${esTele(t) ? "Videollamada" : t.cons}</b></div></div>` : ""}`
      : `<div class="wz-empty">${svg("list", 28)}<p>Elija un profesional para ver sus fichas disponibles.</p></div>`}
    </div></div>
    <div class="wz-foot"><button class="btn btn-neutral" onclick="recGo(1)">Atrás</button><button class="btn btn-primary" ${REC.ficha ? "" : "disabled"} onclick="recAlPago()">Continuar al pago</button></div>`;
}
/* buscador de especialidades: por nombre, médico o motivo de consulta */
function espMatches(q) {
  const k = sinTilde(q.trim());
  if (REC.area === "lab") return LAB_CAT.map(([, c, d]) => {
    const ex = LAB_EXAMENES.filter(e => e[2] === c), estHit = k && ex.find(e => sinTilde(e[1] + " " + e[0]).includes(k)) && [ex.find(e => sinTilde(e[1] + " " + e[0]).includes(k))[1]];
    const nameHit = !k || sinTilde(c + " " + d).includes(k);
    return { e: c, nameHit: nameHit && !!k, estHit, tagHit: !!estHit, ok: nameHit || !!estHit, rank: nameHit ? 0 : 1 };
  }).filter(x => x.ok).sort((a, b) => a.rank - b.rank);
  const esps = [...new Set(TURNOS.filter(t => areaDe(t) === REC.area).map(t => t.esp))];
  return esps.map(e => {
    const meds = TURNOS.filter(t => t.esp === e);
    const medHit = k && meds.find(t => sinTilde(t.med).includes(k));
    const estHit = k && meds.flatMap(t => t.estudios || []).find(x => sinTilde(x[0]).includes(k));
    const tagHit = k && (sinTilde((ESP_INFO[e] || {}).tags || "").includes(k) || estHit);
    const nameHit = !k || sinTilde(e).includes(k);
    return { e, nameHit: nameHit && !!k, medHit, estHit, tagHit, ok: nameHit || medHit || tagHit, rank: nameHit && k && sinTilde(e).startsWith(k) ? 0 : nameHit ? 1 : medHit ? 2 : 3 };
  }).filter(x => x.ok).sort((a, b) => a.rank - b.rank || a.e.localeCompare(b.e));
}
let ESP_SEL = 0;
function espDraw() {
  const q = $("#espQ"), d = $("#espDrop"); if (!q || !d) return;
  const m = espMatches(q.value);
  ESP_SEL = Math.min(ESP_SEL, Math.max(0, m.length - 1));
  d.innerHTML = m.length ? m.map((x, i) => { const r = espResumen(x.e); return `
    <button class="es-opt ${i === ESP_SEL ? "on" : ""}" onmousedown="event.preventDefault();recEsp('${x.e}')" onmouseenter="ESP_SEL=${i};espDraw()">
      <span class="es-ic">${hiIc((ESP_INFO[x.e] || {}).ic, 22)}</span>
      <span class="es-n"><b>${x.e}</b><small>${x.nameHit ? `${r.meds} ${r.cat ? "exámenes" : "profesional(es)"} · ${r.cat ? (LAB_CAT.find(c => c[1] === x.e) || [, , ""])[2] : "desde " + r.ini}` : x.medHit ? `Atiende ${x.medHit.med}` : x.tagHit ? (x.estHit ? `Incluye: ${x.estHit[0]}` : `Relacionado con «${q.value.trim()}»`) : `${r.meds} ${r.cat ? "exámenes" : "profesional(es)"} · ${r.cat ? (LAB_CAT.find(c => c[1] === x.e) || [, , ""])[2] : "desde " + r.ini}`}</small></span>
      <span class="es-p">desde ${bsF(r.desde)}</span>
      <span class="wz-cupo ${r.libres === 0 ? "none" : r.libres <= 3 ? "low" : ""}">${r.libres ? r.libres + " fichas" : "Sin fichas"}</span></button>`; }).join("")
    : `<div class="es-none">No hay especialidades que coincidan con «${q.value}».</div>`;
}
function espKeys(ev) {
  const m = espMatches($("#espQ").value);
  if (ev.key === "ArrowDown") { ESP_SEL = Math.min(ESP_SEL + 1, m.length - 1); espDraw(); ev.preventDefault(); }
  else if (ev.key === "ArrowUp") { ESP_SEL = Math.max(ESP_SEL - 1, 0); espDraw(); ev.preventDefault(); }
  else if (ev.key === "Enter" && m[ESP_SEL]) { recEsp(m[ESP_SEL].e); ev.preventDefault(); }
}
function recEsp(e) {
  if (REC.area === "lab") { const q = $("#espQ") ? sinTilde($("#espQ").value.trim()) : ""; REC.labCat = e; REC.esp = "Laboratorio";
    const hit = q && LAB_EXAMENES.find(x => x[2] === e && sinTilde(x[1] + " " + x[0]).includes(q)); if (hit && !REC.lab.includes(hit[0])) REC.lab.push(hit[0]);
    return recTurno("lab"); }
  REC.esp = e; REC.turno = null; REC.ficha = null; ESP_SEL = 0;
  const conLibres = TURNOS.filter(t => t.esp === e && libres(t));
  if (conLibres.length === 1) return recTurno(conLibres[0].id);
  CUSTOM.recepcion_atencion();
}
function recExtra(t) {
  if (areaDe(t) === "lab") {
    const sel = recLabSel(), cat = REC.labCat;
    return `<div class="im-box">
      <label class="req" style="margin-top:0">Exámenes solicitados</label>
      <div class="lb-cats">${LAB_CAT.map(([cod, c]) => { const n = sel.filter(e => e[2] === c).length; return `<button class="${c === cat ? "on" : ""}" onclick="REC.labCat='${c}';CUSTOM.recepcion_atencion()">${c}${n ? ` <em>${n}</em>` : ""}</button>`; }).join("")}</div>
      <div class="lb-list">${LAB_EXAMENES.filter(e => e[2] === cat).map(e => `<label class="lb-ex ${REC.lab.includes(e[0]) ? "on" : ""}"><input type="checkbox" ${REC.lab.includes(e[0]) ? "checked" : ""} onchange="recLab('${e[0]}')">
        <span><b>${e[1]}</b><small>${e[0]} · ${e[3]} · entrega ${e[6]}</small></span><em>${bsF(e[5])}</em></label>`).join("")}</div>
      ${sel.length ? `<div class="lb-sum"><div><b>${sel.length} examen(es)</b><span>${sel.map(e => e[1]).join(" · ")}</span></div><b>${bsF(sel.reduce((n, e) => n + e[5], 0))}</b></div>` : `<div class="muted small" style="margin-top:8px">Marque uno o más exámenes. Puede combinar varias categorías.</div>`}
      <div class="grid g2" style="margin-top:4px"><div><label>N.º de orden médica</label><input id="recOrden" value="${REC.orden}" placeholder="Opcional si es particular" oninput="REC.orden=this.value"></div>
      <div><label>Ayuno</label><input value="${sel.some(e => e[2] === "Química sanguínea") ? "8 a 12 h (química sanguínea)" : "No requiere"}" readonly></div></div>
    </div>`;
  }
  if (areaDe(t) === "imagen") {
    if (!REC.estudio || !t.estudios.some(x => x[0] === REC.estudio[0])) REC.estudio = t.estudios[0];
    return `<div class="im-box">
      <div class="grid g2"><div><label class="req" style="margin-top:0">Estudio solicitado</label><select onchange="REC.estudio=REC.turno.estudios[this.value];CUSTOM.recepcion_atencion()">${t.estudios.map((x, i) => `<option value="${i}" ${REC.estudio[0] === x[0] ? "selected" : ""}>${x[0]} · ${bsF(x[1])}</option>`).join("")}</select></div>
      <div><label class="req" style="margin-top:0">N.º de orden médica</label><input id="recOrden" value="${REC.orden}" placeholder="ORD-000000" oninput="REC.orden=this.value;this.classList.remove('bad')"></div></div>
      <div class="im-prep">${svg("alert", 15)}<span><b>Preparación:</b> ${t.prep}</span></div>
    </div>`;
  }
  if (esTele(t)) return `<div class="im-box tele"><div class="im-prep">${hiIc("symbols/telemedicine", 18)}<span>El enlace de la videollamada se envía por SMS y WhatsApp al <b>${REC.pac[5]}</b>. El paciente ingresa desde el portal <b>Mi salud</b> 10 min antes.</span></div></div>`;
  return "";
}
function recLab(c) { REC.lab = REC.lab.includes(c) ? REC.lab.filter(x => x !== c) : [...REC.lab, c]; CUSTOM.recepcion_atencion(); }
function recAlPago() {
  if (areaDe(REC.turno) === "lab" && !REC.lab.length) return toast("Marque al menos un examen de laboratorio");
  if (areaDe(REC.turno) === "imagen" && !REC.orden.trim()) { const i = $("#recOrden"); i.classList.add("bad"); i.focus(); return toast("Ingrese el número de orden médica del estudio"); }
  recGo(3);
}
function recTurno(id) {
  const t = TURNOS.find(x => x.id === id); REC.turno = t; REC.esp = t.esp; if (id === "lab" && !REC.labCat) REC.labCat = LAB_CAT[0][1];
  REC.ficha = Array.from({ length: t.total }, (_, i) => i + 1).find(n => !t.tomadas.includes(n)) || null;
  CUSTOM.recepcion_atencion();
}

/* ---------- 3. Pago ---------- */
function recPaso3() {
  const t = REC.turno, m = recMontos(), p = REC.pac;
  if (!REC.nit) { REC.nit = p[2].split(" ")[0]; REC.razon = p[1].split(" ").slice(-2).join(" ").toUpperCase(); }
  return `<div class="wz-grid">
    <div class="card card-pad"><h3 class="wz-h">Detalle del cobro</h3>
      <table class="wz-tbl"><tbody>
        <tr><td>${recServ()}<div class="muted small">${t.med} · ${esTele(t) ? "Videollamada" : "Ficha"} ${fichaTxt(t, REC.ficha)}${REC.estudio ? ` · Orden ${REC.orden}` : ""}</div></td><td class="r">${bsF(m.precio)}</td></tr>
        ${m.cob ? `<tr><td>Cobertura ${p[6].split("· ")[1] || p[6]} (${m.cob}%)<div class="muted small">Se factura a la aseguradora</div></td><td class="r ok">− ${bsF(m.cubre)}</td></tr>` : ""}
        <tr class="tot"><td>Total a pagar por el paciente</td><td class="r">${bsF(m.paga)}</td></tr>
      </tbody></table>
      ${m.cob === 100 ? `<div class="alert alert-info" style="margin-top:12px">${svg("alert", 16)}&nbsp; Asegurado: verifique la orden de atención y el carnet de la CNS. No hay cobro al paciente.</div>` : ""}
      <h3 class="wz-h" style="margin-top:20px">Datos de facturación</h3>
      <div class="grid g2"><div><label class="req">NIT / CI</label><input value="${REC.nit}" oninput="REC.nit=this.value"></div><div><label class="req">Razón social</label><input value="${REC.razon}" oninput="REC.razon=this.value"></div></div>
      <div class="muted small" style="margin-top:6px">Factura electrónica en línea · Impuestos Nacionales</div>
    </div>
    <div class="card card-pad"><h3 class="wz-h">Forma de pago</h3>
      ${m.paga === 0 ? `<div class="wz-zero">${svg("alert", 20)}<div><b>Sin cobro</b><span>Se emitirá el ticket con la cobertura del seguro.</span></div></div>` : `
      <div class="wz-pay">${["Efectivo", "QR", "Tarjeta"].map(x => `<button class="${REC.metodo === x ? "on" : ""}" onclick="REC.metodo='${x}';CUSTOM.recepcion_atencion()">${x === "QR" ? "QR Simple" : x}</button>`).join("")}</div>
      ${REC.metodo === "Efectivo" ? `<div class="grid g2"><div><label>Monto recibido (Bs)</label><input id="recRecibido" inputmode="decimal" value="${REC.recibido}" placeholder="${m.paga.toFixed(2)}" oninput="REC.recibido=this.value;recCambio()"></div>
          <div><label>Cambio</label><div class="wz-cambio" id="recCambio">Bs 0.00</div></div></div>
          <div class="wz-billetes">${[m.paga, 100, 200].filter((v, i, a) => a.indexOf(v) === i && v >= m.paga).map(v => `<button onclick="REC.recibido='${v}';$('#recRecibido').value='${v}';recCambio()">${bsF(v)}</button>`).join("")}</div>`
        : REC.metodo === "QR" ? `<div class="wz-qr"><div class="pp-qrbox"></div><div><b>${bsF(m.paga)}</b><p>Pida al paciente escanear el QR con la app de su banco. El pago se confirma solo.</p><span class="badge s-warn">Esperando pago…</span></div></div>`
        : `<div class="wz-qr"><div class="wz-pos">POS</div><div><b>${bsF(m.paga)}</b><p>Pase la tarjeta por el POS e ingrese el N.º de autorización del voucher.</p><input placeholder="N.º de autorización" style="max-width:220px"></div></div>`}`}
      <div class="wz-total"><span>Total</span><b>${bsF(m.paga)}</b></div>
    </div></div>
    <div class="wz-foot"><button class="btn btn-neutral" onclick="recGo(2)">Atrás</button><button class="btn btn-primary" onclick="recCobrar()">${m.paga ? "Cobrar y emitir ticket" : "Emitir ticket"}</button></div>`;
}
function recCambio() {
  const el = $("#recCambio"); if (!el) return;
  const m = recMontos(), r = parseFloat(String(REC.recibido).replace(",", ".")) || 0;
  const c = r - m.paga;
  el.textContent = r ? (c >= 0 ? bsF(c) : "Faltan " + bsF(-c)) : "Bs 0.00";
  el.classList.toggle("bad", r > 0 && c < 0);
}
function recCobrar() {
  const m = recMontos();
  if (m.paga && REC.metodo === "Efectivo") {
    const r = parseFloat(String(REC.recibido).replace(",", ".")) || 0;
    if (r < m.paga) { toast("El monto recibido no cubre el total"); $("#recRecibido")?.focus(); return; }
  }
  if (!REC.nit.trim() || !REC.razon.trim()) return toast("Complete NIT/CI y razón social");
  REC.n = { cmp: "CMP-020" + (130 + REC.ficha), fac: "F-000" + (470 + REC.ficha), hora: "09:" + String(14 + (REC.ficha % 40)).padStart(2, "0"), cuf: "4A1F9C" + (8800 + REC.ficha) + "E27B" };
  REC.turno.tomadas.push(REC.ficha);
  const cita = DATA.llegadas.rows.find(r => r[2] === REC.pac[1] && ["Agendada", "Confirmada"].includes(r[7]));
  REC.origen = cita ? cita[8] : "Presencial";
  const esConsultaPres = areaDe(REC.turno) === "consulta";
  const estadoFinal = esConsultaPres ? "En cola de triaje" : "En espera";
  if (cita) { cita[1] = REC.n.hora; cita[7] = estadoFinal; cita[6] = recMontos().paga ? "Pagada" : "Exonerada"; if (esConsultaPres) recAgregarATriaje(cita, REC.prioridad); }
  else {
    const nueva = [horaFicha(REC.turno, REC.ficha), REC.n.hora, REC.pac[1], recServ().replace("Consulta ", "Consulta · ").replace("medicina", "Medicina"), REC.turno.med, REC.turno.cons, recMontos().paga ? "Pagada" : "Exonerada", estadoFinal, "Presencial"];
    DATA.llegadas.rows.push(nueva);
    if (esConsultaPres) recAgregarATriaje(nueva, REC.prioridad);
  }
  recGo(4);
}

/* ---------- 4. Ticket ---------- */
function recTicket() {
  const t = REC.turno, p = REC.pac, m = recMontos(), s = Session.get() || {};
  return `<div class="ticket" id="ticket">
    <div class="tk-c"><b class="tk-brand">QQ MEDICAL</b><div>${s.sede || "Sede Central"} · Av. 6 de Agosto N.º 2450</div><div>La Paz · Tel. 2-2441122</div></div>
    <div class="tk-hr"></div>
    <div class="tk-c tk-lbl">FICHA DE ATENCIÓN</div>
    <div class="tk-num">${fichaTxt(t, REC.ficha)}</div>
    ${REC.prioridad ? `<div class="tk-c tk-prio">ATENCIÓN PRIORITARIA</div>` : ""}
    <div class="tk-c"><b>${t.esp.toUpperCase()}</b></div>
    <div class="tk-c">${t.med}</div>
    ${esTele(t) ? `<div class="tk-big"><div><small>MODALIDAD</small><b>VIDEO</b><small>Enlace por SMS</small></div><div><small>HORA</small><b>${horaFicha(t, REC.ficha)}</b><small>Conéctese 10 min antes</small></div></div>`
      : `<div class="tk-big"><div><small>${areaDe(t) === "imagen" ? "SALA" : "CONSULTORIO"}</small><b>${t.cons}</b><small>Piso ${t.piso}</small></div><div><small>HORA APROX.</small><b>${horaFicha(t, REC.ficha)}</b><small>Llegue 15 min antes</small></div></div>`}
    ${areaDe(t) === "lab" ? recLabSel().map(e => `<div class="tk-row"><span>${e[0]} ${e[1]}</span><span>${e[2]}</span></div>`).join("") : ""}
    ${REC.estudio ? `<div class="tk-c"><b>${REC.estudio[0]}</b></div><div class="tk-c tk-sm">Orden ${REC.orden} · ${t.prep}</div>` : ""}
    <div class="tk-hr"></div>
    <div class="tk-row"><span>Paciente</span><b>${p[1]}</b></div>
    <div class="tk-row"><span>HC / CI</span><span>${p[0]} · ${p[2]}</span></div>
    <div class="tk-row"><span>Tipo</span><span>${p[6]}</span></div>
    <div class="tk-row"><span>Origen</span><span>${(ORIGEN[REC.origen] || {}).txt || REC.origen}</span></div>
    <div class="tk-hr"></div>
    <div class="tk-row"><span>${recServ()}</span><span>${bsF(m.precio)}</span></div>
    ${m.cob ? `<div class="tk-row"><span>Cobertura ${m.cob}%</span><span>-${bsF(m.cubre)}</span></div>` : ""}
    <div class="tk-row tk-tot"><span>TOTAL PAGADO</span><b>${bsF(m.paga)}</b></div>
    <div class="tk-row"><span>Forma de pago</span><span>${m.paga ? REC.metodo : "Cobertura seguro"}</span></div>
    <div class="tk-row"><span>Comprobante</span><span>${REC.n.cmp}</span></div>
    <div class="tk-row"><span>Factura</span><span>${REC.n.fac}</span></div>
    <div class="tk-hr"></div>
    <div class="tk-qrrow"><div class="pp-qrbox tk-qr"></div><div><b>Siga su turno</b><span>Escanee para ver en su celular cuándo lo llaman.</span></div></div>
    <div class="tk-hr"></div>
    <div class="tk-c tk-sm">${esTele(t) ? "Ingrese a Mi salud › Citas › Entrar a la videollamada. Necesita cámara, micrófono y buena conexión." : areaDe(t) === "imagen" ? "Presente este ticket, su CI y la orden médica en la sala de Imagenología. El informe estará en Mi salud." : areaDe(t) === "lab" ? "Presente este ticket y su CI en Toma de muestras. Los resultados se publican en Mi salud." : "Presente este ticket y su CI en Enfermería (triaje) antes de pasar al consultorio. La ficha se pierde 20 min después de su hora."}</div>
    <div class="tk-c tk-sm">29/12/2026 ${REC.n.hora} · Atendió: ${s.name || "Recepción"}</div>
  </div>`;
}
function recPaso4() {
  const t = REC.turno;
  return `<div class="wz-done">
    <div class="card card-pad wz-ok">
      <div class="wz-okic">✓</div><h3>Atención registrada</h3>
      <p>${REC.pac[1]} ${esTele(t) ? `tiene su <b>teleconsulta</b> ${fichaTxt(t, REC.ficha)} a las ${horaFicha(t, REC.ficha)} con ${t.med}.` : `quedó <b>En espera</b> con la ficha <b>${fichaTxt(t, REC.ficha)}</b> para ${t.med}.`}</p><p style="margin-top:8px">Origen: ${origen(REC.origen)}</p>
      <ul class="wz-list"><li>Pago registrado: comprobante ${REC.n.cmp}</li><li>Factura ${REC.n.fac} enviada a Impuestos Nacionales</li><li>${esTele(t) ? "Enlace de videollamada enviado al paciente y al profesional" : areaDe(t) === "imagen" ? "Imagenología ya ve el estudio en su lista de trabajo" : areaDe(t) === "lab" ? "Laboratorio ya ve la solicitud en toma de muestras" : "Enfermería ya ve al paciente en su cola de triaje"}</li><li>Aviso por SMS al ${REC.pac[5]}</li></ul>
      <div class="wz-actions">
        <button class="btn btn-primary" onclick="window.print()">${svg("print", 15)} Imprimir ticket</button>
        <button class="btn btn-outline" onclick="toast('Factura ${REC.n.fac} impresa')">Imprimir factura</button>
        <button class="btn btn-outline" onclick="recNueva()">Nueva atención</button>
        <a class="btn btn-neutral" href="#recepcion/custom:recepcion_dia" onclick="REC=null">Volver al tablero</a>
      </div>
    </div>
    <div class="tk-wrap"><div class="tk-paper">${recTicket()}</div><div class="muted small" style="text-align:center;margin-top:8px">Vista previa · impresora térmica 80 mm</div></div>
  </div>`;
}

/* ---------- Pantalla de turnos (TV de sala de espera) ---------- */
CUSTOM.recepcion_turnos = function () {
  const llam = [["MG-07", "C-101", "Dra. Valeria Ríos"], ["CA-08", "C-204", "Dr. Marcelo Antezana"], ["GI-03", "C-108", "Dra. Silvia Paredes"], ["LB-24", "LAB-1", "Toma de muestras"]];
  $("#view").innerHTML = controlPanel({ title: "Pantalla de turnos", search: false, extra: `<button class="btn btn-outline btn-sm" onclick="toast('Abra esta pantalla en el televisor de la sala de espera')">Abrir en televisor</button>` }) + `
    <div class="content"><div class="tv">
      <div class="tv-now"><span>Llamando ahora</span><b>${llam[0][0]}</b><div>Pase al consultorio <b>${llam[0][1]}</b></div><small>${llam[0][2]}</small></div>
      <div class="tv-list"><div class="tv-h"><span>Ficha</span><span>Consultorio</span><span>Profesional</span></div>
        ${llam.slice(1).map(([f, c, m]) => `<div class="tv-r"><b>${f}</b><b>${c}</b><span>${m}</span></div>`).join("")}
        <div class="tv-next">Siguientes: MG-10 · MG-12 · CA-11 · PE-17 · LB-25</div></div>
    </div>
    <p class="muted small" style="margin-top:10px">El número de ficha del ticket es el que se muestra aquí cuando el médico llama al paciente.</p></div>`;
};

/* ---- Admitir una cita ya reservada: no se vuelve a pedir paciente, especialidad ni horario ---- */
function recAdmitir(i, ci) {
  const d = DATA.llegadas, r = d.rows[i]; if (!r) return;
  const pend = r[6] === "Pendiente";
  const aTriaje = !pend && recRequiereTriaje(r);
  const fila = (k, v) => `<div class="adm-row"><span>${k}</span><b>${v}</b></div>`;
  modal("Admitir paciente", `
    <div class="adm-head"><span class="adm-av">${initials(r[2])}</span><div><b>${r[2]}</b><div class="muted small">CI ${ci}</div></div>${badge(r[7])}</div>
    <div class="adm-box">
      <div class="adm-t">Datos de la reserva</div>
      ${fila("Hora de la cita", r[0])}${fila("Atención", r[3])}${fila("Profesional", `${r[4]} · ${r[5]}`)}${fila("Origen", r[8])}${fila("Pago", r[6] !== "—" ? badge(r[6]) : "—")}
    </div>
    <div class="adm-t" style="margin-top:14px">Verificación en ventanilla</div>
    <label class="adm-chk"><input type="checkbox" class="adm-v"> Identidad verificada con el CI</label>
    <label class="adm-chk"><input type="checkbox" class="adm-v"> Teléfono y datos de contacto confirmados</label>
    ${pend ? `<div class="alert alert-warn" style="margin-top:12px">${svg("alert", 16)} La reserva tiene el pago pendiente. Al admitir, el paciente pasa a caja antes de la atención.</div>`
           : aTriaje ? `<div class="alert alert-info" style="margin-top:12px">${svg("alert", 16)} El pago ya está registrado. Al admitir, el paciente pasa automáticamente a la cola de triaje.</div>`
                     : `<div class="alert alert-info" style="margin-top:12px">${svg("alert", 16)} El pago ya está registrado. Al admitir, el paciente queda en espera para su atención.</div>`}`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button>
     <button class="btn btn-primary" onclick="recAdmitirOk(${i})">${pend ? "Admitir y enviar a caja" : aTriaje ? "Admitir y pasar a triaje" : "Confirmar ingreso"}</button>`);
}
function recAdmitirOk(i) {
  if ([...document.querySelectorAll(".adm-v")].some(x => !x.checked)) { toast("Complete la verificación en ventanilla"); return; }
  const r = DATA.llegadas.rows[i];
  const pend = r[6] === "Pendiente";
  const aTriaje = !pend && recRequiereTriaje(r);
  r[1] = "09:14";
  r[7] = aTriaje ? "En cola de triaje" : "En espera";
  if (aTriaje) recAgregarATriaje(r);
  closeModal(); CUSTOM.recepcion_dia();
  toast(pend ? `${r[2]} admitido · enviado a caja` : aTriaje ? `${r[2]} admitido · en cola de triaje` : `${r[2]} admitido · en espera`);
}
