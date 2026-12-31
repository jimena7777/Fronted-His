/* =========================================================
   M5 · Historia clínica
   Triaje (signos vitales con validación en vivo), consulta médica
   y línea de tiempo del paciente.
   ========================================================= */

/* ---------- Triaje: el primer tab es el formulario de signos vitales ---------- */
const TRIAJE_SV = {
  "Carlos Alberto Ruiz Vargas": [150, 95, 88, 18, 36.8, 96, 82, 170, "AINEs (ibuprofeno, diclofenaco)", "Refiere cefalea leve desde la mañana."],
  "Ana Lucía Torres Quispe": [112, 72, 76, 16, 36.5, 98, 58, 160, "Ninguna conocida", "Control ginecológico programado."],
  "Lucía Gómez Flores": [100, 64, 104, 22, 38.2, 97, 26, 128, "Penicilina", "Fiebre desde anoche, acompañada por su madre."],
};
function triajeTabs(r, n) {
  // "En espera" = aún sin signos tomados; "En triaje" = ya tiene datos registrados
  const sinDatos = n || r[6] === "En espera";
  const sv = sinDatos ? Array(10).fill("") : (TRIAJE_SV[r[1]] || [120, 80, 75, 16, 36.6, 97, 70, 165, "", ""]);
  const campo = (l, k, u, v) => fieldBox(`${l} (${u})`, `<input type="number" step="any" id="${k}" value="${v}" placeholder="—" oninput="vitales()">`, false);
  return [
    ["Signos vitales", `<div class="tv-grid">
        <div class="fields tv-fields">
          ${[["PA sistólica", "pas", "mmHg"], ["PA diastólica", "pad", "mmHg"], ["Frec. cardiaca", "fc", "lpm"], ["Frec. respiratoria", "fr", "rpm"],
             ["Temperatura", "temp", "°C"], ["SpO2", "spo2", "%"], ["Peso", "peso", "kg"], ["Talla", "talla", "cm"]].map(([l, k, u], i) => campo(l, k, u, sv[i])).join("")}
          ${fieldBox("IMC (automático)", `<input id="imc" readonly class="tv-imc">`, false)}
          ${fieldBox("Prioridad", `<select>${["Prioritario", "Normal"].map(x => `<option ${x === r[0] ? "selected" : ""}>${x}</option>`).join("")}</select>`, false)}
          ${fieldBox("Alergias", `<input value="${sv[8]}" placeholder="Alergias conocidas">`, false)}
          ${fieldBox("Observaciones de enfermería", `<textarea rows="2" placeholder="Motivo, síntomas, observaciones...">${sv[9]}</textarea>`, false)}
        </div>
        <div class="tv-side"><div class="adm-t">Validación en vivo</div><div id="alerts"></div>
          <div class="muted small" style="margin-top:8px">Queda registrado quién tomó los signos y a qué hora.</div>
          <button class="btn btn-g solid" style="width:100%;justify-content:center;margin-top:12px" onclick="toast('Signos vitales registrados · enviado al médico');location.hash='hce/list:triaje'">Guardar y enviar al médico</button></div>
      </div>`],
    ...genTabs(DATA.triaje, n),
  ];
}
function vitales() {
  const v = k => parseFloat($("#" + k).value);
  const imc = v("peso") / Math.pow(v("talla") / 100, 2);
  $("#imc").value = isFinite(imc) ? imc.toFixed(1) : "";
  const rules = [["pas", 90, 140, 70, 200, "PA sistólica"], ["pad", 60, 90, 40, 130, "PA diastólica"], ["fc", 60, 100, 30, 200, "Frecuencia cardiaca"], ["fr", 12, 20, 6, 50, "Frecuencia respiratoria"],
    ["temp", 36, 37.5, 33, 43, "Temperatura"], ["spo2", 94, 100, 50, 101, "SpO2"]];
  const out = [];
  rules.forEach(([k, lo, hi, mn, mx, n]) => {
    const x = v(k); const el = $("#" + k);
    el.style.borderColor = ""; el.style.background = "";
    if (isNaN(x)) return;
    if (x < mn || x > mx) { out.push(`<div class="alert alert-bad">${svg("alert", 16)} ${n}: ${x} parece un error de digitación.</div>`); el.style.borderColor = "#fda4af"; el.style.background = "var(--bad-bg)"; }
    else if (x < lo || x > hi) { out.push(`<div class="alert alert-warn">${svg("alert", 16)} ${n} fuera de rango: ${x}</div>`); el.style.borderColor = "#fcd34d"; el.style.background = "var(--warn-bg)"; }
  });
  if (imc >= 25) out.push(`<div class="alert alert-info">IMC ${imc.toFixed(1)} · ${imc >= 30 ? "Obesidad" : "Sobrepeso"}</div>`);
  const vacios = rules.filter(([k]) => isNaN(v(k))).length;
  if (vacios === rules.length) { $("#alerts").innerHTML = `<div class="alert alert-info">${svg("alert", 16)} Paciente en espera: aún no tiene signos vitales registrados.</div>`; return; }
  if (vacios) out.push(`<div class="alert alert-info">${svg("alert", 16)} Faltan ${vacios} signo(s) por registrar.</div>`);
  $("#alerts").innerHTML = out.join("") || `<div class="alert" style="background:var(--ok-bg);color:var(--ok)">Todos los valores dentro de rango.</div>`;
}

