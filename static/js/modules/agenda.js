/* =========================================================
   M4 Agenda y Citas · agenda por profesional (vista de recursos)
   Modelo de referencia: agenda hospitalaria por recurso — columnas por profesional,
   franjas según duración de la prestación, bloqueos, lista de espera y estados de la cita.
   Django: agenda/views.py (AgendaDiaView, AgendaSemanaView), modelos Horario, Bloqueo, Cita
   ========================================================= */
const AG_PROFS = [
  { id: "rios", med: "Dra. Valeria Ríos", esp: "Medicina general", cons: "C-101", dur: 20, color: "#15803d", hor: [["08:00", "12:00"], ["14:30", "18:00"]] },
  { id: "quispe", med: "Dr. Iván Quispe", esp: "Medicina general", cons: "C-103", dur: 20, color: "#0d9488", hor: [["07:00", "13:00"]] },
  { id: "antezana", med: "Dr. Marcelo Antezana", esp: "Cardiología", cons: "C-204", dur: 30, color: "#b91c1c", hor: [["08:30", "12:30"], ["15:00", "18:00"]] },
  { id: "paredes", med: "Dra. Silvia Paredes", esp: "Ginecología", cons: "C-108", dur: 30, color: "#be185d", hor: [["09:00", "13:00"]] },
  { id: "villca", med: "Dr. Andrés Villca", esp: "Pediatría", cons: "C-110", dur: 20, color: "#1d4ed8", hor: [["09:00", "13:00"], ["15:00", "17:00"]] },
  { id: "mendoza", med: "Dr. Raúl Mendoza", esp: "Traumatología", cons: "C-212", dur: 20, color: "#7c3aed", hor: [["08:00", "12:00"]] },
];
const AG_BLOQ = { // fecha|prof -> bloqueos [ini, fin, motivo]
  "2026-12-29|antezana": [["10:30", "11:30", "Junta médica"]],
  "2026-12-29|rios": [["10:00", "10:20", "Interconsulta"]],
  "2026-12-30|paredes": [["09:00", "13:00", "Congreso de ginecología"]],
};
const AG_POOL = ["Luis Quispe Mamani", "Elena Rojas Pinto", "Mario Flores Choque", "Ximena Vargas León", "Pedro Huanca Cruz", "Gabriela Suárez Ríos", "Fernando Ticona Apaza", "Daniela Copa Limachi",
  "Hugo Pérez Calle", "Natalia Cruz Gómez", "Álvaro Siles Mena", "Carmen Aliaga Torrez", "René Condori Poma", "Lourdes Villarroel", "Iván Gutiérrez Paz", "Silvia Callisaya"];
const AG_HOY = "2026-12-29", AG_AHORA = 9 * 60 + 14;
const AG_ST = ["Agendada", "Confirmada", "En espera", "En atención", "Atendida", "No asistió", "Cancelada"];
let AG = { fecha: AG_HOY, vista: "dia", profs: AG_PROFS.slice(0, 5).map(p => p.id), sel: null, espera: null };

