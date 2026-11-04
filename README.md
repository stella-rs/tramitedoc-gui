# Firma GRA (tramitedoc-gui)

App de escritorio (Tauri 2 + React + TypeScript) para firmar y validar PDF.
Es un **cliente del agente** [`tramitedoc-agent`](../tramitedoc-agent): toda la
firma, la lectura de certificados (almacén del SO / DNIe) y la validación las
hace el agente; esta app solo se conecta a `ws://localhost:8765`.

```
GUI (este repo) ──WebSocket──► tramitedoc-agent ◄──WebSocket── SGD web / otros sistemas
```

## Requisitos

- [bun](https://bun.sh), Rust estable y los requisitos de Tauri de cada SO
- El agente instalado y corriendo para usar la app (`make dev` en el repo del agente)

## Desarrollo

```bash
make dev
```

## Compilar

| SO | Comando | Notas |
|---|---|---|
| Windows | `make build-windows` | Incluye el agente como sidecar y lo instala (hooks NSIS / MSI en `src-tauri/windows/`) |
| macOS | `make build-macos` | Solo la app; el agente se instala aparte |
| Linux | `make build-linux` | Solo la app; el agente se instala aparte |

### Binario del agente (Windows)

`make build-windows` ejecuta `scripts/fetch-agent.ps1`, que deja el binario en
`src-tauri/binaries/tramitedoc-agent-x86_64-pc-windows-msvc.exe` (ignorado por git):

| Variable | Efecto |
|---|---|
| _(ninguna)_ | Descarga la última versión publicada (`latest.json` en R2) |
| `AGENT_VERSION=1.1.8` | Fija una versión concreta del agente |
| `AGENT_BIN=ruta\tramitedoc-agent.exe` | Usa un build local en vez de descargar |
| `AGENT_RELEASES_URL=https://…` | Cambia el origen de descarga |

## Assets

`src-tauri/assets/` (fuente y logos por defecto) se empaqueta como resource:
el instalador de Windows los copia a `C:\Tramitedoc\assets` y la pantalla de
logos los usa para "restablecer". Son una **copia** de `configs/assets` del
repo del agente: si allí cambian, actualízalos aquí también.

La pantalla de logos (`src-tauri/src/logos.rs`) escribe directamente en la
carpeta de assets del agente (`C:\Tramitedoc\assets`,
`~/Library/Application Support/tramitedoc/assets`, `~/.config/tramitedoc/assets`).
Esa ruta es parte del contrato con el agente.

## Contrato con el agente

El protocolo WebSocket está en `src/hooks/agent-websocket/` (tipos en
`types.ts`) y documentado en `docs/api-websocket.md` del repo del agente.
