/* =========================================================
   M1 · Usuarios, seguridad y ajustes
   Matriz de permisos por rol y datos de la institución.
   ========================================================= */

Object.assign(CUSTOM, {
  /* ---- M1 Matriz de permisos ---- */
  permisos() {
    const cls = v => v === "Total" ? "s-ok" : v === "—" ? "s-gray" : v.startsWith("Ver") || v === "Imprimir" ? "s-info" : v === "Supervisa" || v === "Configura" ? "s-warn" : "s-brand";
    $("#view").innerHTML = controlPanel({ title: "Matriz de permisos", crumbs: "Roles", search: false,
        extra: `<button class="btn btn-success btn-sm" onclick="toast('Matriz guardada · cambio en bitácora')">Guardar</button>` }) + `
      <div class="content"><div class="card" style="overflow:auto"><table class="list matrix"><thead><tr><th>Módulo</th>${PERMISOS.cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>
        ${PERMISOS.rows.map(r => `<tr><td><b>${r[0]}</b></td>${r.slice(1).map(v => `<td><span class="badge ${cls(v)}" onclick="toast('Editar nivel de acceso: ${v}')">${v}</span></td>`).join("")}</tr>`).join("")}
      </tbody></table></div>
      <p class="muted small" style="margin-top:10px">Total: ver, crear, editar y archivar · Perfil: solo sus datos · Usar: elegir de listas · Propio: solo su agenda · —: sin acceso. El Administrador no ve el contenido de las historias clínicas.</p></div>`;
  },
  /* ---- M1 Datos de la institución ---- */
  institucion() {
    $("#view").innerHTML = controlPanel({ title: "Datos de la institución", search: false }) + `
      <div class="content" style="max-width:900px"><div class="sheet">
        <div style="display:flex;gap:16px;align-items:center"><div class="app-icon" style="background:${C.brand};width:64px;height:64px;font-weight:800;font-size:26px">Q</div><div><h2>QQ Medical</h2><div class="muted">Logotipo usado en comprobantes, recetas e informes</div></div></div>
        <div class="grid g2" style="margin-top:8px">
          <div><label class="req">Razón social</label><input value="QQ Medical S.R.L."></div><div><label class="req">NIT</label><input value="1023456789"></div>
          <div><label>Teléfono</label><input value="2-2441122"></div><div><label>Correo</label><input value="contacto@qqmedical.bo"></div>
          <div><label>Moneda</label><select><option>BOB — Boliviano</option></select></div><div><label>Zona horaria</label><select><option>America/La_Paz</option></select></div>
          <div><label>Cierre de sesión por inactividad</label><select><option>15 minutos</option><option>30 minutos</option></select></div><div><label>Bloqueo tras intentos fallidos</label><select><option>5 intentos</option><option>3 intentos</option></select></div></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button class="btn btn-neutral">Cancelar</button><button class="btn btn-success" onclick="toast('Datos guardados')">Guardar</button></div></div></div>`;
  },
});