const agMin = h => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const agHora = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const agDate = s => new Date(s + "T12:00:00");
const agIso = d => d.toISOString().slice(0, 10);
const agAdd = (s, n) => { const d = agDate(s); d.setDate(d.getDate() + n); return agIso(d); };
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const agLargo = s => { const d = agDate(s); return `${DIAS[d.getDay()][0].toUpperCase() + DIAS[d.getDay()].slice(1)} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
const agCorto = s => { const d = agDate(s); return `${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()}`; };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const agProf = id => AG_PROFS.find(p => p.id === id);

/* ---------- citas: curadas para hoy + generadas para el resto ---------- */
const AG_CITAS = {};
function agSeed() {
  const hoy = [
    ["rios", "08:00", "María Fernanda López Rojas", "Atendida", "En línea", "Pagada"], ["rios", "08:20", "Luis Quispe Mamani", "Atendida", "Presencial", "Pagada"],
    ["rios", "08:40", "Elena Rojas Pinto", "Atendida", "En línea", "Pagada"], ["rios", "09:00", "Mario Flores Choque", "En atención", "Presencial", "Pagada"],
    ["rios", "09:20", "Ximena Vargas León", "En espera", "En línea", "Pagada"], ["rios", "09:40", "Carlos Alberto Ruiz Vargas", "Confirmada", "En línea", "Pendiente"],
    ["rios", "10:40", "Pedro Huanca Cruz", "Agendada", "Presencial", "Pendiente"], ["rios", "11:20", "Gabriela Suárez Ríos", "Confirmada", "En línea", "Pagada"],
    ["rios", "15:00", "Roberto Choque Condori", "Agendada", "Presencial", "Pendiente", "Virtual"], ["rios", "07:30", "Patricia Méndez Arce", "No asistió", "Presencial", "—"],
    ["quispe", "07:00", "Fernando Ticona Apaza", "Atendida", "Presencial", "Pagada"], ["quispe", "08:00", "Rosa Mamani Quispe", "Atendida", "Presencial", "Pagada"],
    ["quispe", "08:40", "Daniela Copa Limachi", "Atendida", "En línea", "Pagada"], ["quispe", "09:00", "Jorge Quispe Lima", "En espera", "Presencial", "Pagada"],
    ["quispe", "09:40", "Hugo Pérez Calle", "Agendada", "Presencial", "Pendiente"], ["quispe", "10:20", "Natalia Cruz Gómez", "Confirmada", "En línea", "Pagada"],
    ["antezana", "08:30", "Juan Carlos Pérez Mamani", "En atención", "Presencial", "Pagada"], ["antezana", "09:00", "Álvaro Siles Mena", "En espera", "Presencial", "Pendiente"],
    ["antezana", "09:30", "Carmen Aliaga Torrez", "Confirmada", "En línea", "Pagada"], ["antezana", "10:00", "René Condori Poma", "Agendada", "Presencial", "Pendiente"],
    ["antezana", "11:30", "Sofía Rojas Vaca", "Confirmada", "En línea", "Pagada", "Virtual"], ["antezana", "15:00", "Lourdes Villarroel", "Agendada", "En línea", "Pendiente"],
    ["paredes", "09:00", "Ana Lucía Torres Quispe", "En espera", "En línea", "Pagada"], ["paredes", "10:00", "Silvia Callisaya", "Agendada", "Presencial", "Pendiente"],
    ["paredes", "11:00", "Ximena Vargas León", "Confirmada", "En línea", "Pagada"],
    ["villca", "09:00", "Miguel Ángel Torrez Gil", "Cancelada", "En línea", "—"], ["villca", "09:30", "Lucía Gómez Flores", "Confirmada", "En línea", "Pendiente"],
    ["villca", "10:00", "Iván Gutiérrez Paz", "Agendada", "Presencial", "Pendiente"], ["villca", "11:00", "Natalia Cruz Gómez", "Agendada", "En línea", "Pendiente"],
    ["mendoza", "08:00", "Pedro Huanca Cruz", "Atendida", "Presencial", "Pagada"], ["mendoza", "08:40", "Hugo Pérez Calle", "En espera", "Presencial", "Pagada"],
    ["mendoza", "10:00", "Daniela Copa Limachi", "Agendada", "En línea", "Pendiente"],
  ];
  AG_CITAS[AG_HOY] = hoy.map(([prof, h, pac, est, origen, pago, mod], i) => ({ id: "CITA-" + (8900 + i), prof, h, dur: agProf(prof).dur, pac, est, origen, pago, mod: mod || "Presencial", fecha: AG_HOY,
    log: [["26/12/2026 10:14", origen === "En línea" ? "Portal del paciente" : "Rocío Salazar", "Cita agendada"]] }));
}
function agCitas(f) {
  if (AG_CITAS[f]) return AG_CITAS[f];
  const d = agDate(f).getDay(), out = [];
  if (d !== 0) AG_PROFS.forEach(p => {
    agSlots(p, f).forEach(m => {
      const k = hash(f + p.id + m);
      if (k % 100 > (d === 6 ? 35 : 62)) return;
      const fut = f > AG_HOY;
      out.push({ id: "CITA-" + (9100 + (k % 900)), prof: p.id, h: agHora(m), dur: p.dur, pac: AG_POOL[k % AG_POOL.length], fecha: f,
        est: fut ? (k % 3 ? "Agendada" : "Confirmada") : (k % 9 === 0 ? "No asistió" : "Atendida"), origen: k % 2 ? "En línea" : "Presencial",
        pago: fut ? "Pendiente" : "Pagada", mod: k % 11 === 0 ? "Virtual" : "Presencial", log: [["20/12/2026 09:02", k % 2 ? "Portal del paciente" : "Rocío Salazar", "Cita agendada"]] });
    });
  });
  return (AG_CITAS[f] = out);
}
function agHorario(p, f) {
  const d = agDate(f).getDay();
  if (d === 0) return [];
  if (d === 6) return [["08:00", "12:00"]];
  return p.hor;
}
function agSlots(p, f) {
  const s = [];
  agHorario(p, f).forEach(([a, b]) => { for (let m = agMin(a); m + p.dur <= agMin(b); m += p.dur) s.push(m); });
  return s;
}
function agLibres(p, f) {
  const citas = agCitas(f).filter(c => c.prof === p.id && c.est !== "Cancelada"), bl = AG_BLOQ[f + "|" + p.id] || [];
  return agSlots(p, f).filter(m => !citas.some(c => agMin(c.h) === m) && !bl.some(([a, b]) => m >= agMin(a) && m < agMin(b)) && (f > AG_HOY || (f === AG_HOY && m > AG_AHORA)));
}

/* ---------- vista principal ---------- */
const AG_INI = 7 * 60, AG_FIN = 19 * 60, AG_PX = 2; // 2 px por minuto
CUSTOM.agenda_cal = function () {
  if (!AG_CITAS[AG_HOY]) agSeed();
  const profs = AG.profs.map(agProf).filter(Boolean);
  const cols = AG.vista === "semana" ? Array.from({ length: 6 }, (_, i) => ({ f: agAdd(agLunes(AG.fecha), i), p: profs[0] })) : profs.map(p => ({ f: AG.fecha, p }));
  const citasDia = cols.flatMap(c => agCitas(c.f).filter(x => x.prof === c.p.id));
  const lun = agLunes(AG.fecha), sab = agAdd(lun, 5);
  const tit = AG.vista === "semana" ? `Semana del ${agDate(lun).getDate()} de ${MESES[agDate(lun).getMonth()]} al ${agDate(sab).getDate()} de ${MESES[agDate(sab).getMonth()]}` : agLargo(AG.fecha).replace(/ de (\d{4})$/, "<small> $1</small>");
  $("#view").innerHTML = controlPanel({ title: "Agenda", newHref: "javascript:agReservar()", search: false,
      views: [["cal", "agenda/custom:agenda_cal", true], ["list", "agenda/list:citas", false], ["kanban", "agenda/kanban:citas", false]] }) + `
    <div class="ag">
      <aside class="ag-side">${agMiniCal()}
        <div class="ag-box"><div class="ag-box-h">Profesionales <button onclick="AG.profs=AG.profs.length===AG_PROFS.length?[]:AG_PROFS.map(p=>p.id);CUSTOM.agenda_cal()">${AG.profs.length === AG_PROFS.length ? "Quitar todos" : "Todos"}</button></div>
          <input class="ag-filter" placeholder="Filtrar por nombre o especialidad" oninput="agFiltrarProf(this.value)">
          <div id="agProfList">${AG_PROFS.map(p => `<label class="ag-prof" data-k="${sinTilde(p.med + " " + p.esp)}"><input type="checkbox" ${AG.profs.includes(p.id) ? "checked" : ""} onchange="agToggleProf('${p.id}')">
            <i style="background:${p.color}"></i><span><b>${p.med}</b><small>${p.esp} · ${p.cons}</small></span><em>${agLibres(p, AG.fecha).length}</em></label>`).join("")}</div>
          <div class="ag-note">El número indica franjas libres del día.</div></div>
        <div class="ag-box"><div class="ag-box-h">Lista de espera <span class="ag-pill">3</span></div>
          ${[["Rosa Ticona Poma", "Cardiología", "Desde 26/12 · prefiere mañana"], ["Jaime Lima Quiroga", "Medicina general", "Desde 28/12 · cualquier hora"], ["Valeria Soliz", "Pediatría", "Desde 29/12 · urgente"]].map(([n, e, s], i) => `
            <div class="ag-wait"><span class="av">${initials(n)}</span><div><b>${n}</b><small>${e} · ${s}</small></div><button class="btn btn-outline btn-sm" onclick="agReservar({pac:'${n}',esp:'${e}'})">Asignar</button></div>`).join("")}
        </div>
        <div class="ag-box ag-legend">${AG_ST.map(s => `<span><i class="ag-st-${STATE_CLASS[s] || "s-gray"}"></i>${s}</span>`).join("")}<span><i class="ag-blk"></i>Bloqueado</span><span><i class="ag-free"></i>Libre</span></div>
      </aside>
      <section class="ag-main">
        <div class="ag-bar">
          <div class="ag-nav"><button class="btn btn-outline btn-sm" onclick="agMover(-1)" title="Anterior">‹</button><button class="btn btn-outline btn-sm" onclick="AG.fecha=AG_HOY;CUSTOM.agenda_cal()">Hoy</button><button class="btn btn-outline btn-sm" onclick="agMover(1)" title="Siguiente">›</button></div>
          <h2 class="ag-title">${tit}</h2>
          ${AG.vista === "semana" ? `<select class="ag-wsel" onchange="AG.profs=[this.value,...AG.profs.filter(x=>x!==this.value)];CUSTOM.agenda_cal()">${AG_PROFS.map(p => `<option value="${p.id}" ${profs[0] && profs[0].id === p.id ? "selected" : ""}>${p.med} · ${p.esp}</option>`).join("")}</select>` : ""}
          <div class="ag-seg">${[["dia", "Día"], ["semana", "Semana"]].map(([k, l]) => `<button class="${AG.vista === k ? "on" : ""}" onclick="AG.vista='${k}';CUSTOM.agenda_cal()">${l}</button>`).join("")}</div>
          <div class="ag-find">${svg("search", 15)}<input placeholder="Buscar cita por paciente" oninput="agBuscar(this.value)"></div>
          <button class="btn btn-outline btn-sm" onclick="toast('Imprimiendo agenda del día por profesional')">${svg("print", 14)} Imprimir</button>
        </div>
        <div class="ag-kpis">
          <span><b>${citasDia.filter(c => c.est !== "Cancelada").length}</b> citas</span>
          <span><b>${citasDia.filter(c => c.est === "Confirmada").length}</b> confirmadas</span>
          <span><b>${citasDia.filter(c => c.est === "Agendada").length}</b> sin confirmar</span>
          <span><b>${citasDia.filter(c => c.origen === "En línea").length}</b> reservadas en línea</span>
          <span><b>${citasDia.filter(c => c.est === "No asistió").length}</b> no asistieron</span>
        </div>
        ${cols.length ? agGrid(cols) : `<div class="card empty"><p>Seleccione al menos un profesional en la columna izquierda.</p></div>`}
      </section>
      ${AG.sel ? agPanel() : ""}
    </div>`;
  const sc = $(".ag-scroll"); if (sc && AG.fecha === AG_HOY && !AG._scrolled) { sc.scrollTop = (AG_AHORA - AG_INI - 60) * AG_PX; AG._scrolled = true; }
};
function agLunes(f) { const d = agDate(f).getDay(); return agAdd(f, d === 0 ? -6 : 1 - d); }
function agMover(n) { AG.fecha = agAdd(AG.fecha, AG.vista === "semana" ? 7 * n : n); if (AG.vista === "dia" && agDate(AG.fecha).getDay() === 0) AG.fecha = agAdd(AG.fecha, n); AG.sel = null; CUSTOM.agenda_cal(); }
function agToggleProf(id) { AG.profs = AG.profs.includes(id) ? AG.profs.filter(x => x !== id) : AG_PROFS.filter(p => p.id === id || AG.profs.includes(p.id)).map(p => p.id); CUSTOM.agenda_cal(); }
function agFiltrarProf(q) { const k = sinTilde(q); document.querySelectorAll(".ag-prof").forEach(l => l.style.display = l.dataset.k.includes(k) ? "" : "none"); }
function agBuscar(q) { const k = sinTilde(q.trim()); document.querySelectorAll(".ag-ev").forEach(e => e.classList.toggle("dim", !!k && !sinTilde(e.dataset.p).includes(k))); }

function agMiniCal() {
  const d = agDate(AG.fecha), y = d.getFullYear(), m = d.getMonth();
  const first = new Date(y, m, 1, 12), start = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const cells = []; for (let i = 0; i < start; i++) cells.push("");
  for (let i = 1; i <= days; i++) cells.push(i);
  const iso = i => `${y}-${String(m + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
  return `<div class="ag-box ag-cal"><div class="ag-cal-h"><button onclick="AG.fecha=agIso(new Date(${y},${m - 1},1,12));CUSTOM.agenda_cal()">‹</button><b>${MESES[m][0].toUpperCase() + MESES[m].slice(1)} ${y}</b><button onclick="AG.fecha=agIso(new Date(${y},${m + 1},1,12));CUSTOM.agenda_cal()">›</button></div>
    <div class="ag-cal-g">${["L", "M", "M", "J", "V", "S", "D"].map(x => `<span class="w">${x}</span>`).join("")}${cells.map(i => i === "" ? "<span></span>" :
      `<button class="${iso(i) === AG.fecha ? "on" : ""} ${iso(i) === AG_HOY ? "today" : ""} ${new Date(y, m, i, 12).getDay() === 0 ? "off" : ""}" onclick="AG.fecha='${iso(i)}';AG.sel=null;CUSTOM.agenda_cal()">${i}</button>`).join("")}</div></div>`;
}

function agGrid(cols) {
  const H = (AG_FIN - AG_INI) * AG_PX, hours = []; for (let m = AG_INI; m < AG_FIN; m += 60) hours.push(m);
  const head = cols.map(({ f, p }) => {
    const sl = agSlots(p, f), ocup = agCitas(f).filter(c => c.prof === p.id && c.est !== "Cancelada").length, pct = sl.length ? Math.round(ocup / sl.length * 100) : 0;
    return `<div class="ag-ch" style="--c:${p.color}">${AG.vista === "semana" ? `<b class="${f === AG_HOY ? "today" : ""}">${agCorto(f)}</b><small>${sl.length ? `${ocup} de ${sl.length} franjas` : "Sin atención"}</small>`
      : `<span class="av" style="background:color-mix(in srgb,${p.color} 14%,#fff);color:${p.color}">${initials(p.med)}</span><div><b>${p.med}</b><small title="${p.esp} · ${p.cons} · ${p.dur} min por paciente">${p.esp} · ${p.cons}</small></div>`}
      <div class="ag-occ" title="Ocupación ${pct}%"><i style="width:${pct}%"></i></div></div>`;
  }).join("");
  const body = cols.map(({ f, p }) => {
    const off = []; let cur = AG_INI;
    agHorario(p, f).forEach(([a, b]) => { if (agMin(a) > cur) off.push([cur, agMin(a)]); cur = agMin(b); }); if (cur < AG_FIN) off.push([cur, AG_FIN]);
    const citas = agCitas(f).filter(c => c.prof === p.id), bl = AG_BLOQ[f + "|" + p.id] || [];
    const libres = agLibres(p, f);
    return `<div class="ag-col" style="height:${H}px;--c:${p.color}">
      ${off.map(([a, b]) => `<div class="ag-off" style="top:${(a - AG_INI) * AG_PX}px;height:${(b - a) * AG_PX}px"></div>`).join("")}
      ${bl.map(([a, b, mo]) => `<div class="ag-bl" style="top:${(agMin(a) - AG_INI) * AG_PX}px;height:${(agMin(b) - agMin(a)) * AG_PX}px"><span>${mo}</span></div>`).join("")}
      ${libres.map(m => `<button class="ag-free" style="top:${(m - AG_INI) * AG_PX}px;height:${p.dur * AG_PX - 2}px" onclick="agReservar({prof:'${p.id}',fecha:'${f}',h:'${agHora(m)}'})"><span>+ ${agHora(m)} · libre</span></button>`).join("")}
      ${citas.map(c => { const st = STATE_CLASS[c.est] || "s-gray", short = c.dur * AG_PX < 44; return `
        <div class="ag-ev ag-st-${st} ${c.est === "Cancelada" ? "cancel" : ""} ${short ? "short" : ""} ${AG.sel === c.id ? "sel" : ""}" data-p="${c.pac}" style="top:${(agMin(c.h) - AG_INI) * AG_PX}px;height:${c.dur * AG_PX - 2}px" onclick="AG.sel='${c.id}';CUSTOM.agenda_cal()" title="${c.h} · ${c.pac} · ${c.est}">
          <div class="ag-ev-t"><b>${c.h}</b> ${c.pac}</div>
          ${short ? "" : `<div class="ag-ev-m">${c.mod === "Virtual" ? "Virtual · " : ""}${c.est}${c.origen === "En línea" ? " · en línea" : ""}</div>`}
        </div>`; }).join("")}
      ${f === AG_HOY ? `<div class="ag-now" style="top:${(AG_AHORA - AG_INI) * AG_PX}px"></div>` : ""}
    </div>`;
  }).join("");
  return `<div class="ag-grid card"><div class="ag-scroll">
    <div class="ag-head" style="grid-template-columns:56px repeat(${cols.length},minmax(180px,1fr))"><div></div>${head}</div>
    <div class="ag-body" style="grid-template-columns:56px repeat(${cols.length},minmax(180px,1fr))">
      <div class="ag-times" style="height:${H}px">${hours.map(m => `<span style="top:${(m - AG_INI) * AG_PX}px">${agHora(m)}</span>`).join("")}${AG.fecha === AG_HOY || AG.vista === "semana" ? `<em style="top:${(AG_AHORA - AG_INI) * AG_PX}px">${agHora(AG_AHORA)}</em>` : ""}</div>
      ${body}
    </div></div></div>`;
}

/* ---------- panel de detalle de la cita ---------- */
function agFind(id) { for (const f in AG_CITAS) { const c = AG_CITAS[f].find(x => x.id === id); if (c) return c; } }
function agPanel() {
  const c = agFind(AG.sel); if (!c) return "";
  const p = agProf(c.prof), pac = DATA.pacientes.rows.find(r => r[1] === c.pac);
  const acc = {
    "Agendada": [["Confirmar cita", "btn-primary", "agEstado('Confirmada','Confirmó por WhatsApp')"], ["Enviar recordatorio", "btn-outline", "toast('Recordatorio enviado por SMS y WhatsApp')"]],
    "Confirmada": [["Admitir en recepción", "btn-primary", "agAdmitir()"]],
    "En espera": [["Ver en recepción", "btn-outline", "location.hash='recepcion/custom:recepcion_dia'"]],
    "En atención": [], "Atendida": [["Ver atención", "btn-outline", "toast('Abriendo la atención en Historia clínica')"]],
    "No asistió": [["Reprogramar", "btn-primary", "agReservar({pac:'" + c.pac + "',prof:'" + c.prof + "',repro:'" + c.id + "'})"]], "Cancelada": [["Reprogramar", "btn-primary", "agReservar({pac:'" + c.pac + "',prof:'" + c.prof + "',repro:'" + c.id + "'})"]],
  }[c.est] || [];
  const editable = ["Agendada", "Confirmada"].includes(c.est);
  return `<aside class="ag-panel">
    <div class="ag-panel-h"><span>${c.id}</span><button onclick="AG.sel=null;CUSTOM.agenda_cal()" aria-label="Cerrar">✕</button></div>
    <div class="ag-pac"><span class="av big">${initials(c.pac)}</span><div><b>${c.pac}</b><small>${pac ? `${pac[0]} · CI ${pac[2]} · Cel. ${pac[5]}` : "Paciente registrado · Cel. 7" + (hash(c.pac) % 9000000 + 1000000)}</small></div></div>
    <div class="ag-tags">${badge(c.est)} ${origen(c.origen)} <span class="badge s-gray">${c.mod}</span></div>
    <dl class="ag-dl">
      <dt>Fecha</dt><dd>${agLargo(c.fecha)}</dd>
      <dt>Hora</dt><dd>${c.h} – ${agHora(agMin(c.h) + c.dur)} (${c.dur} min)</dd>
      <dt>Profesional</dt><dd>${p.med}</dd>
      <dt>Especialidad</dt><dd>${p.esp}</dd>
      <dt>Lugar</dt><dd>${c.mod === "Virtual" ? "Videollamada desde el portal" : `${p.cons} · Sede Central`}</dd>
      <dt>Pago</dt><dd>${c.pago !== "—" ? badge(c.pago) : "—"}</dd>
    </dl>
    <div class="ag-acts">${acc.map(([l, cl, fn]) => `<button class="btn ${cl}" onclick="${fn}">${l}</button>`).join("")}</div>
    ${editable ? `<div class="ag-acts sec"><button class="btn btn-outline btn-sm" onclick="agReservar({pac:'${c.pac}',prof:'${c.prof}',repro:'${c.id}'})">Reprogramar</button><button class="btn btn-outline btn-sm" onclick="agEstado('No asistió','Marcada como inasistencia')">No asistió</button><button class="btn btn-outline btn-sm danger" onclick="agCancelar()">Cancelar cita</button></div>` : ""}
    <div class="ag-log"><b>Historial</b>${c.log.map(([f, u, a]) => `<div><i></i><span>${a}</span><small>${f} · ${u}</small></div>`).join("")}</div>
  </aside>`;
}
function agEstado(est, accion) {
  const c = agFind(AG.sel); c.est = est; c.log.unshift(["29/12/2026 " + agHora(AG_AHORA), (Session.get() || {}).name || "Recepción", accion]);
  toast(`Cita ${est.toLowerCase()}`); CUSTOM.agenda_cal();
}
function agAdmitir() {
  const c = agFind(AG.sel), pac = DATA.pacientes.rows.find(r => r[1] === c.pac);
  if (typeof recNueva === "function") { location.hash = "recepcion/custom:recepcion_atencion"; setTimeout(() => recNueva(pac ? pac[0] : null), 0); }
}
function agCancelar() {
  modal("Cancelar cita", `<p>La franja quedará libre y se avisará al paciente.</p><label class="req">Motivo de cancelación</label>
    <select id="agMot"><option value="">Seleccione un motivo</option><option>Solicitud del paciente</option><option>Profesional no disponible</option><option>Reprogramación</option><option>Paciente duplicado</option><option>Otro</option></select>
    <div id="agMotErr" class="err-msg"></div>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Volver</button><button class="btn btn-danger" onclick="if(!$('#agMot').value){$('#agMotErr').textContent='Elija un motivo para cancelar';return}closeModal();agEstado('Cancelada','Cancelada: '+$('#agMot').value)">Cancelar cita</button>`);
}

/* ---------- reservar / reprogramar ---------- */
function agReservar(o = {}) {
  const prof = agProf(o.prof) || (o.esp ? AG_PROFS.find(p => p.esp === o.esp) : null) || agProf(AG.profs[0]) || AG_PROFS[0];
  AG.r = { pac: o.pac || "", prof: prof.id, fecha: o.fecha || (AG.fecha < AG_HOY ? AG_HOY : AG.fecha), h: o.h || "", mod: "Presencial", repro: o.repro || null };
  agReservaModal();
}
function agReservaModal() {
  const r = AG.r, p = agProf(r.prof), lib = agLibres(p, r.fecha);
  if (r.h && !lib.includes(agMin(r.h))) r.h = "";
  const dias = Array.from({ length: 7 }, (_, i) => agAdd(r.fecha < AG_HOY ? AG_HOY : r.fecha, i - (r.fecha > AG_HOY ? 1 : 0))).filter(f => f >= AG_HOY && agDate(f).getDay() !== 0).slice(0, 6);
  modal(r.repro ? "Reprogramar cita" : "Nueva cita", `
    <div class="ag-form">
      <label class="req">Paciente</label>
      <div class="ag-ac"><input id="agPac" value="${r.pac}" placeholder="CI, nombre o N.º de historia clínica" autocomplete="off" oninput="AG.r.pac=this.value;agPacSug(this.value)"><div id="agPacSug" class="ag-sug"></div></div>
      <div id="agPacErr" class="err-msg"></div>
      <div class="grid g2">
        <div><label class="req">Profesional</label><select onchange="AG.r.prof=this.value;AG.r.h='';agReservaModal()">${[...new Set(AG_PROFS.map(x => x.esp))].map(e => `<optgroup label="${e}">${AG_PROFS.filter(x => x.esp === e).map(x => `<option value="${x.id}" ${x.id === r.prof ? "selected" : ""}>${x.med}</option>`).join("")}</optgroup>`).join("")}</select></div>
        <div><label>Modalidad</label><select onchange="AG.r.mod=this.value"><option ${r.mod === "Presencial" ? "selected" : ""}>Presencial</option><option ${r.mod === "Virtual" ? "selected" : ""}>Virtual</option></select></div>
      </div>
      <label class="req">Día</label>
      <div class="ag-days">${dias.map(f => { const n = agLibres(p, f).length; return `<button class="${f === r.fecha ? "on" : ""}" ${n ? "" : "disabled"} onclick="AG.r.fecha='${f}';AG.r.h='';agReservaModal()"><b>${agCorto(f)}</b><small>${n ? n + " libres" : "Completo"}</small></button>`; }).join("")}</div>
      <label class="req">Horario disponible · ${p.med} · ${p.dur} min</label>
      <div class="ag-slots">${lib.length ? lib.map(m => `<button class="${r.h === agHora(m) ? "on" : ""}" onclick="AG.r.h='${agHora(m)}';agReservaModal()">${agHora(m)}</button>`).join("") : `<span class="muted small">No quedan horarios este día. Elija otro día o añada al paciente a la lista de espera.</span>`}</div>
      <div id="agHoraErr" class="err-msg"></div>
      <label>Motivo de la consulta</label><input placeholder="Control de presión arterial">
      <label class="ag-chk"><input type="checkbox" checked> Enviar confirmación por SMS y WhatsApp</label>
    </div>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-primary" onclick="agGuardar()">${r.repro ? "Reprogramar" : "Agendar cita"}</button>`);
  const i = $("#agPac"); if (i && !r.pac) i.focus();
}
function agPacSug(q) {
  const k = sinTilde(q.trim()), box = $("#agPacSug"); $("#agPacErr").textContent = "";
  if (!k) return (box.innerHTML = "");
  const res = DATA.pacientes.rows.filter(r => sinTilde(r[0] + r[1] + r[2]).includes(k)).slice(0, 5);
  box.innerHTML = res.map(r => `<button onmousedown="event.preventDefault();AG.r.pac='${r[1]}';$('#agPac').value='${r[1]}';$('#agPacSug').innerHTML=''"><b>${r[1]}</b><small>${r[0]} · CI ${r[2]}</small></button>`).join("");
}
function agGuardar() {
  const r = AG.r, p = agProf(r.prof);
  if (!r.pac.trim()) { $("#agPacErr").textContent = "Indique el paciente"; $("#agPac").focus(); return; }
  if (!r.h) { $("#agHoraErr").textContent = "Elija un horario disponible"; return; }
  const list = agCitas(r.fecha);
  if (r.repro) { const old = agFind(r.repro); old.est = "Cancelada"; old.log.unshift(["29/12/2026 " + agHora(AG_AHORA), (Session.get() || {}).name || "Recepción", `Reprogramada al ${agCorto(r.fecha)} ${r.h}`]); }
  const c = { id: "CITA-" + (9900 + list.length), prof: p.id, h: r.h, dur: p.dur, pac: r.pac.trim(), est: "Agendada", origen: "Presencial", pago: "Pendiente", mod: r.mod, fecha: r.fecha,
    log: [["29/12/2026 " + agHora(AG_AHORA), (Session.get() || {}).name || "Recepción", r.repro ? "Cita reprogramada" : "Cita agendada en ventanilla"]] };
  list.push(c);
  closeModal(); AG.fecha = r.fecha; AG.sel = c.id; if (!AG.profs.includes(p.id)) AG.profs.push(p.id);
  toast(`${r.repro ? "Cita reprogramada" : "Cita agendada"}: ${agCorto(r.fecha)} ${r.h} con ${p.med}`); CUSTOM.agenda_cal();
}