Object.assign(CUSTOM, {
  /* ---- M5 Atención médica: registro de consulta ---- */
  consulta() {
    const tabs = ["Anamnesis", "Antecedentes", "Examen físico", "Diagnósticos CIE-10", "Plan de trabajo", "Receta"];
    $("#view").innerHTML = controlPanel({ title: "AT-3302", crumbs: `<a href="#hce/list:atenciones">Mis pacientes de hoy</a>`, search: false,
        extra: `<span class="muted small">✓ Borrador guardado automáticamente · 09:14</span>` }) + `
      <div class="content">
        ${ptBanner()}
        <div class="form-head">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-success btn-sm" onclick="firmar()">Firmar y cerrar</button>
            <button class="btn btn-outline btn-sm" onclick="toast('Borrador guardado')">Guardar borrador</button>
            <button class="btn btn-info btn-sm" onclick="toast('Imprimiendo receta...')">${svg("print", 14)} Imprimir receta</button>
            <button class="btn btn-outline btn-sm" onclick="location.hash='hce/custom:timeline'">Ver historial</button>
          </div>
          <div class="statusbar"><span class="on">Borrador</span><span>Cerrada</span></div>
        </div>
        <div class="form-layout">
          <div class="sheet">
            <div class="tabs" style="margin-top:0">${tabs.map((t, i) => `<button class="${i === 0 ? "on" : ""}" onclick="hceTab(${i},this)">${t}</button>`).join("")}</div>
            <div data-tab="0"><label class="req">Motivo de consulta</label><input value="Dolor torácico atípico de 3 días de evolución">
              <label class="req">Enfermedad actual</label><textarea style="min-height:120px">Paciente refiere dolor opresivo intermitente en región precordial, sin irradiación, que cede con el reposo. Niega disnea y síncope.</textarea></div>
            <div data-tab="1" class="hidden">
              <div style="display:flex;justify-content:flex-end"><button class="btn btn-sm btn-outline" onclick="toast('Antecedentes traídos de la última visita (20/10/2026)')">Traer de la última visita</button></div>
              <label>Personales</label><textarea>Hipertensión arterial diagnosticada en 2019.</textarea>
              <label>Familiares</label><textarea>Padre con infarto agudo de miocardio a los 60 años.</textarea>
              <div class="grid g2"><div><label>Alergias</label><input value="Penicilina" style="border-color:#fecdd3;background:var(--bad-bg);color:var(--bad);font-weight:600"></div><div><label>Hábitos</label><input value="Exfumador (10 años), sedentarismo"></div></div>
              <label>Medicación actual (informativa)</label><input value="Losartán 50 mg c/24 h"></div>
            <div data-tab="2" class="hidden"><label>Examen general</label><textarea>Lúcido, orientado, hidratado. PA 140/90, FC 82.</textarea><label>Por sistemas</label><textarea>CV: ruidos cardiacos rítmicos, sin soplos. Resp: murmullo vesicular conservado.</textarea></div>
            <div data-tab="3" class="hidden">
              <label>Buscar diagnóstico CIE-10</label><input placeholder="Código o descripción · favoritos de Cardiología primero" value="">
              <table class="list" style="margin-top:12px"><thead><tr><th>Código</th><th>Descripción</th><th>Tipo</th><th>Principal</th></tr></thead><tbody>
                <tr><td><b>R07.4</b></td><td>Dolor en el pecho, no especificado</td><td><span class="badge s-warn">Presuntivo</span></td><td>●</td></tr>
                <tr><td><b>I10</b></td><td>Hipertensión esencial (primaria)</td><td><span class="badge s-ok">Definitivo</span></td><td>○</td></tr></tbody></table>
              <p class="muted small">Debe haber un solo diagnóstico principal.</p></div>
            <div data-tab="4" class="hidden"><label>Indicaciones generales</label><textarea>Dieta hiposódica. Control de presión en domicilio.</textarea>
              <div class="grid g2"><div><label>Fecha sugerida de control</label><input type="date" value="2027-01-12"></div><div><label>&nbsp;</label><button class="btn btn-primary" onclick="toast('Cita de control solicitada a Agenda')">Solicitar cita de control</button></div></div>
              <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
                <button class="btn btn-outline" onclick="toast('Orden LAB creada: Perfil lipídico, Troponina I')">+ Orden de laboratorio</button>
                <button class="btn btn-outline" onclick="toast('Orden IMG creada: Radiografía de tórax')">+ Estudio de imagen</button>
                <button class="btn btn-outline" onclick="toast('Interconsulta creada')">+ Interconsulta</button>
                <button class="btn btn-outline" onclick="toast('Referencia creada')">+ Referencia</button></div></div>
            <div data-tab="5" class="hidden">
              <div class="alert alert-bad">${svg("alert", 16)} Alergia registrada: <b>&nbsp;Penicilina</b>. Medicación actual: Losartán 50 mg.</div>
              <table class="list"><thead><tr><th>Medicamento</th><th>Dosis</th><th>Vía</th><th>Frecuencia</th><th>Duración</th><th>Cant.</th></tr></thead><tbody id="rx">
                <tr><td>Ácido acetilsalicílico 100 mg</td><td>1 comp.</td><td>Oral</td><td>c/24 h</td><td>30 días</td><td>30</td></tr>
                <tr><td>Atorvastatina 20 mg</td><td>1 comp.</td><td>Oral</td><td>c/24 h noche</td><td>30 días</td><td>30</td></tr></tbody></table>
              <div style="display:flex;gap:8px;margin-top:10px"><select id="med" style="max-width:320px"><option>Amoxicilina 500 mg</option><option>Paracetamol 500 mg</option><option>Omeprazol 20 mg</option></select><button class="btn btn-success" onclick="addMed()">+ Agregar</button></div>
              <p class="muted small">Solo prescribe un médico con matrícula registrada. Una receta firmada no se edita.</p></div>
          </div>
          <div>
            <div class="chatter" style="margin-bottom:14px"><h4>Triaje · 09:05 · Lic. G. Nina</h4>
              ${[["PA", "140/90 mmHg", "s-warn"], ["FC", "82 lpm", "s-ok"], ["FR", "18 rpm", "s-ok"], ["T°", "36.6 °C", "s-ok"], ["SpO2", "97 %", "s-ok"], ["IMC", "27.7", "s-warn"]]
                .map(([k, v, c]) => `<div class="log" style="justify-content:space-between"><span class="muted">${k}</span><span class="badge ${c}">${v}</span></div>`).join("")}</div>
            <div class="chatter"><h4>Últimas atenciones</h4>
              <div class="log"><div><b>20/10/2026</b> · Medicina general<div class="muted small">I10 Hipertensión esencial</div></div></div>
              <div class="log"><div><b>02/06/2026</b> · Cardiología<div class="muted small">Electrocardiograma normal</div></div></div></div>
          </div>
        </div>
      </div>`;
  },
  /* ---- M5 Línea de tiempo del paciente ---- */
  timeline() {
    const items = [["29/12/2026", "Consulta · Cardiología", "Dr. Marcelo Antezana", "R07.4 Dolor en el pecho · Borrador", "Borrador"],
      ["29/12/2026", "Laboratorio LAB-5521", "Perfil lipídico, Troponina I", "Muestra tomada 09:40", "Muestra tomada"],
      ["20/10/2026", "Consulta · Medicina general", "Dra. Valeria Ríos", "I10 Hipertensión esencial · Receta RX-2026-0712", "Cerrada"],
      ["02/06/2026", "Imagen IMG-0911", "Radiografía de tórax PA", "Informe firmado por Dr. Hugo Salinas", "Informado"],
      ["02/06/2026", "Teleconsulta · Cardiología", "Dr. Marcelo Antezana", "Control de resultados", "Atendida"]];
    $("#view").innerHTML = controlPanel({ title: "Línea de tiempo", crumbs: "Historia clínica" }) + `
      <div class="content" style="max-width:900px">${ptBanner()}
        <div class="tl">${items.map(([f, t, s, d, e]) => `<div class="tl-item card card-pad" data-row><div style="display:flex;justify-content:space-between;gap:10px"><b>${t}</b>${badge(e)}</div>
          <div class="muted small">${f} · ${s}</div><div style="margin-top:6px">${d}</div></div>`).join("")}</div></div>`;
  },
});

