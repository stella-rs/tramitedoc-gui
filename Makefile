# Makefile para tramitedoc-gui: consola web de Tramitedoc (Vite) y, como
# destino opcional, la app de escritorio Firma GRA (Tauri).
#
# Web:        make dev-web / make build-web (deja dist/ listo para servir)
# Escritorio:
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

IMAGE ?= tramitedoc-gui

.PHONY: help deps dev dev-web build-web preview-web test typecheck check docker-build dev-desktop build-desktop fetch-agent build-windows build-macos build-linux clean

help: ## Mostrar ayuda
	@echo "Comandos disponibles:"
	@echo "  deps            Instalar dependencias (bun install)"
	@echo "  dev-web         Consola web en modo desarrollo (http://localhost:1420)"
	@echo "  build-web       Build estático de la consola web en dist/"
	@echo "  preview-web     Servir dist/ localmente"
	@echo "  test            Tests unitarios (vitest)"
	@echo "  typecheck       Chequeo de tipos (tsc)"
	@echo "  check           typecheck + test + build-web"
	@echo "  docker-build    Imagen nginx con la consola (usa VITE_* del entorno como build args)"
	@echo "  dev             App de escritorio en modo desarrollo (alias: dev-desktop)"
	@echo "  build-desktop   App de escritorio para el SO actual (bun run tauri build)"
	@echo "  fetch-agent     Descargar/copiar el binario del agente para el instalador de Windows"
	@echo "  build-windows   Instalador MSI/NSIS con el agente incluido (ejecutar EN Windows)"
	@echo "  build-macos     Bundle para macOS (ejecutar EN macOS)"
	@echo "  build-linux     Paquetes para Linux (ejecutar EN Linux)"
	@echo "  clean           Limpiar builds"

deps:
	bun install

dev-web: deps
	bun run dev

build-web: deps
	bun run build
	@echo "OK: dist/ (servir con fallback SPA a index.html, ver nginx.conf)"

preview-web: build-web
	bun run preview

test: deps
	bun run test

typecheck: deps
	bun run typecheck

check: typecheck test build-web

docker-build:
	docker build -t $(IMAGE) \
		--build-arg VITE_API_URL=$(VITE_API_URL) \
		--build-arg VITE_ZITADEL_ISSUER=$(VITE_ZITADEL_ISSUER) \
		--build-arg VITE_ZITADEL_CLIENT_ID=$(VITE_ZITADEL_CLIENT_ID) \
		--build-arg VITE_ZITADEL_PROJECT_ID=$(VITE_ZITADEL_PROJECT_ID) .

dev: deps
	bun run tauri dev

dev-desktop: dev

build-desktop: deps
	bun run tauri build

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
