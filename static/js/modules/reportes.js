/* =========================================================
   M10 · Reportes
   Indicadores y reportes de gestión.
   ========================================================= */

Object.assign(CUSTOM, {
  /* ---- M10 Reportes ---- */
  reportes() {
    const meses = [["Jul", 58], ["Ago", 64], ["Sep", 61], ["Oct", 72], ["Nov", 78], ["Dic", 86]];
    const dx = [["I10 Hipertensión", 86], ["J06.9 IRA superior", 72], ["E11.9 Diabetes tipo 2", 55], ["Z34.9 Control embarazo", 40], ["R07.4 Dolor torácico", 22]];
    $("#view").innerHTML = controlPanel({ title: "Resumen general", search: false,
        extra: `<button class="btn btn-info btn-sm" onclick="toast('Exportando a Excel...')">Exportar Excel</button><button class="btn btn-info btn-sm" onclick="toast('Exportando a PDF...')">PDF</button>` }) + `
      <div class="content">
        <div class="card card-pad" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:14px">
          <div><label style="margin-top:0">Desde</label><input type="date" value="2026-12-01"></div><div><label style="margin-top:0">Hasta</label><input type="date" value="2026-12-29"></div>
          <div><label style="margin-top:0">Sede</label><select><option>Todas</option>${SEDES.map(x => `<option>${x}</option>`).join("")}</select></div>
          <div><label style="margin-top:0">Especialidad</label><select><option>Todas</option></select></div>
          <button class="btn btn-primary">Filtrar</button></div>
        <div class="grid g4">
          ${[["Atenciones", "1,248", "▲ 9% vs nov.", "var(--ok)"], ["Ausentismo", "7.4%", "▼ 1.2 pts", "var(--ok)"], ["Espera promedio", "14 min", "▲ 2 min", "var(--warn)"], ["Ingresos", "Bs 186,420", "▲ 12%", "var(--ok)"]]
            .map(([l, v, d, c]) => `<div class="card card-pad kpi"><div class="lbl">${l}</div><div class="val">${v}</div><div class="dl" style="color:${c}">${d}</div></div>`).join("")}</div>
        <div class="grid g2" style="margin-top:14px">
          <div class="card card-pad"><h3>Producción clínica (atenciones por mes)</h3><div class="bars">${meses.map(([m, v]) => `<div style="height:${v}%;background:var(--brand)" title="${v * 15}"><i>${m}</i></div>`).join("")}</div></div>
          <div class="card card-pad"><h3>Diagnósticos más frecuentes</h3>${dx.map(([n, v]) => `<div class="hbar"><span>${n}</span><div class="track"><div style="width:${v}%;background:var(--brand-2)"></div></div><b>${v}</b></div>`).join("")}</div>
          <div class="card card-pad"><h3>Citas por estado</h3>${[["Atendida", 82, "var(--ok)"], ["No asistió", 7, "var(--bad)"], ["Cancelada", 6, "var(--gray)"], ["Reprogramada", 5, "var(--warn)"]].map(([n, v, c]) => `<div class="hbar"><span>${n}</span><div class="track"><div style="width:${v}%;background:${c}"></div></div><b>${v}%</b></div>`).join("")}</div>
          <div class="card card-pad"><h3>Ingresos por concepto</h3>${[["Consultas", 64], ["Laboratorio", 21], ["Imagenología", 11], ["Telemedicina", 4]].map(([n, v]) => `<div class="hbar"><span>${n}</span><div class="track"><div style="width:${v}%;background:var(--ok)"></div></div><b>${v}%</b></div>`).join("")}</div>
        </div></div>`;
  },
});