function hceTab(i, b) {
  $$(".tabs button").forEach(x => x.classList.remove("on")); b.classList.add("on");
  $$("[data-tab]").forEach(t => t.classList.toggle("hidden", t.dataset.tab != i));
}
function addMed() {
  const m = $("#med").value;
  const add = () => { $("#rx").insertAdjacentHTML("beforeend", `<tr><td>${m}</td><td>1 comp.</td><td>Oral</td><td>c/8 h</td><td>7 días</td><td>21</td></tr>`); toast("Medicamento agregado"); };
  if (m.startsWith("Amoxicilina")) {
    modal("Alerta de alergia", `<div class="alert alert-bad">${svg("alert", 16)} <b>Amoxicilina</b>&nbsp;coincide con la alergia registrada: <b>&nbsp;Penicilina</b>.</div><label class="req">Motivo para continuar</label><textarea placeholder="Obligatorio"></textarea>`,
      `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="closeModal();window._add()">Continuar de todos modos</button>`);
    window._add = add;
  } else add();
}
function firmar() {
  modal("Firmar y cerrar la atención", `<p>Una vez firmada, la atención queda <b>cerrada y de solo lectura</b>. Solo admitirá notas aclaratorias.</p>
    <label class="req">PIN de firma</label><input type="password" placeholder="••••">`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-success" onclick="closeModal();toast('Atención firmada y cerrada · receta emitida')">Firmar</button>`);
}
