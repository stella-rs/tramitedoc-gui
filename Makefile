# Makefile para Firma GRA (app de escritorio Tauri)
#
# Tauri no compila en cruz entre sistemas operativos: el instalador final
# necesita el webview nativo de cada uno (WebView2 en Windows, WebKitGTK en
# Linux, WKWebView en macOS). Cada build-* solo funciona corriendo `make`
# EN el sistema operativo al que apunta.
#
# La app se conecta al agente (repo tramitedoc-agent) por ws://localhost:8765.
# En Windows el instalador además incluye el agente como sidecar: lo obtiene
# scripts/fetch-agent.ps1 (variables AGENT_VERSION, AGENT_BIN, AGENT_RELEASES_URL).

ifeq ($(OS),Windows_NT)
	RM := rmdir /s /q
else
	UNAME_S := $(shell uname -s)
	RM := rm -rf
endif

.PHONY: help deps dev fetch-agent build-windows build-macos build-linux clean

help: ## Mostrar ayuda
	@echo "Comandos disponibles:"
	@echo "  deps            Instalar dependencias (bun install)"
	@echo "  dev             Iniciar la app en modo desarrollo (requiere el agente corriendo)"
	@echo "  fetch-agent     Descargar/copiar el binario del agente para el instalador de Windows"
	@echo "  build-windows   Instalador MSI/NSIS con el agente incluido (ejecutar EN Windows)"
	@echo "  build-macos     Bundle para macOS (ejecutar EN macOS)"
	@echo "  build-linux     Paquetes para Linux (ejecutar EN Linux)"
	@echo "  clean           Limpiar builds"

deps:
	bun install

dev: deps
	bun run tauri dev

fetch-agent:
	powershell -ExecutionPolicy Bypass -File scripts/fetch-agent.ps1

build-windows: ## Requiere WebView2 + Visual Studio Build Tools
ifeq ($(OS),Windows_NT)
	$(MAKE) fetch-agent
	bun install
	bun run tauri build --config src-tauri/tauri.windows.conf.json
	@echo "OK: src-tauri/target/release/bundle/"
else
	@echo "ERROR: build-windows debe ejecutarse en Windows (Tauri no compila en cruz)." && exit 1
endif

build-macos:
ifeq ($(UNAME_S),Darwin)
	bun install
	bun run tauri build
	@echo "OK: src-tauri/target/release/bundle/"
else
	@echo "ERROR: build-macos debe ejecutarse en macOS (Tauri no compila en cruz)." && exit 1
endif

build-linux: ## Requiere libwebkit2gtk-4.1-dev libssl-dev librsvg2-dev patchelf build-essential
ifeq ($(UNAME_S),Linux)
	bun install
	bun run tauri build
	@echo "OK: src-tauri/target/release/bundle/"
else
	@echo "ERROR: build-linux debe ejecutarse en Linux (Tauri no compila en cruz)." && exit 1
endif

clean:
ifeq ($(OS),Windows_NT)
	@if exist dist $(RM) dist
	@if exist src-tauri\target $(RM) src-tauri\target
	@if exist src-tauri\binaries $(RM) src-tauri\binaries
else
	@$(RM) dist src-tauri/target src-tauri/binaries
endif
