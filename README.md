<p align="center"><img src="docs/logo.png" alt="Tramitedoc" width="96"></p>

# tramitedoc-gui · Consola de Tramitedoc

Consola **web de administración** de la plataforma Tramitedoc (para el equipo
de desarrollo / OTIC) y, como destino **opcional**, la app de escritorio
**Firma** (Tauri 2) para firmar sin conexión con el agente local.

Un solo código Next.js 16 (App Router, **export estático**) + React 19 + TypeScript + Tailwind 4 + Radix, con pnpm, dos destinos:

| Destino         | Comando                                   | Resultado                                                                  |
| --------------- | ----------------------------------------- | -------------------------------------------------------------------------- |
| Web (principal) | `pnpm build` / `make build/web`           | `out/` estático (una carpeta por página), servido por nginx (`nginx.conf`) |
| Escritorio      | `pnpm tauri build` / `make build/desktop` | Instalador Tauri con el mismo `out/` (ver [Escritorio](#escritorio-tauri)) |

## La plataforma

```
                     ┌──────────────────────────┐
 SGD, Numerador… ──► │ tramitedoc-api  (:8010)  │ ◄── consola web (este repo)
   (API key)         │ REST, API keys, perfiles │     login Zitadel, rol admin
                     │ de firma, auditoría      │
                     └──────────────────────────┘
 navegador / app ──WebSocket──► tramitedoc-agent (ws://localhost:8765, en cada PC)
```

- **tramitedoc-agent**: en cada PC; firma con DNIe / almacén del SO por WebSocket.
- **tramitedoc-api**: servidor; firma en servidor con la API key del SGD de cada entidad,
  perfiles de firma, auditoría; administración protegida con Zitadel (rol `admin`).
- **tramitedoc-gui** (este repo): la consola.

La plataforma sigue el modelo del **agente automatizado de Firma Perú**: cada
SGD de cada entidad tiene una credencial (API key) y **perfiles de firma** con parámetros
equivalentes al `param` de Firma Perú (`signatureLevel`, `webTsa`,
`signatureReason`, `stampPage`, `positionx`/`positiony`, …).

## Páginas

| Página            | Login                            | Qué hace                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Inicio            | sí                               | Salud y versión de la API, conteos (credenciales SGD, certificados, perfiles, firmas recientes) y estado del agente local                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Entidades         | sí                               | Entidades con su Zitadel. Detalle en `/tenant/<slug>/`: resumen, **SGD** (su credencial/API key: crear —la key en claro se muestra **una sola vez**, con las variables `APP__TRAMITEDOC__API_KEY` / `APP__TRAMITEDOC__API_URL` del sgd-api—, editar, dominios, revocar, rotar; estado de sincronización que reporta el SGD: «Sincronizado» < 26 h, versión, URL, IP y sus comprobaciones), **Certificados** (los reales de la entidad, solo consulta: los administra su SGD), logos (el único lugar para los logos del sello), **Plantillas** (una fila por tipo de documento del SGD: su .docx —tramitedoc es la fuente; el SGD la descarga al sincronizar—, su estado en el SGD, su PDF de prueba con su guía —perfil o tipo de sello— y «Probar»; más las huérfanas y los PDF de prueba sin tipo), **Sellos** (posición fija del sello por tipo de documento y estilo: hojas, posición sobre la página y si es fija; el SGD edita las mismas filas y un cambio hecho entretanto da conflicto en lugar de pisarse), certificados de prueba y pruebas de firma |
| Perfiles de firma | sí                               | Perfiles globales o por entidad («SGD de <entidad>»; en la API siguen siendo por `key_id`); formulario con las mismas reglas que la API; **editor visual de posición** del sello sobre un PDF de muestra; panel de equivalencias con Firma Perú                                                                                                                                                                                                                                                                                                                                                                                                              |
| Auditoría         | sí                               | Registro paginado de firmas (por entidad / SGD) con badges de éxito / error y filtros                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Firmar / Validar  | no (las opciones de servidor sí) | Sección «Firma», en web y escritorio. **Firmar**: con _Mi certificado (agente)_ —DNIe, token o almacén del equipo vía el agente local— o con _Certificado de prueba (servidor)_ (`POST /api/admin/test-sign-pdf`, solo para ver la posición del sello; «Firma de prueba: no tiene validez»). Logo PNG solo para esa firma (no se guarda) o el por defecto; posición con un perfil de firma (guía) o haciendo clic en el PDF, y páginas (primera, última, todas, lista). **Validar**: con el agente o en el servidor (`POST /api/admin/validate-pdf`); sin agente conectado y con sesión, usa el servidor                                                     |
| Ajustes           | no                               | Tema, configuración de la compilación; logos del agente **solo en escritorio**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

En la app de escritorio solo aparecen Firmar / Validar / Ajustes, salvo que se
compile con `APP__API__URL`. Web y escritorio incluyen el agente (`AGENT_ENABLED` en `lib/env.ts`):
la sección «Firma», su estado en la cabecera y la conexión WebSocket.

### Firmar / Validar en el navegador

El navegador no tiene rutas de archivo: la consola envía el PDF al agente con
`open_base64_doc` (el agente lo guarda en su carpeta de documentos y lo abre con
el visor del sistema) y luego firma / valida esa ruta. El firmado se puede
descargar desde la consola. Un logo PNG subido para la firma viaja igual (`logo_path`, que
entienden los agentes ya instalados; el agente también lo abre al recibirlo) y además en línea
(`logo_base64`, para los agentes nuevos).

El agente rechaza (HTTP 403) a los navegadores cuyo `Origin` no esté en
`allowed_origins`. La pantalla «Agente desconectado» muestra el comando de instalación con
el SGD de la entidad y esta consola en `ORIGINS`:

```bash
curl -fsSL https://sign.stella.org.pe/install.sh | ORIGINS="https://sgd.entidad.gob.pe,https://consola.example.gob.pe" bash
tramitedoc-agent-setup-windows.exe /ORIGINS="https://sgd.entidad.gob.pe,https://consola.example.gob.pe"
```

## Variables de entorno

Copia `.env.example` a `.env.local` (ignorado por git). `next.config.ts` incrusta al
compilar **solo** estas cuatro (lista blanca: la API comparte el prefijo `APP__`);
**no son secretos** (terminan en el JavaScript público). Si es escritorio o web lo decide
la compilación: la CLI de Tauri define `TAURI_ENV_PLATFORM` y queda `APP__TARGET=desktop`.

| Variable                   | Ejemplo                          | Uso                                                                         |
| -------------------------- | -------------------------------- | --------------------------------------------------------------------------- |
| `APP__API__URL`            | `http://localhost:8010`          | Base de tramitedoc-api. En escritorio, activa las páginas de administración |
| `APP__ZITADEL__ISSUER`     | `https://zitadel.example.gob.pe` | Instancia de Zitadel (issuer OIDC)                                          |
| `APP__ZITADEL__CLIENT_ID`  | `2847…@tramitedoc`               | Client ID de la app de la consola                                           |
| `APP__ZITADEL__PROJECT_ID` | `2847…`                          | Proyecto con el rol `admin`                                                 |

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

Requisitos: Node 24+ y [pnpm](https://pnpm.io) (`corepack enable`). Para escritorio, además Rust estable y los
requisitos de Tauri de cada SO.

```bash
cp .env.example .env.local   # completa los valores
make dev/web                 # http://localhost:1420
make check                   # lo mismo que la CI: web (eslint, tsc, vitest, build) y Rust de escritorio
```

| Make                 | pnpm               |                                                     |
| -------------------- | ------------------ | --------------------------------------------------- |
| `make dev/web`       | `pnpm dev`         | Consola web en desarrollo (`next dev`, puerto 1420) |
| `make build/web`     | `pnpm build`       | Export estático en `out/`                           |
| `make lint`          | `pnpm lint`        | ESLint (`eslint-config-next`)                       |
| `make test`          | `pnpm test`        | Tests (vitest, `*.test.ts` junto a cada módulo)     |
| `make test T=sign-placement` | `pnpm test sign-placement` | Solo los tests que coinciden            |
| `make check/desktop` |                    | Rust de escritorio: `cargo fmt`, clippy y tests (antes, `make fetch-agent`) |
| `make typecheck`     | `pnpm typecheck`   | `tsc --noEmit`                                      |
| `make dev/desktop`   | `pnpm tauri dev`   | App de escritorio en desarrollo                     |
| `make build/desktop` | `pnpm tauri build` | App de escritorio para el SO actual                 |

### CI/CD

| Workflow | Cuándo | Qué hace |
| --- | --- | --- |
| `ci.yml` | Cada PR y push a `main` | Consola web (`make lint typecheck test build/web`) y Rust de escritorio (`make check/desktop`) |
| `release.yml` | Tag `v<versión>` (= `package.json`) | Publica `ghcr.io/stella-rs/tramitedoc-gui:<versión>` y `:beta`/`:latest`. En PRs que tocan `Dockerfile`/`nginx.conf` solo construye y prueba la imagen |
| `desktop.yml` | Tag `desktop-v<versión>` (= `tauri.conf.json`) | Instaladores de Firma (Windows, macOS, Linux) con el agente `AGENT_VERSION`, en una release de GitHub |

La imagen incrusta `APP__API__URL` y `APP__ZITADEL__*` al construirse: configúralas como variables del
repositorio (Settings → Secrets and variables → Actions → Variables) antes del primer tag.

### Despliegue (Docker + nginx)

```bash
APP__API__URL=https://firma-api.example.gob.pe APP__ZITADEL__ISSUER=… \
APP__ZITADEL__CLIENT_ID=… APP__ZITADEL__PROJECT_ID=… make docker
docker run -p 8080:80 tramitedoc-gui
```

`nginx.conf` sirve `out/`: cada página es `<ruta>/index.html` (`trailingSlash: true`) y las
rutas desconocidas dan `404.html`. `/system/` (la antigua lista de sistemas) redirige a `/tenant/`; `/system/<slug>/` sigue disponible solo por compatibilidad, sin enlaces desde la consola. `/system/[slug]` y `/tenant/[slug]` se prerenderizan una sola vez como
`/system/_/` y `/tenant/_/`; nginx sirve esa página (y los `__next.*.txt` que pide el router) para cualquier
`/system/<slug>/` o `/tenant/<slug>/` de 18 `[a-z0-9]`. Otro servidor estático necesita la misma reescritura.

## Estructura

Arquitectura por _features_ (reglas en [`ARCHITECTURE.md`](ARCHITECTURE.md)); sin carpeta `src/`:

```
app/                 rutas (App Router): layout raíz, (console)/ con el shell, (console)/(admin)/ con login, /callback
features/<módulo>/   components/ hooks/ actions/ types/index.ts  (auth, agent, home, systems, profiles,
                     certificates, audit, signer, validate, settings)
components/          ui/ (Radix + Tailwind), layout/ (shell, sidebar, breadcrumb, visor PDF), providers/
lib/                 env.ts (APP__*), api/ (cliente fetch + apiRequest → ActionResult), utilidades
hooks/               hooks genéricos (useActionQuery)
src-tauri/           app de escritorio (Rust)
```

## Escritorio (Tauri)

| SO      | Comando              | Notas                                                                                  |
| ------- | -------------------- | -------------------------------------------------------------------------------------- |
| Windows | `make build/windows` | Incluye el agente como sidecar y lo instala (hooks NSIS / MSI en `src-tauri/windows/`) |
| macOS   | `make build/macos`   | Solo la app; el agente se instala aparte                                               |
| Linux   | `make build/linux`   | Solo la app; el agente se instala aparte                                               |

Tauri no compila en cruz: cada `make build/<so>` se ejecuta en ese SO. Windows necesita WebView2 y
Visual Studio Build Tools; Linux, `libwebkit2gtk-4.1-dev libssl-dev librsvg2-dev patchelf build-essential`.

Tauri empaqueta el mismo `out/` (`frontendDist`). Su resolución de archivos ya prueba
`<ruta>/index.html`; `src-tauri/src/system_routes.rs` añade la misma reescritura de
`/system/<slug>/` y `/tenant/<slug>/` que nginx. El login de administración está pensado para la web; en
escritorio no está probado.

### Binario del agente (Windows)

`make build/windows` ejecuta `scripts/fetch-agent.ps1`, que deja el binario en
`src-tauri/binaries/tramitedoc-agent-x86_64-pc-windows-msvc.exe` (ignorado por git):

| Variable                              | Efecto                                                     |
| ------------------------------------- | ---------------------------------------------------------- |
| _(ninguna)_                           | Descarga la última versión publicada (`latest.json` en R2) |
| `AGENT_VERSION=1.1.8`                 | Fija una versión concreta del agente                       |
| `AGENT_BIN=ruta\tramitedoc-agent.exe` | Usa un build local en vez de descargar                     |
| `AGENT_RELEASES_URL=https://…`        | Cambia el origen de descarga                               |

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

- Agente: protocolo WebSocket en `features/agent/` (tipos en `types/index.ts`),
  documentado en `docs/api-websocket.md` del repo del agente.
- API: `lib/api/` (cliente y `ActionResult`) y los tipos de cada feature, según
  `crates/adapters/api-http` de tramitedoc-api (errores `{"detail": "..."}` o lista estilo pydantic).
