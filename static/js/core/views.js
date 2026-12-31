/* =========================================================
   HIS · Vistas genéricas
   Panel de control, lista, kanban y formulario (estilo Odoo),
   pestañas, campos con ayuda y cabecera clínica del paciente.
   En Django: templates/base_list.html, base_kanban.html, base_form.html
   ========================================================= */

/* ---------- Panel de control (breadcrumb, buscador, vistas) ---------- */
const btnNuevo = href => `<a class="btn btn-new" href="${href}">${svg("plus", 16, 2.4)}<span>Nuevo</span></a>`;
function controlPanel({ title, crumbs, newHref, search = true, views = null, count = null, extra = "", newInTabs = false }) {
  const app = CURRENT_APP;
  return `<div class="control">
    <div class="crumbs">
      <button class="btn btn-outline btn-back" onclick="goBack()" title="Atrás">${svg("chevl", 16, 2.2)} Atrás</button>
      ${crumbs ? `<div class="path">${crumbs}</div>` : ""}
    </div>
    ${search ? `<div class="searchbar">${svg("search", 15)}<input id="q" placeholder="Buscar..." oninput="filterRows(this.value);this.parentNode.classList.toggle('has-q',!!this.value)"><button type="button" class="sb-clear" title="Limpiar búsqueda" aria-label="Limpiar búsqueda" onclick="const i=$('#q');i.value='';filterRows('');this.parentNode.classList.remove('has-q');i.focus()">✕</button></div>` : "<div></div>"}
    <div class="ctrl-right">
      ${count !== null ? `<span class="pager">1-${count} / ${count} <button class="btn btn-sm btn-outline">‹</button><button class="btn btn-sm btn-outline">›</button></span>` : ""}
      ${views ? `<div class="views">${views.map(([ic, href, on]) => `<button class="${on ? "on" : ""}" onclick="location.hash='${href}'" title="${ic}">${svg(ic, 16)}</button>`).join("")}</div>` : ""}
    </div>
  </div>
  <div class="page-head">${title ? `<h1>${title}</h1>` : `<span style="flex:1"></span>`}${extra}${newHref && !newInTabs ? btnNuevo(newHref) : ""}</div>`;
}
function goBack() {
  if (history.length > 1 && document.referrer.includes(location.host)) history.back();
  else location.href = "escritorio.html";
}
/* ---------- Select compacto con buscador (.ss) ---------- */
function ssRender({ id, label, value = "", options, onChange }) {
  const cur = options.find(o => o.value === value) || options[0];
  const isVal = cur && cur.value !== "" && cur.value !== "Todos";
  return `<div class="ss ${isVal ? "has-val" : ""}" id="${id}" data-val="${cur ? cur.value : ""}" data-cb="${onChange}">
    <button type="button" class="ss-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}" onclick="ssToggle(this)">
      <span class="ss-lbl">${cur ? cur.label : label}</span>
      <span class="ss-cnt">${cur && cur.count !== undefined ? cur.count : ""}</span>
      <span class="ss-chev" aria-hidden="true"></span>
    </button>
    <div class="ss-pop hidden" role="listbox">
      <div class="ss-search"><div class="ss-search-box">${svg("search", 14)}<input type="text" placeholder="Buscar ${label.toLowerCase()}..." autocomplete="off" oninput="ssFilter(this)" onkeydown="ssKey(event,this)"></div></div>
      <div class="ss-opts">
        ${options.map(o => `<button type="button" class="ss-opt ${o.value === (cur && cur.value) ? "on" : ""}" data-v="${o.value}" data-lbl="${o.label}" data-cnt="${o.count ?? ""}" onclick="ssPick(this)"><span>${o.label}</span>${o.count !== undefined ? `<small>${o.count}</small>` : ""}</button>`).join("")}
        <div class="ss-empty hidden">Sin coincidencias</div>
      </div>
    </div>
  </div>`;
}
function ssCloseAll(except = null) {
  $$(".ss.open").forEach(el => {
    if (el === except) return;
    el.classList.remove("open");
    $(".ss-pop", el)?.classList.add("hidden");
    $(".ss-btn", el)?.setAttribute("aria-expanded", "false");
  });
}
function ssToggle(btn) {
  const ss = btn.closest(".ss");
  const open = !ss.classList.contains("open");
  ssCloseAll(ss);
  ss.classList.toggle("open", open);
  const pop = $(".ss-pop", ss);
  pop.classList.toggle("hidden", !open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) {
    const inp = $(".ss-search input", ss);
    inp.value = "";
    ssFilter(inp);
    inp.focus();
  }
}
function ssFilter(inp) {
  const n = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = n(inp.value.trim());
  const box = inp.closest(".ss-pop");
  let vis = 0;
  $$(".ss-opt", box).forEach(o => {
    const show = !q || n(o.dataset.lbl).includes(q);
    o.classList.toggle("hidden", !show);
    if (show) vis++;
  });
  $(".ss-empty", box)?.classList.toggle("hidden", vis > 0);
}
function ssPick(opt) {
  const ss = opt.closest(".ss");
  const val = opt.dataset.v;
  ss.dataset.val = val;
  $(".ss-lbl", ss).textContent = opt.dataset.lbl;
  $(".ss-cnt", ss).textContent = opt.dataset.cnt;
  ss.classList.toggle("has-val", val !== "" && val !== "Todos");
  $$(".ss-opt", ss).forEach(o => o.classList.toggle("on", o === opt));
  ssCloseAll();
  const fn = window[ss.dataset.cb];
  if (typeof fn === "function") fn(val);
}
function ssKey(e, inp) {
  if (e.key === "Escape") { const b = $(".ss-btn", inp.closest(".ss")); ssCloseAll(); b?.focus(); }
  else if (e.key === "Enter") { e.preventDefault(); const first = $(".ss-opt:not(.hidden)", inp.closest(".ss-pop")); if (first) ssPick(first); }
}
document.addEventListener("click", e => { if (!e.target.closest(".ss")) ssCloseAll(); });

