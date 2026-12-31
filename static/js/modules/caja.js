/* =========================================================
   M9 · Caja y facturación
   Registro de pagos y apertura / cierre de caja.
   ========================================================= */

Object.assign(CUSTOM, {
  /* ---- M9 Registrar pago ---- */
  cobro() {
    $("#view").innerHTML = controlPanel({ title: "Registrar pago", crumbs: `<a href="#caja/list:cuentas">Cuentas por cobrar</a>`, search: false,
        extra: `<span class="badge s-ok">Caja abierta · J. Mamani · 07:30</span>` }) + `
      <div class="content" style="max-width:1100px">${ptBanner("Ana Lucía Torres Quispe", "HC-000126", "27 años · F", "Particular", "")}
        <div class="form-layout">
          <div class="sheet"><h3 style="margin:0 0 6px">Conceptos pendientes</h3>
            <table class="list"><thead><tr><th></th><th>Origen</th><th>Concepto</th><th>Monto (Bs)</th><th>Estado</th></tr></thead><tbody>
              <tr><td><input type="checkbox" checked onchange="sumCobro()" data-m="145"></td><td>LAB-5522</td><td>Hemograma, Glucosa, EGO</td><td>145.00</td><td>${badge("Pendiente")}</td></tr>
              <tr><td><input type="checkbox" checked onchange="sumCobro()" data-m="250"></td><td>IMG-1202</td><td>Ecografía obstétrica</td><td>250.00</td><td>${badge("Pendiente")}</td></tr></tbody></table>
            <div class="grid g2" style="margin-top:6px">
              <div><label class="req">Forma de pago</label><select><option>Efectivo</option><option>QR Simple</option><option>Tarjeta de débito/crédito</option><option>Transferencia</option></select></div>
              <div><label>Monto recibido (Bs)</label><input type="number" id="recibido" value="400" oninput="sumCobro()"></div>
              <div><label class="req">NIT / CI</label><input value="8521473"></div>
              <div><label class="req">Razón social</label><input value="Torres Quispe Ana"></div></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
              <button class="btn btn-neutral">Limpiar</button>
              <button class="btn btn-warn" onclick="exonerar()">Exonerar</button>
              <button class="btn btn-success" onclick="toast('Comprobante CMP-020117 emitido · Factura enviada a Impuestos Nacionales')">Cobrar y emitir comprobante</button></div></div>
          <div class="chatter"><h4>Resumen</h4>
            <div class="log" style="justify-content:space-between"><span class="muted">Total a cobrar</span><b id="tot" style="font-size:20px">Bs 395.00</b></div>
            <div class="log" style="justify-content:space-between"><span class="muted">Recibido</span><span id="rec">Bs 400.00</span></div>
            <div class="log" style="justify-content:space-between"><span class="muted">Cambio</span><b id="cam" style="color:var(--ok)">Bs 5.00</b></div>
            <p class="muted small">El comprobante se emite al registrar el pago y la factura electrónica se envía automáticamente.</p></div>
        </div></div>`;
  },
  /* ---- M9 Apertura y cierre de caja ---- */
  caja_turno() {
    $("#view").innerHTML = controlPanel({ title: "Apertura y cierre de caja", search: false }) + `
      <div class="content" style="max-width:1100px">
        <div class="grid g4" style="margin-bottom:14px">
          ${[["Fondo inicial", "Bs 200.00"], ["Efectivo", "Bs 120.00"], ["QR / Tarjeta", "Bs 340.00"], ["Total del turno", "Bs 460.00"]].map(([l, v]) => `<div class="card card-pad kpi"><div class="lbl">${l}</div><div class="val">${v}</div></div>`).join("")}</div>
        <div class="form-layout"><div class="sheet"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Turno mañana · Caja 1</h2>${badge("Abierta")}</div>
          <div class="muted">Abierta por Jorge Mamani · 29/12/2026 07:30 · Sede Central</div>
          <h3 style="margin-top:20px">Arqueo de cierre</h3>
          <div class="grid g3">${["Billetes Bs 200", "Billetes Bs 100", "Billetes Bs 50", "Billetes Bs 20", "Billetes Bs 10", "Monedas"].map(x => `<div><label>${x}</label><input type="number" value="0"></div>`).join("")}</div>
          <div class="alert alert-warn" style="margin-top:14px">${svg("alert", 16)} Diferencia de arqueo: Bs 0.00 · complete el conteo para cerrar.</div>
          <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn btn-info" onclick="toast('Imprimiendo resumen de turno')">${svg("print", 14)} Imprimir resumen</button><button class="btn btn-primary" onclick="toast('Caja cerrada · reporte enviado al supervisor')">Cerrar caja</button></div></div>
          <div class="chatter"><h4>Movimientos del turno</h4>${DATA.comprobantes.rows.slice(0, 3).map(r => `<div class="log" style="justify-content:space-between"><div>${r[0]}<div class="muted small">${r[4]} · ${r[2]}</div></div><b>${r[5]}</b></div>`).join("")}</div></div></div>`;
  },
});

function sumCobro() {
  const tot = $$("[data-m]").filter(c => c.checked).reduce((a, c) => a + +c.dataset.m, 0);
  const rec = +$("#recibido").value || 0;
  $("#tot").textContent = `Bs ${tot.toFixed(2)}`; $("#rec").textContent = `Bs ${rec.toFixed(2)}`;
  const c = rec - tot; $("#cam").textContent = `Bs ${c.toFixed(2)}`; $("#cam").style.color = c < 0 ? "var(--bad)" : "var(--ok)";
}
function exonerar() {
  modal("Exonerar cobro", `<div class="alert alert-warn">${svg("alert", 16)} La exoneración requiere autorización registrada.</div>
    <label class="req">Autorizado por</label><select><option>Dirección médica</option><option>Trabajo social</option></select><label class="req">Motivo</label><textarea></textarea>`,
    `<button class="btn btn-neutral" onclick="closeModal()">Cancelar</button><button class="btn btn-warn" onclick="closeModal();toast('Cobro exonerado')">Exonerar</button>`);
}
