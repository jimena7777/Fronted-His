# Despliegue: demo y producción

El proyecto se publica solo con **Cloudflare Pages** (gratis) cada vez que cambia una rama en GitHub. No hay que subir archivos a mano ni usar un servidor propio.

| Ambiente | Rama | Se actualiza | Dirección |
|---|---|---|---|
| **Demo / pruebas** | `main` | Con cada `git push` a `main` | https://main.fronted-his.pages.dev |
| **Producción** | `produccion` | Solo al publicar un **Release** en GitHub | https://fronted-his.pages.dev |

El pie del menú lateral muestra en qué ambiente estás: *Ambiente de pruebas* o *Producción*.

```
git push a main ──────────────► Cloudflare publica el DEMO
                                (1-2 min)

Release v1.x.x en GitHub
   └─► GitHub Actions (.github/workflows/release-produccion.yml)
         mueve la rama produccion a esa versión
            └─► Cloudflare publica PRODUCCIÓN
```

---

## Trabajo diario: probar cambios en el demo

1. Haz los cambios en tu computadora y pruébalos en local:
   ```powershell
   python -m http.server 8000
   ```
2. Súbelos a `main`:
   ```powershell
   git add -A
   git commit -m "Describe el cambio"
   git push
   ```
3. En 1-2 minutos el demo se actualiza en https://main.fronted-his.pages.dev. El avance se ve en Cloudflare → *Workers y Pages* → **fronted-his** → **Despliegues**.

Producción **no cambia** con estos pasos.

### Volver a publicar el demo sin subir cambios (deploy hook)

Cloudflare tiene una dirección privada (*deploy hook*) que, al recibir una petición POST, vuelve a publicar el demo desde `main`:

```powershell
Invoke-RestMethod -Method Post -Uri "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/<TU-CODIGO>"
```

Responde `"success": true` y el despliegue aparece en **Despliegues**.

> La dirección del deploy hook es secreta: quien la tenga puede publicar el demo. No la subas al repositorio. Si se filtra, bórrala en *Configuración → Construir → Implementar ganchos* y crea otra.

---

## Pasar una versión a producción (Release)

1. Revisa que el demo funcione bien.
2. Anota los cambios de la versión en `CHANGELOG.md`, súbelo a `main` y espera que el demo se actualice.
3. En GitHub entra a **Releases → Draft a new release** (https://github.com/jimena7777/Fronted-His/releases/new):
   - **Choose a tag:** escribe la nueva versión, por ejemplo `v1.1.0`, y elige *Create new tag on publish*.
   - **Target:** `main`.
   - **Title:** `v1.1.0` y, en la descripción, los cambios del `CHANGELOG.md`.
   - Deja **sin marcar** *Set as a pre-release*.
4. Haz clic en **Publish release**.
5. En la pestaña **Actions** del repositorio corre *Publicar release en producción* (unos segundos). Después Cloudflare publica producción en 1-2 minutos.

**Pre-release:** si marcas *Set as a pre-release*, la versión queda registrada en GitHub pero **no** pasa a producción. Sirve para versiones candidatas que todavía se están probando en el demo.

### Numeración de versiones

`vMAYOR.MENOR.PARCHE`:
- **PARCHE** (`v1.0.1`): corrección pequeña, sin pantallas nuevas.
- **MENOR** (`v1.1.0`): pantallas o funciones nuevas.
- **MAYOR** (`v2.0.0`): cambio grande, por ejemplo la conexión con el backend en Django.

---

## Volver a una versión anterior

Hay dos caminos:

- **Rápido, desde Cloudflare:** *fronted-his* → **Despliegues** → en un despliegue anterior de producción, menú **⋯ → Rollback to this deployment** (*Revertir a este despliegue*). Es inmediato.
- **Desde GitHub:** en **Actions → Publicar release en producción**, abre la ejecución del release anterior y usa **Re-run all jobs**. La rama `produccion` vuelve a esa versión.

---

## Configuración de Cloudflare Pages (referencia)

*Workers y Pages → fronted-his → Configuración → Construir*

| Opción | Valor |
|---|---|
| Repositorio Git | `jimena7777/Fronted-His` |
| Comando de compilación | *(vacío)*: es HTML estático, no se compila |
| Salida de la compilación | *(vacío)*: la raíz del repositorio |
| Rama de producción | `produccion` |
| Ramas de vista previa | `main` |
| Implementar ganchos | `demo` → rama `main` |

## Reglas para no romper producción

- No subas cambios directamente a la rama `produccion`: solo la mueve la automatización al publicar un Release.
- Opcional: protegerla en GitHub en **Settings → Rules → Rulesets → New branch ruleset**, aplicado a `produccion`, con *Restrict updates* y *Block force pushes* y con **GitHub Actions** en *Bypass list* para que la automatización pueda seguir moviéndola.

## Costos

| Servicio | Plan | Límite que importa |
|---|---|---|
| Cloudflare Pages | Gratis | 500 publicaciones al mes |
| GitHub Actions | Gratis en repositorios públicos | Sin límite de minutos |
| GitHub | Repositorio público | — |