function filterRows() { applyListFilters(); }
function applyListFilters() {
  const n = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); /* sin distinguir tildes */
  const q = n(($("#q")?.value || "").trim());
  const fltE = $("#fltEstado"), fltO = $("#fltOrigen"), fltG = $("#fltGrupo");
  const st = fltE ? (fltE.dataset.val ?? fltE.value ?? "") : ($(".list-tabs button.on")?.dataset.st || "");
  const org = fltO ? (fltO.dataset.val ?? fltO.value ?? "") : "";
  const grp = fltG ? (fltG.dataset.val ?? fltG.value ?? "") : "";
  let vis = 0, total = 0;
  $$("[data-row]").forEach(r => {
    total++;
    const okQ = !q || n(r.textContent).includes(q);
    const okSt = !st || r.dataset.st === st;
    const okOrg = !org || r.dataset.org === org;
    const okGrp = !grp || r.dataset.grp === grp;
    const show = okQ && okSt && okOrg && okGrp;
    r.style.display = show ? "" : "none";
    if (show) vis++;
  });
  const pg = $("#listPagerTxt");
  if (pg) pg.textContent = `${vis ? `1-${vis}` : "0"} / ${total}`;
  updateBulkBar();
}
function toggleAllRows(master) {
  $$("tbody tr[data-row]").forEach(tr => {
    if (tr.style.display === "none") return;
    const cb = $(".row-chk", tr);
    if (cb) { cb.checked = master.checked; tr.classList.toggle("sel", master.checked); }
  });
  updateBulkBar();
}
function toggleRowChk(cb) {
  cb.closest("tr")?.classList.toggle("sel", cb.checked);
  updateBulkBar();
}
function clearSelection() {
  $$("tbody tr[data-row]").forEach(tr => {
    const cb = $(".row-chk", tr);
    if (cb) cb.checked = false;
    tr.classList.remove("sel");
  });
  updateBulkBar();
}
function updateBulkBar() {
  const rows = $$("tbody tr[data-row]");
  const visChks = rows.filter(tr => tr.style.display !== "none").map(tr => $(".row-chk", tr)).filter(Boolean);
  rows.filter(tr => tr.style.display === "none").forEach(tr => {
    const cb = $(".row-chk", tr);
    if (cb && cb.checked) { cb.checked = false; tr.classList.remove("sel"); }
  });
  const sel = visChks.filter(cb => cb.checked);
  const all = $("#chkAll");
  if (all) {
    all.checked = visChks.length > 0 && sel.length === visChks.length;
    all.indeterminate = sel.length > 0 && sel.length < visChks.length;
  }
  const bar = $("#bulkBar");
  if (bar) {
    bar.classList.toggle("hidden", sel.length === 0);
    const cnt = $("#bulkCnt");
    if (cnt) cnt.textContent = sel.length === 1 ? "1 seleccionado" : `${sel.length} seleccionados`;
  }
}
function bulkAction(act) {
  const n = $$("tbody tr[data-row] .row-chk:checked").length;
  if (!n) return;
  if (act === "export") {
    toast(`Exportando ${n} registro${n > 1 ? "s" : ""} a CSV...`);
    clearSelection();
    return;
  }
  if (act === "archive") {
    modal("Archivar registros", `<div class="alert alert-warn">${svg("alert", 16)} Se archivarán <b>${n} registro${n > 1 ? "s" : ""}</b>. No se eliminan y pueden reactivarse desde el historial.</div>`,
      `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="closeModal();clearSelection();toast('${n} registro${n > 1 ? "s archivados" : " archivado"}')">Archivar</button>`);
  }
}
function viewSwitch(ds, on) {
  const d = DATA[ds]; if (!d.kanbanCols) return null;
  const a = CURRENT_APP.key;
  return [["list", `${a}/list:${ds}`, on === "list"], ["kanban", `${a}/kanban:${ds}`, on === "kanban"]];
}

