/* =========================================================
   M6 · Telemedicina
   Videoconsulta y configuración de la sala virtual.
   ========================================================= */

Object.assign(CUSTOM, {
  /* ---- M6 Videoconsulta ---- */
  video() {
    $("#view").innerHTML = controlPanel({ title: "Sala de videoconsulta", crumbs: `<a href="#tele/list:teleconsultas">Citas virtuales</a>`, search: false,
        extra: `<span class="badge s-brand">En curso · 04:12</span>` }) + `
      <div class="content">${ptBanner("Roberto Choque Condori", "HC-000129", "45 años · M", "Asegurado · CNS", "")}
        <div class="form-layout">
          <div class="video"><div style="text-align:center"><div class="avatar" style="width:90px;height:90px;font-size:30px;margin:0 auto 10px">RC</div>Roberto Choque Condori<div class="small">Conexión estable · 720p</div></div>
            <div class="self">Dr. M. Antezana</div>
            <div class="ctrls"><button title="Micrófono">🎙</button><button title="Cámara">📷</button><button title="Compartir">🖥</button><button class="end" title="Finalizar" onclick="toast('Videoconsulta finalizada · registrada en la HCE')">✕</button></div></div>
          <div class="chatter"><h4>Notas de la consulta</h4>
            <label style="margin-top:0">Motivo</label><input value="Control de resultados de laboratorio">
            <label>Evolución</label><textarea style="min-height:110px">Paciente refiere mejoría. Resultados dentro de rangos.</textarea>
            <label>Diagnóstico CIE-10</label><input value="E11.9 Diabetes mellitus tipo 2">
            <div style="display:flex;gap:8px;margin-top:12px"><button class="btn btn-success btn-block" onclick="firmar()">Firmar y cerrar</button></div>
            <p class="muted small">Pago en línea: ${badge("Pagada")} · TX-77812</p></div>
        </div></div>`;
  },
  tele_config() {
    $("#view").innerHTML = controlPanel({ title: "Ajustes de telemedicina", search: false }) + `
      <div class="content" style="max-width:760px"><div class="sheet"><h2>Telemedicina</h2>
        <label>Servicio de videollamada</label><select><option>Jitsi (servidor propio)</option><option>Zoom API</option><option>Google Meet</option></select>
        <div class="grid g2"><div><label>Enviar enlace al paciente</label><select><option>24 h antes y 15 min antes</option><option>Solo 1 h antes</option></select></div>
        <div><label>Cobro</label><select><option>Pago en línea obligatorio antes de la cita</option><option>Pago posterior en caja</option></select></div></div>
        <label>Mensaje de bienvenida</label><textarea>Bienvenido a su consulta virtual. Por favor tenga a mano sus estudios.</textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn btn-neutral">Cancelar</button><button class="btn btn-success" onclick="toast('Ajustes guardados')">Guardar</button></div></div></div>`;
  },
});
