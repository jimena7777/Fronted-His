/* =========================================================
   M8 Órdenes y Resultados · bandeja de trabajo del laboratorio
   Flujo: Solicitada → Muestra tomada → Con resultado (validado y publicado en HCE y portal)
   Django: ordenes/views.py (BandejaResultadosView, ResultadoDetalleView), modelos Orden, Muestra, Resultado
   ========================================================= */
DATA.ordenes.rows.push(
  ["LAB-5525", "29/12/2026", "Carlos Alberto Ruiz Vargas", "Perfil hepático", "Dra. Valeria Ríos", "Pagada", "Muestra tomada"],
  ["LAB-5490", "27/12/2026", "Elena Rojas Pinto", "Hemograma completo", "Dr. Iván Quispe", "Pagada", "Con resultado"],
  ["LAB-5526", "29/12/2026", "Jorge Quispe Lima", "Gasometría arterial, Lactato", "Dr. Iván Quispe", "Pagada", "Muestra tomada"],
  ["LAB-5492", "27/12/2026", "Rosa Mamani Quispe", "VDRL, HIV 1/2, Urocultivo con antibiograma", "Dra. Silvia Paredes", "Pagada", "Con resultado"],
  ["LAB-5527", "29/12/2026", "Lucía Gómez Flores", "Coproparasitológico seriado, Sangre oculta en heces", "Dr. Andrés Villca", "Pagada", "Solicitada"]);