/* ---------- Vista de lista ---------- */
function viewList(ds) {
  const d = DATA[ds]; const a = CURRENT_APP.key;
  const cell = (c, v) => (c === "Origen" ? origen(v, true) : BADGE_COLS.includes(c) ? badge(v) : v);
  const main = Math.max(0, d.cols.findIndex(c => ["Paciente", "Nombre", "Profesional", "Rol", "Sede", "Lista", "Campo", "Aseguradora", "Usuario", "Razón social"].includes(c)));
  const isPerson = c => ["Paciente", "Nombre", "Usuario"].includes(c);
  const si = d.cols.indexOf(d.state);
  const oi = d.cols.indexOf("Origen");
  const gi = d.group ? d.cols.indexOf(d.group) : -1;
  const hide = new Set(d.listHide || []);
  const visCols = d.cols.map((c, j) => [c, j]).filter(([c]) => !hide.has(c));
  const rows = d.rows.map((r, i) => `<tr data-row data-st="${si >= 0 ? r[si] : ""}" data-org="${oi >= 0 ? r[oi] : ""}" data-grp="${gi >= 0 ? r[gi] : ""}" onclick="location.hash='${a}/form:${ds}:${i}'">
      <td onclick="event.stopPropagation()"><input type="checkbox" class="row-chk" aria-label="Seleccionar fila" onchange="toggleRowChk(this)"></td>
      ${visCols.map(([c, j]) => `<td>${j === main ? (isPerson(c) ? `<span class="who"><span class="av">${initials(r[j])}</span><b>${r[j]}</b></span>` : `<b>${cell(c, r[j])}</b>`) : cell(c, r[j])}</td>`).join("")}</tr>`).join("");
  const states = si < 0 ? [] : [...new Set(d.rows.map(r => r[si]))];
  const origenes = oi < 0 ? [] : [...new Set(d.rows.map(r => r[oi]))];
  const grupos = gi < 0 ? [] : [...new Set(d.rows.map(r => r[gi]))];
  const useSelectFilters = ["llegadas", "pacientes", "portal_accesos"].includes(ds);
  let filterBar = "";
  if (useSelectFilters) {
    const estSel = states.length > 1
      ? ssRender({ id: "fltEstado", label: "Estado", value: "", onChange: "applyListFilters",
          options: [{ value: "", label: "Todos los estados", count: d.rows.length }, ...states.map(st => ({ value: st, label: st, count: d.rows.filter(r => r[si] === st).length }))] })
      : "";
    const orgSel = origenes.length > 1
      ? ssRender({ id: "fltOrigen", label: "Origen", value: "", onChange: "applyListFilters",
          options: [{ value: "", label: "Todos los orígenes", count: d.rows.length }, ...origenes.map(o => ({ value: o, label: (ORIGEN[o] && ORIGEN[o].txt) || o, count: d.rows.filter(r => r[oi] === o).length }))] })
      : "";
    const grpAll = { "Sede": "Todas las sedes", "Categoría": "Todas las categorías" }[d.group] || `Todos (${d.group})`;
    const grpSel = grupos.length > 1
      ? ssRender({ id: "fltGrupo", label: d.group, value: "", onChange: "applyListFilters",
          options: [{ value: "", label: grpAll, count: d.rows.length }, ...grupos.map(g => ({ value: g, label: g, count: d.rows.filter(r => r[gi] === g).length }))] })
      : "";
    if (estSel || orgSel || grpSel) {
      filterBar = `<div class="flt-bar"><div class="flt-sel">${estSel}${orgSel}${grpSel}</div><div class="flt-act">${d.noNew ? "" : btnNuevo(`#${a}/form:${ds}:new`)}</div></div>`;
    }
  } else if (states.length > 1) {
    filterBar = `<div class="rec-tabs list-tabs"><button class="on" data-st="" onclick="stateTab(this,'')">Todos <span>${d.rows.length}</span></button>${states.map(st =>
      `<button data-st="${st}" onclick="stateTab(this,'${st}')">${st} <span>${d.rows.filter(r => r[si] === st).length}</span></button>`).join("")}${d.noNew ? "" : btnNuevo(`#${a}/form:${ds}:new`)}</div>`;
  }
  $("#view").innerHTML = controlPanel({ title: d.title, newHref: d.noNew ? null : `#${a}/form:${ds}:new`, newInTabs: !!filterBar, views: viewSwitch(ds, "list") }) + `
    <div class="content">${filterBar}<div class="tbl-bar">
      <div class="bulk-bar hidden" id="bulkBar"><span class="bulk-cnt" id="bulkCnt">0 seleccionados</span><button type="button" class="btn btn-g" onclick="bulkAction('export')">Exportar</button><button type="button" class="btn btn-g" onclick="bulkAction('archive')">Archivar</button><button type="button" class="bulk-clear" onclick="clearSelection()">Limpiar</button></div>
      <span class="pager" title="Paginación de la tabla"><span id="listPagerTxt">${d.rows.length ? `1-${d.rows.length}` : "0"} / ${d.rows.length}</span> <button class="btn btn-sm btn-outline" title="Página anterior">‹</button><button class="btn btn-sm btn-outline" title="Página siguiente">›</button></span></div><div class="card" style="overflow:auto">
      <table class="list"><thead><tr><th style="width:34px"><input type="checkbox" id="chkAll" title="Seleccionar todos los visibles" aria-label="Seleccionar todos" onchange="toggleAllRows(this)"></th>${visCols.map(([c]) => `<th>${c}</th>`).join("")}</tr></thead>
      <tbody>${rows}</tbody></table></div>
      <p class="muted small" style="margin-top:10px">Los registros no se eliminan: se archivan y pueden reactivarse. Toda acción queda en la bitácora.</p>
    </div>`;
}

