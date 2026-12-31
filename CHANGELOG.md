# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y numeración `vMAYOR.MENOR.PARCHE`.
Cada versión publicada como **Release** en GitHub pasa a producción (ver `docs/DESPLIEGUE.md`).

## [Sin publicar]

### Agregado
- Despliegue automático con Cloudflare Pages: `main` → demo, `produccion` → producción.
- Automatización `.github/workflows/release-produccion.yml`: al publicar un Release, la versión pasa a producción.
- El pie del menú lateral indica el ambiente (*Ambiente de pruebas* o *Producción*).
- Guía `docs/DESPLIEGUE.md` y este registro de cambios.

## [1.0.0] — 2026-12-31

### Agregado
- Prototipo navegable de los módulos M1–M10: login con verificación en dos pasos, escritorio por rol, Pacientes, Recepción (pacientes del día, admisión, nueva atención, ticket y turnos), Agenda por profesional, Historia clínica (triaje con signos vitales, consulta, línea de tiempo), Telemedicina, Imagenología, Órdenes y resultados, Caja y facturación, Reportes, Catálogos, Seguridad, Ajustes y Portal del paciente.
- Código organizado en `static/js/{data,core,modules,portal}` y `static/css/{base,components,layout,views,modules,portal}`.