/* [examen, valor, unidad, mín, máx, valor anterior]  — mín/máx null = cualitativo (ref en el 5.º campo como texto) */
const RES_DB = {
  "LAB-5521": { muestra: "Suero · tubo rojo", toma: "29/12/2026 09:40 · Téc. Lucía Apaza", diag: "I20.9 Angina de pecho, no especificada", prio: "Urgente", ayuno: "12 h",
    grupos: [["Química sanguínea", [["Colesterol total", "238", "mg/dL", 0, 200, "221"], ["Colesterol HDL", "38", "mg/dL", 40, 60, "41"], ["Colesterol LDL", "162", "mg/dL", 0, 130, "150"], ["Triglicéridos", "190", "mg/dL", 0, 150, "176"]]],
      ["Inmunología", [["Troponina I", "0.01", "ng/mL", 0, 0.04, ""]]]] },
  "LAB-5522": { muestra: "Sangre total (EDTA) · suero · orina", diag: "Z34.9 Control de embarazo normal", prio: "Rutina", ayuno: "8 h",
    grupos: [["Hematología", [["Hemoglobina", "", "g/dL", 12, 16, "12.8"], ["Hematocrito", "", "%", 36, 46, "38"], ["Leucocitos", "", "10³/µL", 4.5, 11, "7.2"], ["Plaquetas", "", "10³/µL", 150, 400, "265"]]],
      ["Química sanguínea", [["Glucosa", "", "mg/dL", 70, 100, "88"]]],
      ["Urianálisis", [["Color", "", "", null, "Amarillo", ""], ["Aspecto", "", "", null, "Transparente", ""], ["Leucocitos (sedimento)", "", "/campo", 0, 5, ""], ["Nitritos", "", "", null, "Negativo", ""]]]] },
  "LAB-5510": { muestra: "Suero · tubo rojo", toma: "28/12/2026 08:15 · Téc. Lucía Apaza", diag: "I10 Hipertensión esencial", prio: "Rutina", ayuno: "8 h",
    valida: "28/12/2026 11:32 · Lic. Bioq. Marcela Choque", visto: "28/12/2026 18:40",
    grupos: [["Química sanguínea", [["Creatinina", "1.4", "mg/dL", 0.6, 1.2, "1.1"], ["Urea", "45", "mg/dL", 15, 45, "38"], ["Nitrógeno ureico (BUN)", "21", "mg/dL", 7, 20, "18"]]],
      ["Química sanguínea · electrolitos", [["Sodio", "139", "mEq/L", 135, 145, "140"], ["Potasio", "5.3", "mEq/L", 3.5, 5.1, "4.6"], ["Cloro", "102", "mEq/L", 98, 107, "101"]]]],
    obs: "Creatinina y potasio levemente elevados. Se sugiere control en 2 semanas." },
  "LAB-5498": { muestra: "Sangre total (EDTA)", toma: "27/12/2026 07:50 · Téc. Jhonny Mamani", diag: "E11.9 Diabetes mellitus tipo 2", prio: "Rutina", ayuno: "No requiere",
    valida: "27/12/2026 10:05 · Lic. Bioq. Marcela Choque", visto: null,
    grupos: [["Química sanguínea", [["Hemoglobina glicosilada (HbA1c)", "7.8", "%", 4, 5.7, "8.4"], ["Glucemia media estimada", "177", "mg/dL", 70, 117, "194"]]]],
    obs: "Mejoría respecto al control anterior (8.4 %). Aún fuera de meta (< 7 %)." },
  "LAB-5480": { muestra: "Suero", diag: "E03.9 Hipotiroidismo", prio: "Rutina", ayuno: "No requiere", anulada: "26/12/2026 · Orden duplicada · anuló Rocío Salazar",
    grupos: [["Inmunología", [["TSH", "", "µUI/mL", 0.4, 4, ""], ["T4 libre", "", "ng/dL", 0.8, 1.8, ""]]]] },
  "LAB-5525": { muestra: "Suero · tubo rojo", toma: "29/12/2026 09:05 · Téc. Lucía Apaza", diag: "K76.0 Hígado graso", prio: "Rutina", ayuno: "8 h",
    grupos: [["Química sanguínea", [["TGO (AST)", "", "U/L", 0, 40, "52"], ["TGP (ALT)", "", "U/L", 0, 41, "61"], ["Fosfatasa alcalina", "", "U/L", 40, 129, "110"], ["Bilirrubina total", "", "mg/dL", 0.2, 1.2, "0.9"], ["Albúmina", "", "g/dL", 3.5, 5.2, "4.1"]]]] },
  "LAB-5490": { muestra: "Sangre total (EDTA)", toma: "27/12/2026 08:30 · Téc. Jhonny Mamani", diag: "D64.9 Anemia, no especificada", prio: "Rutina", ayuno: "No requiere",
    valida: "27/12/2026 09:48 · Lic. Bioq. Marcela Choque", visto: "27/12/2026 20:12",
    grupos: [["Hematología", [["Hemoglobina", "11.2", "g/dL", 12, 16, "10.6"], ["Hematocrito", "34", "%", 36, 46, "32"], ["Leucocitos", "6.8", "10³/µL", 4.5, 11, "7.1"], ["Plaquetas", "310", "10³/µL", 150, 400, "295"], ["VCM", "76", "fL", 80, 100, "74"]]]],
    obs: "Anemia microcítica en mejoría. Correlacionar con ferritina." },
};
Object.assign(RES_DB, {
  "LAB-5526": { muestra: "Sangre arterial heparinizada", toma: "29/12/2026 09:02 · Lic. Enf. Rocío Vargas", diag: "J44.1 EPOC con exacerbación aguda", prio: "Urgente", ayuno: "No requiere",
    grupos: [["Gasometría", [["pH", "7.32", "", 7.35, 7.45, "7.38"], ["pCO₂", "48", "mmHg", 35, 45, "44"], ["pO₂", "68", "mmHg", 80, 100, "74"], ["HCO₃⁻", "24", "mEq/L", 22, 26, "25"], ["Saturación O₂", "", "%", 95, 100, "93"], ["Lactato", "", "mmol/L", 0.5, 2.2, ""]]]] },
  "LAB-5492": { muestra: "Suero · orina (chorro medio)", toma: "27/12/2026 08:10 · Téc. Lucía Apaza", diag: "Z34.0 Control prenatal · N39.0 Infección urinaria", prio: "Rutina", ayuno: "No requiere",
    valida: "29/12/2026 08:30 · Lic. Bioq. Marcela Choque", visto: null,
    grupos: [["Serología", [["VDRL", "No reactivo", "", null, "No reactivo", "No reactivo"], ["HIV 1/2 (prueba rápida)", "No reactivo", "", null, "No reactivo", ""]]],
      ["Bacteriología", [["Urocultivo", "Escherichia coli > 100 000 UFC/mL", "", null, "Sin desarrollo", ""], ["Antibiograma", "Sensible: nitrofurantoína, fosfomicina · Resistente: ampicilina", "", null, "—", ""]]]],
    obs: "Urocultivo positivo. Antibiograma adjunto para elección de tratamiento compatible con embarazo." },
  "LAB-5527": { muestra: "Heces (3 días) · heces", diag: "B82.9 Parasitosis intestinal", prio: "Rutina", ayuno: "No requiere",
    grupos: [["Parasitología", [["Coproparasitológico seriado", "", "", null, "No se observan parásitos", ""], ["Sangre oculta en heces", "", "", null, "Negativo", ""]]]] },
});
let RS = { f: "proc", q: "" };