function stateTab(btn, st) {
  btn.parentNode.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === btn));
  applyListFilters();
}

/* ---------- Vista kanban ---------- */
function viewKanban(ds) {
  const d = DATA[ds]; const a = CURRENT_APP.key;
  const si = d.cols.indexOf(d.state);
  // Columnas del tablero: las definidas, o los estados presentes en los datos
  const kcols = d.kanbanCols || [...new Set(d.rows.map(r => r[si]))];
  const borders = { "s-brand": "var(--brand)", "s-ok": "var(--ok)", "s-info": "var(--info)", "s-warn": "var(--warn)", "s-bad": "var(--bad)", "s-gray": "#94a3b8" };
  $("#view").innerHTML = controlPanel({ title: d.title, newHref: d.noNew ? null : `#${a}/form:${ds}:new`, count: d.rows.length, views: viewSwitch(ds, "kanban") }) + `
    <div class="content"><div class="kanban">
      ${kcols.map(col => {
        const items = d.rows.map((r, i) => [r, i]).filter(([r]) => r[si] === col);
        return `<div class="k-col"><h4>${col}<span class="muted">${items.length}</span></h4>
          ${items.map(([r, i]) => `<div class="k-card" data-row style="border-left-color:${borders[STATE_CLASS[col]] || "var(--brand)"}" onclick="location.hash='${a}/form:${ds}:${i}'">
            <b>${r[2]}</b><div class="muted small">${r[3]}</div>
            <div class="k-meta"><span>${r[0]} · ${r[1]}</span>${badge(col)}</div></div>`).join("")}
        </div>`;
      }).join("")}
    </div></div>`;
}

