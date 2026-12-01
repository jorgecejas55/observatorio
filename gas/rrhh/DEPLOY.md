# Deploy — Módulo RRHH (`gas/rrhh/`)

Proyecto Apps Script **"Observatorio — RRHH"** y planilla privada **RRHH-Turismo** (`17ttt7r5s0S_GosB8eakPLJT1lxY5FLI9EeW4tApcnAg`), separados del resto del Observatorio. Plan: `claude/docs/plan-rrhh.md`.

Archivos: `appsscript.json`, `Config.gs`, `Utils.gs`, `Code.gs` (router), `Usuarios.gs` (padrón de agentes, F1), `Ficha.gs` (ficha + DDJJ, F2), `Migraciones.gs` (columnas nuevas al final: después del redeploy, llamar a `sistema/migrar`), `Setup.gs`.

Se edita y despliega con **clasp** desde esta carpeta (`.clasp.json` local, fuera de git). Desplegado el 18/11/2026.

## Al modificar el código

```bash
cd gas/rrhh
clasp push --force
clasp redeploy AKfycby372D9gwyArHbgG6gRlpXlbAjafQvE_0K38e3HsipJfzSL0cFf9L36iAZxd490M37kGA -d "<qué cambió>"
```

`redeploy` sobre ese id conserva la URL (`RRHH_GAS_URL`). No usar `clasp deploy` (crea otra URL).

## Trampas

- En `appsscript.json` el acceso debe ser **`ANYONE_ANONYMOUS`**. `ANYONE` significa "cualquier cuenta de Google logueada" y el servidor de Next recibe una página HTML con 401.
- `clasp create` pisa `appsscript.json` con uno por defecto: revisarlo antes del primer push.
- Si el código pide permisos nuevos (Drive en F4), Jorge tiene que ejecutar una función desde el editor para autorizarlos.

## Secretos

- `RRHH_GAS_TOKEN` está en Propiedades del script y en `.env.local` (y Vercel). Nunca en el repo.
- `RRHH_SPREADSHEET_ID` está en Propiedades del script (lo guardó `setupRrhh()`).
- `setupRrhh()` es idempotente: volver a ejecutarlo no toca hojas ni datos existentes.

## Verificar

```bash
node --env-file=.env.local scripts/rrhh-ping.mjs
```

Tres ✔: con token responde `pong`; sin token y con token falso, `status: 401`.

## Permiso de Drive (constancias, F4)

`Drive.gs` usa DriveApp, que agrega un permiso nuevo. **Una sola vez**, después del deploy:
abrir el proyecto en el editor de Apps Script → elegir `autorizarDrive` → Ejecutar → aceptar.
Crea la carpeta privada `RRHH-Constancias` y guarda su ID en Script Properties
(`RRHH_CARPETA_CONSTANCIAS_ID`). Hasta hacerlo, subir constancias responde `error_interno`.

Archivos agregados en F3–F5: `Agentes.gs`, `Configuracion.gs`, `Licencias.gs`, `Drive.gs`.
