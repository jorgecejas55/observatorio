# Deploy — Módulo Municipios (`gas/municipios/`)

Proyecto Apps Script **"Observatorio — Municipios"**, propio y separado del resto del Observatorio. Un solo proyecto, una sola URL y un solo token para todos los municipios: dar de alta un municipio **no** requiere redesplegar. Plan: `claude/docs/plan-municipios.md`.

Archivos: `appsscript.json`, `Config.gs` (hojas y encabezados), `Utils.gs` (lectura/escritura en bloque, lock, caché), `Main.gs` (router), `Registro.gs` (alta y edición de municipios), `Usuarios.gs` (login y padrón de usuarios municipales), `Padron.gs` (alojamientos y fotos), `Drive.gs` (carpetas y archivos), `Sistema.gs` (estado y calentamiento), `Setup.gs`.

Se edita y despliega con **clasp** desde esta carpeta (`.clasp.json` local, fuera de git).

## Al modificar el código

```bash
cd gas/municipios
clasp push --force
clasp redeploy AKfycbzbeCX38uVNgnG7YNI8ejZ90eDcnoFkc0d73VuomiTKvwWgMCv-9ftcheozgCNOxjzUJw -d "<qué cambió>"
```

`redeploy` sobre ese id conserva la URL (`MUNICIPIOS_GAS_URL`). **Nunca `clasp deploy`**: crea otra URL.

## Instalación (una sola vez)

1. `TokenInicial.gs` (temporal, fuera de git) con `var TOKEN_INICIAL = '<mismo valor que MUNICIPIOS_GAS_TOKEN>'` y `clasp push --force`, **sin redeploy**, para que el token no quede en una versión publicada.
2. Jorge: editor de Apps Script → archivo `Setup.gs` → función `setupMunicipios` → Ejecutar → aceptar permisos (Sheets, Drive y activadores).
3. Borrar `TokenInicial.gs` y `clasp push --force`.
4. Verificar (abajo).

`setupMunicipios()` es idempotente: crea lo que falte y no toca hojas ni datos existentes.

## Verificar

```bash
node --env-file=.env.local scripts/municipios-ping.mjs
```

Tres ✔: con token responde `pong`; sin token y con token falso, `status: 401`. La acción `sistema/estado` devuelve hojas y encabezados reales del registro y la plantilla.

## Calentamiento

Acción `sistema/calentamiento` con `{ "activo": true | false }`: instala o quita el trigger de 15 minutos (activo de 7 a 22 h). Está aparte del setup para medir tiempos con y sin él.

## Trampas

- `appsscript.json`: el acceso debe ser **`ANYONE_ANONYMOUS`**. Con `ANYONE`, Next recibe HTML con 401.
- `clasp create` pisa `appsscript.json` con uno por defecto.
- Los permisos están fijos en `oauthScopes`. Si se agrega uno, Jorge tiene que ejecutar otra vez una función desde el editor para autorizarlo.
- Cambiar `HEADERS_MUNICIPIO` no modifica la plantilla ni las planillas ya creadas: hace falta una migración.

## Secretos

`MUNICIPIOS_GAS_TOKEN` está en Propiedades del script, en `.env.local` y en Vercel. Nunca en el repo.
