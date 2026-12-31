# QQ Medical · HIS — Prototipo navegable (V1)

Prototipo en **HTML, CSS y JavaScript puros** (sin backend ni dependencias) del Sistema de Información Hospitalaria de QQ Medical, basado en el documento *HIS_Modulos_V1* (módulos M1–M10).

Sirve para validar pantallas y flujos con los usuarios antes de construirlos en **Django con templates propios**. Cada archivo indica en su encabezado a qué template, vista o modelo de Django corresponde.

---

## En línea

| Ambiente | Dirección | Se actualiza |
|---|---|---|
| Producción | https://fronted-his.pages.dev | Al publicar un Release en GitHub |
| Demo / pruebas | https://main.fronted-his.pages.dev | Con cada cambio en la rama `main` |

Cómo publicar, pasar versiones a producción y volver atrás: [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md). Cambios por versión: [CHANGELOG.md](CHANGELOG.md).

---

## Cómo ejecutarlo

No necesita instalación. Por la sesión del demo conviene servirlo con un servidor local:

```powershell
python -m http.server 8000
```

Luego entrar a <http://127.0.0.1:8000>.

**Login de demo:** cualquier usuario y contraseña. En el recuadro *Demo* se elige el rol. El escritorio muestra solo los módulos que ese rol puede usar, y desde el menú del usuario se puede cambiar de rol en cualquier momento.

| Rol | Módulos que ve |
|---|---|
| Administrador | Todos excepto Historia Clínica (no ve datos clínicos) |
| Recepción | Pacientes, Recepción, Agenda, Telemedicina, Imagenología, Órdenes, Reportes, Catálogos, Portal |
| Enfermería | Pacientes, Recepción, Agenda, Historia Clínica, Telemedicina, Imagenología, Órdenes, Reportes, Catálogos |
| Médico | Igual que Enfermería |
| Laboratorio | Pacientes, Órdenes y Resultados, Reportes, Catálogos |
| Cajero | Pacientes, Recepción, Telemedicina, Imagenología, Órdenes, Caja y Facturación, Reportes, Catálogos |

> Los datos (pacientes, citas, resultados, montos) son ficticios y viven en memoria: se reinician al recargar la página.

---

## Estructura del proyecto

```
.
├── index.html              Inicio de sesión + verificación en dos pasos
├── escritorio.html         Escritorio de módulos (según el rol)
├── app.html                Contenedor de módulos: barra superior + sidebar + vista
├── portal.html             Portal del paciente «Mi salud»
├── CHANGELOG.md            Cambios por versión
├── docs/DESPLIEGUE.md      Publicación en demo y producción (Cloudflare Pages)
├── .github/workflows/      Automatización: Release → producción
│
└── static/
    ├── css/
    │   ├── base.css            Variables de color, tipografía, botones, insignias
    │   ├── components.css      Alertas, KPI, modal, toast, paleta de comandos, QR
    │   ├── layout.css          Login, barra superior, escritorio, sidebar
    │   ├── views.css           Panel de control, lista, kanban, formulario
    │   ├── modules/            Estilos propios de cada módulo
    │   │   ├── recepcion.css   agenda.css   hce.css   resultados.css   seguridad.css
    │   └── portal/portal.css
    │
    └── js/
        ├── data/
        │   ├── his-data.js     Roles, módulos y menús, estados y datos de ejemplo
        │   └── his-icons.js    Íconos Healthicons (CC0)
        ├── core/
        │   ├── utils.js        Selectores, íconos, insignias, toast, modal, sesión
        │   ├── layout.js       Barra superior, menú de usuario, Ctrl+K, escritorio, sidebar
        │   ├── views.js        Vistas genéricas: lista, kanban, formulario, pestañas
        │   └── router.js       Router por hash y registro de vistas propias (CUSTOM)
        ├── modules/            Una vista propia por módulo
        │   ├── recepcion.js    M3 · Pacientes del día, admisión, asistente, turnos
        │   ├── agenda.js       M4 · Agenda por profesional
        │   ├── hce.js          M5 · Triaje, consulta, línea de tiempo
        │   ├── telemedicina.js M6 · Videoconsulta
        │   ├── resultados.js   M8 · Bandeja de resultados de laboratorio
        │   ├── caja.js         M9 · Cobro y apertura / cierre de caja
        │   ├── reportes.js     M10 · Reportes
        │   └── seguridad.js    M1 · Matriz de permisos, datos de la institución
        └── portal/portal.js
```