const rsRow = n => DATA.ordenes.rows.find(r => r[0] === n);
const rsPac = name => DATA.pacientes.rows.find(r => r[1] === name);
function rsFlag(it) {
  const [, v, , lo, hi] = it;
  if (v === "" || v == null) return "";
  if (lo === null) return hi === "—" || sinTilde(String(v)) === sinTilde(String(hi)) ? "Normal" : "Anormal";
  const x = parseFloat(String(v).replace(",", "."));
  if (isNaN(x)) return "";
  return x < lo ? "Bajo" : x > hi ? "Alto" : "Normal";
}
const rsRef = it => it[3] === null ? it[4] : it[3] === 0 ? `< ${it[4]}` : `${it[3]} – ${it[4]}`;
const rsTests = d => d.grupos.flatMap(g => g[1]);

CUSTOM.resultado = function () {
  const st = { proc: ["Solicitada", "Muestra tomada"], res: ["Con resultado"], all: null };
  const k = sinTilde(RS.q.trim());
  const rows = DATA.ordenes.rows.map((r, i) => [r, i]).filter(([r]) => RES_DB[r[0]] && (!st[RS.f] || st[RS.f].includes(r[6])) && (!k || sinTilde(r.join(" ")).includes(k)));
  if (RS.sel == null || !rows.some(([r]) => r[0] === RS.sel)) RS.sel = rows[0] ? rows[0][0][0] : null;
  const cnt = f => DATA.ordenes.rows.filter(r => RES_DB[r[0]] && (!st[f] || st[f].includes(r[6]))).length;
  $("#view").innerHTML = controlPanel({ title: "Resultados de laboratorio", crumbs: `<a href="#ordenes/list:ordenes">Órdenes de laboratorio</a>`, search: false }) + `
    <div class="rs">
      <aside class="rs-list card">
        <div class="rs-tabs">${[["proc", "Por procesar"], ["res", "Con resultado"], ["all", "Todas"]].map(([f, l]) => `<button class="${RS.f === f ? "on" : ""}" onclick="RS.f='${f}';RS.sel=null;CUSTOM.resultado()">${l} <em>${cnt(f)}</em></button>`).join("")}</div>
        <div class="rs-find">${svg("search", 15)}<input value="${RS.q}" placeholder="N.º de orden, paciente o examen" oninput="RS.q=this.value;clearTimeout(window._rsT);window._rsT=setTimeout(()=>{CUSTOM.resultado();const i=document.querySelector('.rs-find input');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)"></div>
        <div class="rs-items">${rows.length ? rows.map(([r]) => { const d = RES_DB[r[0]]; return `
          <button class="rs-it ${RS.sel === r[0] ? "on" : ""}" onclick="RS.sel='${r[0]}';CUSTOM.resultado()">
            <div class="rs-it-h"><b>${r[0]}</b>${d.prio === "Urgente" ? `<span class="rs-urg">Urgente</span>` : ""}<span class="rs-date">${r[1].slice(0, 5)}</span></div>
            <div class="rs-it-p">${r[2]}</div><div class="rs-it-e">${r[3]}</div>
            <div class="rs-it-f">${badge(r[6])}${r[6] === "Con resultado" ? (rsTests(d).some(t => !["Normal", ""].includes(rsFlag(t))) ? `<span class="rs-alt">${rsTests(d).filter(t => !["Normal", ""].includes(rsFlag(t))).length} fuera de rango</span>` : `<span class="rs-okk">Todo normal</span>`) : ""}</div>
          </button>`; }).join("") : `<div class="muted small" style="padding:18px">No hay órdenes en esta bandeja.</div>`}</div>
      </aside>
      <section class="rs-det">${RS.sel ? rsDetalle(RS.sel) : `<div class="card empty"><p>Seleccione una orden.</p></div>`}</section>
    </div>`;
};