/* ---------- Vista de formulario (estilo Odoo) ---------- */
function viewForm(ds, id) {
  const d = DATA[ds]; const a = CURRENT_APP.key;
  const isNew = id === "new";
  const r = isNew ? d.cols.map(() => "") : d.rows[+id];
  const si = d.state ? d.cols.indexOf(d.state) : -1;
  const cur = si >= 0 ? (isNew ? (d.flow ? d.flow[0] : "Activo") : r[si]) : null;
  const flow = d.flow || (cur ? [cur] : []);
  const ci = flow.indexOf(cur);
  const status = flow.length ? `<div class="statusbar">${flow.map((f, i) => `<span class="${f === cur ? "on" : i < ci ? "done" : ""}">${f}</span>`).join("")}${ci < 0 && cur ? `<span class="on" style="background:var(--gray)">${cur}</span>` : ""}</div>` : "";
  const title = isNew ? `Nuevo · ${d.model}` : (r[1] && isNaN(r[1].replace(/[\/:]/g, "")) ? r[1] : r[0]);
  const ti = !isNew && r[1] && isNaN(r[1].replace(/[\/:]/g, "")) ? 1 : -1; // campo usado como título: no se repite en un recuadro
  const fields = d.cols.map((c, i) => i === si || i === 0 || i === ti ? "" :
    fieldBox(c, isNew ? `<input placeholder="${c}">` : `<span class="fvv">${r[i]}</span>`, isNew)).join("");
  const isPac = ds === "pacientes";
  const formIcon = isPac ? "persona" : ds === "portal_accesos" ? "portal_acceso" : "list";

  $("#view").innerHTML = controlPanel({ title: isNew ? "" : `<span class="rec-code">${svg(formIcon, 18)}${r[0]}</span>`, crumbs: `<a href="#${a}/list:${ds}">${d.title}</a>`, search: false,
      count: null, extra: `<div class="form-acts">
          <button class="btn btn-g solid" onclick="toast('${d.model} guardado')">Guardar</button>
          <a class="btn btn-g" href="#${a}/list:${ds}">Descartar</a>
          
          <button class="btn btn-g" onclick="toast('Generando PDF...')">${svg("print", 14)} Imprimir</button>
          ${d.flow && ci >= 0 && ci < flow.length - 1 ? `<button class="btn btn-g" onclick="toast('Estado cambiado a: ${flow[ci + 1]}')">Pasar a «${flow[ci + 1]}»</button>` : ""}
          ${!isNew ? `<button class="btn btn-g" onclick="anular('${d.model}')">Anular / Archivar</button>` : ""}</div>` }) + `
    <div class="content">
      <div class="form-layout">
        <div class="sheet">
          ${isPac && !isNew ? `<div class="sheet-top"><div class="alert alert-bad">${svg("alert", 16)} <b>Alergias:</b>&nbsp;Penicilina · AINEs</div></div>` : ""}
          <div class="rec-name">
            <span class="rn-ic">${svg(formIcon, 22)}</span>
            <div><div class="rn-lbl">${d.model}</div><h2>${title}</h2></div>
            ${status}
          </div>
          <div class="fields">${fields}${isPac ? pacDatos(isNew) : ""}</div>
          ${formTabs(isPac ? pacTabs(isNew) : ds === "triaje" ? triajeTabs(r, isNew) : genTabs(d, isNew))}
        </div>
        <div class="chatter">
          <h4>Bitácora</h4>
          ${isNew ? `<div class="muted small">El registro se creará al guardar.</div>` : `
          <div class="log"><span class="avatar">VR</span><div><b>Dra. Valeria Ríos</b> <span class="muted small">· hoy 09:12</span><div>Consultó el registro.</div></div></div>
          <div class="log"><span class="avatar">RS</span><div><b>Rocío Salazar</b> <span class="muted small">· hoy 08:55</span><div>Estado → ${cur ? badge(cur) : "actualizado"}</div></div></div>
          <div class="log"><span class="avatar">AD</span><div><b>Administrador</b> <span class="muted small">· 12/11/2026</span><div>Registro creado.</div></div></div>`}
        </div>
      </div>
    </div>`;
  if ($("#pas")) vitales();
}
/* ---------- Pestañas de formulario ---------- */
function formTabs(tabs) {
  return `<div class="tabs">${tabs.map(([t], i) => `<button class="${i === 0 ? "on" : ""}" onclick="showTab(this,${i})">${t}</button>`).join("")}</div>
    ${tabs.map(([, html], i) => `<div class="tab-pane ${i ? "hidden" : ""}" data-pane="${i}">${html}</div>`).join("")}`;
}
function showTab(b, i) {
  const sheet = b.closest(".sheet");
  $$(".tabs button", sheet).forEach(x => x.classList.remove("on")); b.classList.add("on");
  $$(".tab-pane", sheet).forEach(p => p.classList.toggle("hidden", p.dataset.pane != i));
}
/* Texto de ayuda por campo (se muestra al crear o editar) */
const AYUDA = {
  "N.º HC": "Se asigna automáticamente al guardar.", "Paciente": "Nombres y apellidos completos, tal como figuran en el CI.", "Nombre": "Nombre completo.",
  "CI": "Número y extensión. Ej.: 6254871 LP", "Edad": "Se calcula con la fecha de nacimiento.", "Sexo": "Sexo registrado en el documento.",
  "Teléfono": "Celular de 8 dígitos; se usa para avisos por SMS y WhatsApp.", "Tipo de paciente": "Particular, asegurado o convenio. Define la cobertura del cobro.",
  "Sede": "Sede donde se registra.", "Fecha de nacimiento": "Formato dd/mm/aaaa.", "Tipo de documento": "Documento con el que se identifica.",
  "Estado civil": "Opcional.", "Grupo sanguíneo": "Solo si fue confirmado por laboratorio.", "Ocupación": "Opcional; útil para riesgos laborales.",
  "Lugar de nacimiento": "Ciudad y país.", "Correo": "Para enviar resultados y comprobantes.", "Dirección": "Zona, calle y número.",
  "Fecha": "Formato dd/mm/aaaa.", "Profesional": "Responsable de la atención.", "Especialidad": "Especialidad del servicio.", "Código": "Identificador único; no se puede repetir.",
  "Precio (Bs)": "Precio en bolivianos, con dos decimales.", "Motivo": "Describa brevemente el motivo.", "Solicitante": "Médico que solicita.", "Exámenes": "Separe varios exámenes con comas.",
};
const fieldBox = (label, control, isNew) => `<div class="field"><label class="fl">${label}</label><div class="fc">${control}</div>${isNew && AYUDA[label] ? `<small class="fh">${AYUDA[label]}</small>` : ""}</div>`;
const fv = (isNew, label, value, input) => fieldBox(label, isNew ? (input || `<input placeholder="${label}">`) : `<span class="fvv">${value}</span>`, isNew);
/* Datos personales del paciente: van en el formulario principal (no se repiten en pestañas) */
const pacDatos = n => `
      ${fv(n, "Fecha de nacimiento", "14/03/1992 (34 años)", '<input type="date">')}
      ${fv(n, "Tipo de documento", "Cédula de identidad", "<select><option>Cédula de identidad</option><option>Pasaporte</option></select>")}
      ${fv(n, "Estado civil", "Casada")}
      ${fv(n, "Grupo sanguíneo", "O Rh+", "<select><option>O Rh+</option><option>A Rh+</option><option>B Rh+</option><option>AB Rh+</option><option>O Rh−</option></select>")}
      ${fv(n, "Ocupación", "Contadora")}
      ${fv(n, "Lugar de nacimiento", "La Paz, Bolivia")}
      ${fv(n, "Acceso al portal", badge("Activo"), "<span>—</span>")}
      ${fv(n, "Origen del registro", "Sistema LIS", "<span>Sistema LIS</span>")}`;