**Orden de carga** (`app.html`): `data/` → `core/utils` → `core/layout` → `core/views` → `core/router` → `modules/*`. Los módulos se registran con `Object.assign(CUSTOM, { … })` o `CUSTOM.vista = function () { … }`, así que agregar un módulo nuevo es crear su archivo y sumarlo al HTML.

### Rutas

El contenedor usa rutas por hash:

```
app.html#<módulo>/<tipo>:<dataset>[:<id>]
```

| Tipo | Qué dibuja | Ejemplo |
|---|---|---|
| `list` | Lista con buscador, pestañas de estado y paginación | `#pacientes/list:pacientes` |
| `kanban` | Tablero por estado | `#ordenes/kanban:ordenes` |
| `form` | Formulario (`new` para crear) | `#pacientes/form:pacientes:0` |
| `custom` | Vista propia de un módulo | `#recepcion/custom:recepcion_dia` |

En Django serán URLs del tipo `/recepcion/pacientes-del-dia/`.

---

## Módulos

| Código | Módulo | Pantallas principales |
|---|---|---|
| M1 | Pacientes, Portal, Seguridad, Ajustes | Directorio y ficha del paciente, accesos al portal, usuarios, roles y permisos |
| M2 | Catálogos clínicos | Profesionales, servicios, consultorios, CIE-10, categorías y exámenes de laboratorio |
| M3 | Recepción | Pacientes del día, admisión de citas, nueva atención (consulta, laboratorio, imagen, telemedicina), ticket y pantalla de turnos |
| M4 | Agenda y citas | Agenda por profesional (día / semana), reserva, lista de espera |
| M5 | Historia clínica | Triaje con signos vitales, consulta médica, línea de tiempo |
| M6 | Telemedicina | Videoconsulta |
| M7 | Imagenología | Estudios e informes |
| M8 | Órdenes y resultados | Bandeja de resultados (toma de muestra, carga, validación) |
| M9 | Caja y facturación | Cobro, comprobantes, facturas, pagos en línea, cierre de caja |
| M10 | Reportes | Indicadores de producción y gestión |

---

## Diseño

| Rol | Variable | Uso |
|---|---|---|
| Primario | `--brand #14532d` (verde pino) | Barra superior, sidebar, botones principales |
| Éxito | `--ok` | Guardar, Atendida, Pagada |
| Información | `--info` | En atención, En proceso |
| Advertencia | `--warn` | Pago pendiente, demoras |
| Peligro | `--bad` | Anular, alergias, valores críticos |
| Neutro | `--gray` | Cancelar, Anulada, Inactiva |

- Botones: `.btn-primary .btn-success .btn-info .btn-warn .btn-danger .btn-neutral`; acciones de formulario `.btn-g` / `.btn-g.solid`.
- Insignias de estado: `.s-brand .s-ok .s-info .s-warn .s-bad .s-gray` (el mapa estado → color está en `STATE_CLASS`, en `his-data.js`).
- Íconos de módulos: [Healthicons](https://healthicons.org), licencia CC0.

---

## Convenciones

- Archivos en UTF-8, finales de línea LF e indentación de 2 espacios (ver `.editorconfig`).
- Cada archivo empieza con un encabezado que explica qué contiene y su equivalente en Django.
- Los textos de la interfaz están en español de Bolivia (montos en Bs, CI con extensión departamental).
- El parámetro `?v=` de los `<link>` y `<script>` evita que el navegador use archivos viejos; súbelo al publicar cambios.
