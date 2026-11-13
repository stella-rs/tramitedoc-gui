# tramitedoc-gui: web console (Vite) and optional Firma desktop app (Tauri); each build/<os> runs only on that OS.

# Platform commands, image name and phony targets
ifeq ($(OS),Windows_NT)
	RM := rmdir /s /q
else
	UNAME_S := $(shell uname -s)
	RM := rm -rf
endif
IMAGE ?= tramitedoc-gui
.PHONY: help deps check test typecheck dev/web build/web preview/web docker \
	dev/desktop build/desktop fetch-agent build/windows build/macos build/linux clean

# Info
help:
	@awk '/^# /{h=substr($$0,3);next} /^[a-zA-Z_\/-]+:/{if(h!=""){printf "%s%s\n",(n++?"\n":""),h;h=""} sub(/:.*/,"");print "  "$$0}' $(MAKEFILE_LIST)

# Dependencies and quality
deps:
	bun install

check: typecheck test build/web

test: deps
	bun run test

typecheck: deps
	bun run typecheck

# Web console (http://localhost:1420, dist/ needs SPA fallback as in nginx.conf)
dev/web: deps
	bun run dev

build/web: deps
	bun run build

preview/web: build/web
	bun run preview

docker:
	docker build -t $(IMAGE) \
		--build-arg APP__API__URL=$(APP__API__URL) \
		--build-arg APP__ZITADEL__ISSUER=$(APP__ZITADEL__ISSUER) \
		--build-arg APP__ZITADEL__CLIENT_ID=$(APP__ZITADEL__CLIENT_ID) \
		--build-arg APP__ZITADEL__PROJECT_ID=$(APP__ZITADEL__PROJECT_ID) .

# Desktop app for the current OS
dev/desktop: deps
	bun run tauri dev

build/desktop: deps
	bun run tauri build

# Per-OS installers (Tauri does not cross-compile; output in src-tauri/target/release/bundle/)
fetch-agent:
	powershell -ExecutionPolicy Bypass -File scripts/fetch-agent.ps1

build/windows:
ifeq ($(OS),Windows_NT)
	$(MAKE) fetch-agent
	bun install
	bun run tauri build --config src-tauri/tauri.windows.conf.json
else
	@echo "ERROR: build/windows debe ejecutarse en Windows" && exit 1
endif

build/macos:
ifeq ($(UNAME_S),Darwin)
	bun install
	bun run tauri build
else
	@echo "ERROR: build/macos debe ejecutarse en macOS" && exit 1
endif

build/linux:
ifeq ($(UNAME_S),Linux)
	bun install
	bun run tauri build
else
	@echo "ERROR: build/linux debe ejecutarse en Linux" && exit 1
endif

# Cleanup
clean:
ifeq ($(OS),Windows_NT)
	@if exist dist $(RM) dist
	@if exist src-tauri\target $(RM) src-tauri\target
	@if exist src-tauri\binaries $(RM) src-tauri\binaries
else
	@$(RM) dist src-tauri/target src-tauri/binaries
endif