function rsDetalle(n) {
  const r = rsRow(n), d = RES_DB[n], p = rsPac(r[2]), est = r[6];
  const flow = ["Solicitada", "Muestra tomada", "Con resultado"], fi = flow.indexOf(est);
  const fuera = rsTests(d).filter(t => !["Normal", ""].includes(rsFlag(t)));
  const head = `<div class="card rs-head">
      <div class="rs-h1"><div><span class="muted small">Orden de laboratorio</span><h2>${n}</h2></div>
        <div class="statusbar">${flow.map((s, i) => `<span class="${est === "Anulada" ? "" : i < fi ? "done" : i === fi ? "on" : ""}">${s}</span>`).join("")}</div></div>
      <div class="rs-pac"><span class="av">${initials(r[2])}</span><div><b>${r[2]}</b><small>${p ? `${p[0]} · CI ${p[2]} · ${p[3]} años · ${p[4]} · ${p[6]}` : ""}</small></div></div>
      <dl class="rs-dl"><dt>Solicitante</dt><dd>${r[4]}</dd><dt>Diagnóstico</dt><dd>${d.diag}</dd><dt>Muestra</dt><dd>${d.muestra}</dd><dt>Ayuno</dt><dd>${d.ayuno}</dd>
        <dt>Toma</dt><dd>${d.toma || "Pendiente"}</dd><dt>Pago</dt><dd>${r[5] === "—" ? "—" : badge(r[5])}</dd></dl>
    </div>`;
  if (est === "Anulada") return head + `<div class="card card-pad"><div class="alert alert-warn">${svg("alert", 16)}&nbsp; Orden anulada: ${d.anulada}. No se procesan resultados.</div></div>`;
  if (est === "Solicitada") return head + `<div class="card card-pad">
      <h3 class="wz-h">Registrar toma de muestra</h3>
      ${r[5] === "Pendiente" ? `<div class="alert alert-warn" style="margin-bottom:12px">${svg("alert", 16)}&nbsp; La orden tiene el pago pendiente. El paciente debe pasar por Caja antes de la toma.</div>` : ""}
      <div class="rs-tubes">${d.muestra.split(" · ").map(m => `<label class="wz-check"><input type="checkbox" checked> ${m}</label>`).join("")}</div>
      <div class="grid g2"><div><label>Tomada por</label><select><option>Téc. Lucía Apaza</option><option>Téc. Jhonny Mamani</option></select></div><div><label>Hora de toma</label><input value="09:14"></div></div>
      <label>Observaciones de la toma</label><input placeholder="Paciente en ayunas, sin incidencias">
      <div class="wz-foot"><button class="btn btn-outline" onclick="toast('Etiquetas impresas: ${n}-01 a ${n}-0${d.muestra.split(" · ").length}')">${svg("print", 14)} Imprimir etiquetas</button><button class="btn btn-primary" onclick="rsTomar('${n}')">Registrar toma de muestra</button></div>
    </div>`;
  if (est === "Muestra tomada") return head + `<div class="card card-pad">
      <div class="rs-bar"><h3 class="wz-h" style="margin:0">Carga de resultados</h3><span class="muted small">Los valores fuera de rango se marcan al escribir.</span></div>
      ${d.grupos.map(([g, its], gi) => `<div class="rs-grp">${g}</div>
        <table class="rs-tbl"><thead><tr><th>Examen</th><th>Resultado</th><th>Unidad</th><th>Referencia</th><th>Anterior</th><th>Indicador</th></tr></thead><tbody>
        ${its.map((t, ti) => `<tr><td><b>${t[0]}</b></td><td><input class="rs-in" value="${t[1]}" data-g="${gi}" data-t="${ti}" oninput="rsSet('${n}',this)"></td><td>${t[2]}</td><td>${rsRef(t)}</td><td class="muted">${t[5] || "—"}</td><td id="fl-${gi}-${ti}">${rsFlagBadge(t)}</td></tr>`).join("")}
        </tbody></table>`).join("")}
      <label>Observaciones del laboratorio</label><textarea id="rsObs" placeholder="Comentario para el médico solicitante">${d.obs || ""}</textarea>
      <div id="rsErr" class="err-msg"></div>
      <div class="wz-foot"><button class="btn btn-outline" onclick="toast('Borrador guardado')">Guardar borrador</button><button class="btn btn-primary" onclick="rsValidar('${n}')">Validar y publicar</button></div>
    </div>`;
  /* Con resultado: informe */
  return head + `<div class="card card-pad rs-inf">
      <div class="rs-bar"><div><h3 class="wz-h" style="margin:0">Informe de resultados</h3><span class="muted small">Validado ${d.valida}</span></div>
        <div style="display:flex;gap:6px"><button class="btn btn-outline btn-sm" onclick="toast('Imprimiendo informe ${n}')">${svg("print", 14)} Imprimir</button><button class="btn btn-outline btn-sm" onclick="toast('Informe enviado por WhatsApp al ${p ? p[5] : "paciente"}')">Enviar al paciente</button><a class="btn btn-outline btn-sm" href="portal.html#resultados" target="_blank">Ver en Mi salud</a></div></div>
      <div class="rs-pub"><span class="ok">✓ Publicado en Historia clínica</span><span class="ok">✓ Publicado en Mi salud</span><span class="${d.visto ? "ok" : "wait"}">${d.visto ? `✓ Visto por el paciente · ${d.visto}` : "Aún no visto por el paciente"}</span>
        ${fuera.length ? `<span class="bad">${fuera.length} valor(es) fuera de rango</span>` : `<span class="ok">Todos los valores en rango</span>`}</div>
      ${d.grupos.map(([g, its]) => `<div class="rs-grp">${g}</div>
        <table class="rs-tbl"><thead><tr><th>Examen</th><th>Resultado</th><th>Referencia</th><th style="width:30%">Rango</th><th>Anterior</th></tr></thead><tbody>
        ${its.map(t => { const f = rsFlag(t), bad = f && f !== "Normal"; return `<tr class="${bad ? "out" : ""}"><td><b>${t[0]}</b></td>
          <td><span class="rs-val ${bad ? "bad" : ""}">${t[1]} ${t[2]}</span> ${bad ? `<span class="rs-hl">${f === "Alto" ? "▲ Alto" : f === "Bajo" ? "▼ Bajo" : f}</span>` : ""}</td>
          <td>${rsRef(t)} ${t[3] === null ? "" : t[2]}</td><td>${rsGauge(t)}</td><td class="muted">${t[5] ? `${t[5]} ${rsTrend(t)}` : "—"}</td></tr>`; }).join("")}
        </tbody></table>`).join("")}
      ${d.obs ? `<div class="rs-obs"><b>Observaciones del laboratorio</b><p>${d.obs}</p></div>` : ""}
      <div class="rs-firma"><div><span>Validado por</span><b>${d.valida.split(" · ")[1]}</b><small>Bioquímica · Mat. CBB-1182</small></div><div><span>Método</span><b>Química seca · Analizador Cobas c311</b></div></div>
    </div>`;
}
function rsFlagBadge(t) { const f = rsFlag(t); return f ? `<span class="badge ${f === "Normal" ? "s-ok" : "s-bad"}">${f}</span>` : `<span class="muted small">—</span>`; }
function rsGauge(t) {
  if (t[3] === null) return `<span class="muted small">Cualitativo</span>`;
  const x = parseFloat(t[1]), lo = t[3], hi = t[4], min = lo === 0 ? 0 : lo - (hi - lo) * 0.6, max = hi + (hi - lo) * 0.6;
  const pos = v => Math.max(0, Math.min(100, (v - min) / (max - min) * 100));
  return `<div class="rs-gauge"><i class="ok" style="left:${pos(lo)}%;width:${pos(hi) - pos(lo)}%"></i><b class="${rsFlag(t) !== "Normal" ? "bad" : ""}" style="left:${pos(x)}%"></b></div>`;
}
function rsTrend(t) {
  const a = parseFloat(t[5]), b = parseFloat(t[1]); if (isNaN(a) || isNaN(b) || a === b) return "";
  return `<span class="rs-tr">${b > a ? "↑" : "↓"}</span>`;
}
function rsSet(n, el) {
  const t = RES_DB[n].grupos[+el.dataset.g][1][+el.dataset.t]; t[1] = el.value.trim();
  const f = rsFlag(t); el.classList.toggle("bad", !!f && f !== "Normal");
  $(`#fl-${el.dataset.g}-${el.dataset.t}`).innerHTML = rsFlagBadge(t);
}
function rsTomar(n) {
  const r = rsRow(n); if (r[5] === "Pendiente") return toast("Primero debe registrarse el pago en Caja");
  r[6] = "Muestra tomada"; RES_DB[n].toma = "29/12/2026 09:14 · Téc. Lucía Apaza"; RS.f = "proc"; toast(`Muestra registrada · ${n} pasa a carga de resultados`); CUSTOM.resultado();
}
function rsValidar(n) {
  const d = RES_DB[n], vacios = rsTests(d).filter(t => t[1] === "");
  if (vacios.length) { $("#rsErr").textContent = `Faltan ${vacios.length} resultado(s): ${vacios.map(t => t[0]).join(", ")}`; return; }
  const r = rsRow(n); r[6] = "Con resultado"; d.obs = $("#rsObs").value.trim();
  d.valida = "29/12/2026 " + "09:" + (20 + Math.floor(Math.random() * 30)) + " · " + ((Session.get() || {}).role === "laboratorio" ? (Session.get().name) : "Lic. Bioq. Marcela Choque"); d.visto = null;
  RS.f = "res"; RS.sel = n; toast("Resultado validado y publicado en la Historia clínica y en Mi salud"); CUSTOM.resultado();
}
