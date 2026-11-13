<p align="center"><img src="docs/logo.png" alt="Tramitedoc" width="96"></p>

# tramitedoc-gui · Consola de Tramitedoc

Consola **web de administración** de la plataforma Tramitedoc (para el equipo
de desarrollo / OTIC) y, como destino **opcional**, la app de escritorio
**Firma** (Tauri 2) para firmar sin conexión con el agente local.

Un solo código React 19 + TypeScript + Vite + Tailwind 4 + Radix, dos destinos:

| Destino | Comando | Resultado |
|---|---|---|
| Web (principal) | `bun run build` / `make build/web` | `dist/` estático, desplegable en cualquier servidor con fallback SPA |
| Escritorio | `bun run tauri build` / `make build/desktop` | Instalador Tauri (ver [Escritorio](#escritorio-tauri)) |

## La plataforma

```
                     ┌──────────────────────────┐
 SGD, Numerador… ──► │ tramitedoc-api  (:8000)  │ ◄── consola web (este repo)
   (API key)         │ REST, API keys, perfiles │     login Zitadel, rol admin
                     │ de firma, auditoría      │
                     └──────────────────────────┘
 navegador / app ──WebSocket──► tramitedoc-agent (ws://localhost:8765, en cada PC)
```

- **tramitedoc-agent**: en cada PC; firma con DNIe / almacén del SO por WebSocket.
- **tramitedoc-api**: servidor; firma en servidor con API key por sistema,
  perfiles de firma, auditoría; administración protegida con Zitadel (rol `admin`).
- **tramitedoc-gui** (este repo): la consola.

La plataforma sigue el modelo del **agente automatizado de Firma Perú**: cada
sistema tiene una credencial (API key) y **perfiles de firma** con parámetros
equivalentes al `param` de Firma Perú (`signatureLevel`, `webTsa`,
`signatureReason`, `stampPage`, `positionx`/`positiony`, …).

## Páginas

| Página | Login | Qué hace |
|---|---|---|
| Inicio | sí | Salud y versión de la API, estado del agente local, conteos (sistemas, perfiles, firmas recientes) |
| Sistemas | sí | API keys: crear (la key en claro se muestra **una sola vez**, con botón copiar), editar nombre / validación de dominios / vencimiento, revocar, dominios permitidos |
| Perfiles de firma | sí | Perfiles globales o por sistema; formulario con las mismas reglas que la API; **editor visual de posición** del sello sobre un PDF de muestra; panel de equivalencias con Firma Perú |
| Auditoría | sí | Registro paginado de firmas con badges de éxito / error y filtros |
| Firmar / Validar | no | Prueba con el agente local (web y escritorio) |
| Ajustes | no | Tema, configuración de la compilación; logos del agente **solo en escritorio** |

En la app de escritorio solo aparecen Firmar / Validar / Ajustes, salvo que se
compile con `APP__API__URL`.

### Firmar / Validar en el navegador

El navegador no tiene rutas de archivo: la consola envía el PDF al agente con
`open_base64_doc` (el agente lo guarda en su carpeta de documentos y lo abre con
el visor del sistema) y luego firma / valida esa ruta. El firmado se puede
descargar desde la consola.

El agente rechaza (HTTP 403) a los navegadores cuyo `Origin` no esté en
`allowed_origins` de su configuración. Si la consola no conecta con el agente
corriendo, agrega su origen (p. ej. `https://consola.example.gob.pe` o
`http://localhost:1420`) y reinicia el agente.

## Variables de entorno

Copia `.env.example` a `.env.local` (ignorado por git). Vite las incrusta al
compilar; **no son secretos** (terminan en el JavaScript público).

| Variable | Ejemplo | Uso |
|---|---|---|
| `APP__API__URL` | `http://localhost:8000` | Base de tramitedoc-api. En escritorio, activa las páginas de administración |
| `APP__ZITADEL__ISSUER` | `https://zitadel.example.gob.pe` | Instancia de Zitadel (issuer OIDC) |
| `APP__ZITADEL__CLIENT_ID` | `2847…@tramitedoc` | Client ID de la app de la consola |
| `APP__ZITADEL__PROJECT_ID` | `2847…` | Proyecto con el rol `admin` |

Scopes que pide la consola: `openid profile email
urn:zitadel:iam:org:project:id:<proyecto>:aud urn:zitadel:iam:org:projects:roles`.

### Zitadel

En el proyecto de Tramitedoc (el mismo que valida la API):

1. Rol **`admin`** en el proyecto; asígnalo (Authorizations) a las personas de OTIC.
   Activa "Assert Roles on Authentication".
2. Nueva aplicación tipo **User Agent** (web) con **PKCE** (Authorization Code,
   sin client secret).
3. **Redirect URIs**: `https://<consola>/callback` (y `http://localhost:1420/callback`
   en desarrollo; requiere "Development Mode" para `http`).
   **Post logout URIs**: `https://<consola>/`.
4. **Token settings**: Auth Token Type = **JWT** (la API exige un access token
   JWT con el claim `urn:zitadel:iam:org:project:<proyecto>:roles` que incluya
   `admin`). Opcional: "User roles inside ID Token".

Sin el rol, la consola muestra "No tienes rol admin" (la API responde 403);
un 401 descarta la sesión y pide volver a iniciar sesión.

### CORS en la API

La API debe aceptar el origen de la consola:

```bash
APP__SERVER__CORS_ORIGINS=https://consola.example.gob.pe,http://localhost:1420
```

## Desarrollo

Requisitos: [bun](https://bun.sh). Para escritorio, además Rust estable y los
requisitos de Tauri de cada SO.

```bash
cp .env.example .env.local   # completa los valores
make dev/web                 # http://localhost:1420
make check                   # tsc + vitest + build web
```

| Make | bun | |
|---|---|---|
| `make dev/web` | `bun run dev` | Consola web en desarrollo |
| `make build/web` | `bun run build` | Build web en `dist/` |
| `make test` | `bun run test` | Tests (vitest): cliente de la API, roles, matemática del sello, validación de perfiles |
| `make typecheck` | `bun run typecheck` | `tsc --noEmit` |
| `make dev/desktop` | `bun run tauri dev` | App de escritorio en desarrollo |
| `make build/desktop` | `bun run tauri build` | App de escritorio para el SO actual |

### Despliegue (Docker + nginx)

```bash
APP__API__URL=https://firma-api.example.gob.pe APP__ZITADEL__ISSUER=… \
APP__ZITADEL__CLIENT_ID=… APP__ZITADEL__PROJECT_ID=… make docker
docker run -p 8080:80 tramitedoc-gui
```

`nginx.conf` sirve `dist/` con fallback a `index.html` (rutas de react-router
como `/system` o `/callback`). Cualquier otro servidor estático necesita el
mismo fallback.

## Estructura

```
src/
  api/          cliente fetch tipado: http.ts + un módulo por recurso (keys, audit, profiles, health)
  auth/         Zitadel OIDC (oidc-client-ts), roles, RequireAuth, /callback
  config/env.ts variables APP__* (lista blanca en vite.config.ts), isTauri()
  layout/       sidebar + header
  pages/        inicio, sistemas, perfiles (editor de posición, Firma Perú), auditoría, agente, ajustes
  components/   firmador, validador, UI (Radix + Tailwind)
  hooks/        WebSocket del agente (un solo socket compartido), tema, datos
```

## Escritorio (Tauri)

| SO | Comando | Notas |
|---|---|---|
| Windows | `make build/windows` | Incluye el agente como sidecar y lo instala (hooks NSIS / MSI en `src-tauri/windows/`) |
| macOS | `make build/macos` | Solo la app; el agente se instala aparte |
| Linux | `make build/linux` | Solo la app; el agente se instala aparte |

Tauri no compila en cruz: cada `make build/<so>` se ejecuta en ese SO. Windows necesita WebView2 y
Visual Studio Build Tools; Linux, `libwebkit2gtk-4.1-dev libssl-dev librsvg2-dev patchelf build-essential`.

En escritorio el router usa hash (`#/sign`) porque Tauri sirve archivos sin
fallback SPA. El login de administración está pensado para la web; en
escritorio no está probado.

### Binario del agente (Windows)

`make build/windows` ejecuta `scripts/fetch-agent.ps1`, que deja el binario en
`src-tauri/binaries/tramitedoc-agent-x86_64-pc-windows-msvc.exe` (ignorado por git):

| Variable | Efecto |
|---|---|
| _(ninguna)_ | Descarga la última versión publicada (`latest.json` en R2) |
| `AGENT_VERSION=1.1.8` | Fija una versión concreta del agente |
| `AGENT_BIN=ruta\tramitedoc-agent.exe` | Usa un build local en vez de descargar |
| `AGENT_RELEASES_URL=https://…` | Cambia el origen de descarga |

### Assets

`src-tauri/assets/` (fuente y logos por defecto) se empaqueta como resource:
el instalador de Windows los copia a `C:\Tramitedoc\assets` y la pantalla de
logos los usa para "restablecer". Son una **copia** de `configs/assets` del
repo del agente: si allí cambian, actualízalos aquí también.

La pantalla de logos (`src-tauri/src/logos.rs`, solo escritorio) escribe en la
carpeta de assets del agente (`C:\Tramitedoc\assets`,
`~/Library/Application Support/tramitedoc/assets`, `~/.config/tramitedoc/assets`).
Esa ruta es parte del contrato con el agente.

## Contratos

- Agente: protocolo WebSocket en `src/hooks/agent-websocket/` (tipos en
  `types.ts`), documentado en `docs/api-websocket.md` del repo del agente.
- API: tipos en `src/api/types.ts`, según `crates/adapters/api-http` de
  tramitedoc-api (errores `{"detail": "..."}` o lista estilo pydantic).