function pacTabs(n) {
  return [
    ["Contacto y emergencia", `<div class="fields">
      ${fv(n, "Teléfono fijo", "2-2412233")}
      ${fv(n, "Correo", "maria.lopez@correo.com")}${fv(n, "Dirección", "Calle Sagárnaga 233, Zona Central, La Paz")}
      ${fv(n, "Contacto de emergencia", "Jorge López (esposo)")}${fv(n, "Teléfono de emergencia", "71234567")}
      ${fv(n, "Preferencia de aviso", "WhatsApp y correo")}${fv(n, "Idioma", "Español")}</div>`],
    ["Seguro", `<div class="fields">
      ${fv(n, "Aseguradora", "BISA Seguros (convenio empresa)")}
      ${fv(n, "N.º de afiliación", "BS-2026-004512")}${fv(n, "Titular", "Jorge López Arce")}
      ${fv(n, "Cobertura", "80% consulta · 70% laboratorio")}${fv(n, "Vigencia", "01/01/2026 – 31/12/2026")}</div>
      ${n ? "" : `<div class="alert alert-warn" style="margin-top:12px">${svg("alert", 16)} La póliza vence en 2 días. Solicite la renovación al paciente.</div>`}`],
    ["Antecedentes", n ? `<textarea placeholder="Antecedentes personales, familiares y hábitos"></textarea>` : `
      <div class="alert alert-bad">${svg("alert", 16)} <b>Alergias:</b>&nbsp;Penicilina (urticaria) · AINEs (broncoespasmo)</div>
      <div class="fields">
        ${fv(n, "Personales", "Hipertensión arterial (2019)")}${fv(n, "Quirúrgicos", "Apendicectomía (2010)")}
        ${fv(n, "Familiares", "Madre con diabetes tipo 2")}${fv(n, "Hábitos", "No fuma · actividad física 2 veces/semana")}
        ${fv(n, "Medicación actual", "Losartán 50 mg c/24 h")}${fv(n, "Vacunas", "Influenza 2026 · COVID-19 refuerzo")}
        ${fv(n, "Gineco-obstétricos", "G2 P2 A0 C0")}${fv(n, "Última actualización", "29/12/2026 · Dra. Valeria Ríos")}</div>`],
    ["Historial", n ? `<div class="empty">El historial aparecerá después de la primera atención.</div>` : `
      <table class="list"><thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Profesional</th><th>Estado</th></tr></thead><tbody>
        <tr><td>29/12/2026</td><td>Consulta</td><td>Medicina general · I10 Hipertensión esencial</td><td>Dra. Valeria Ríos</td><td>${badge("Cerrada")}</td></tr>
        <tr><td>29/12/2026</td><td>Receta</td><td>RX-2026-0981 · Losartán 50 mg</td><td>Dra. Valeria Ríos</td><td>${badge("Emitida")}</td></tr>
        <tr><td>28/12/2026</td><td>Laboratorio</td><td>LAB-5510 · Creatinina, Electrolitos</td><td>Téc. Luis Apaza</td><td>${badge("Con resultado")}</td></tr>
        <tr><td>28/12/2026</td><td>Imagen</td><td>IMG-1195 · Ecografía abdominal</td><td>Dr. Hugo Salinas</td><td>${badge("Realizado")}</td></tr>
        <tr><td>29/12/2026</td><td>Pago</td><td>CMP-020114 · Bs 120.00</td><td>Jorge Mamani</td><td>${badge("Pagada")}</td></tr>
        <tr><td>20/10/2026</td><td>Consulta</td><td>Control de presión arterial</td><td>Dra. Valeria Ríos</td><td>${badge("Cerrada")}</td></tr>
      </tbody></table>`],
  ];
}
function genTabs(d, n) {
  return [
    ["Detalle", `<div class="fields">
      ${fv(n, "Sede", "Sede Central")}${fv(n, "Responsable", "Rocío Salazar")}
      ${fv(n, "Creado", "12/11/2026 10:24")}${fv(n, "Última modificación", "29/12/2026 08:55")}</div>`],
    ["Notas internas", `<textarea placeholder="Notas u observaciones...">${n ? "" : "Paciente solicita aviso por WhatsApp. Verificar cobertura antes de atender."}</textarea>`],
    ["Adjuntos", n ? `<div class="empty">Sin adjuntos</div>` : `
      ${[["Orden firmada.pdf", "184 KB"], ["Carnet de seguro.jpg", "620 KB"]].map(([f, sz]) => `<div class="log" style="justify-content:space-between"><span>📄 ${f} <span class="muted small">· ${sz}</span></span><button class="btn btn-info btn-sm" onclick="toast('Abriendo ${f}')">Ver</button></div>`).join("")}
      <button class="btn btn-outline btn-sm" style="margin-top:10px" onclick="toast('Seleccione un archivo')">+ Adjuntar archivo</button>`],
  ];
}
function anular(model) {
  modal(`Anular ${model.toLowerCase()}`, `<div class="alert alert-warn">${svg("alert", 16)} El registro no se borra: queda anulado y visible en el historial.</div>
    <label class="req">Motivo</label><textarea placeholder="Indique el motivo (obligatorio)"></textarea>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-danger" onclick="closeModal();toast('Registro anulado. Motivo guardado en bitácora.')">Anular</button>`);
}

/* Cabecera clínica del paciente (consulta, telemedicina, caja) */
const ptBanner = (n = "Juan Carlos Pérez Mamani", hc = "HC-000125", edad = "52 años · M", seguro = "Asegurado · CNS", alergia = "Penicilina") => `
  <div class="pt-banner">
    <span class="avatar">${initials(n)}</span>
    <div style="min-width:200px"><b style="font-size:16px">${n}</b><div class="muted small">${hc} · CI 4789563 LP</div></div>
    <div class="kv">Edad / sexo<b>${edad}</b></div>
    <div class="kv">Tipo de paciente<b>${seguro}</b></div>
    <div class="kv">Grupo sanguíneo<b>O Rh+</b></div>
    ${alergia ? `<span class="badge s-bad" style="margin-left:auto">⚠ Alergia: ${alergia}</span>` : `<span class="badge s-gray" style="margin-left:auto">Sin alergias conocidas</span>`}
  </div>`;
