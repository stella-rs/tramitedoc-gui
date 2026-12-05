# tramitedoc-gui: web console (Next.js static export) and Firma desktop app (Tauri); build/<os> runs on that OS only.

# Platform commands, image name and phony targets
ifeq ($(OS),Windows_NT)
	RM := rmdir /s /q
else
	UNAME_S := $(shell uname -s)
	RM := rm -rf
endif
IMAGE ?= tramitedoc-gui
.PHONY: help deps check lint test typecheck check/desktop fmt/desktop lint/desktop test/desktop dev/web build/web preview/web docker \
	dev/desktop build/desktop fetch-agent build/windows build/macos build/linux clean

# Info
help:
	@awk '/^# /{h=substr($$0,3);next} /^[a-zA-Z_\/-]+:/{if(h!=""){printf "%s%s\n",(n++?"\n":""),h;h=""} sub(/:.*/,"");print "  "$$0}' $(MAKEFILE_LIST)

# Dependencies and quality (same as CI); test accepts T=<file or pattern>, e.g. make test T=sign-placement
deps:
	pnpm install --frozen-lockfile

check: lint typecheck test build/web check/desktop

lint: deps
	pnpm lint

test: deps
	pnpm test $(T)

typecheck: deps
	pnpm typecheck

# Desktop app's Rust (src-tauri); needs the agent sidecar: make fetch-agent
check/desktop: fmt/desktop lint/desktop test/desktop

fmt/desktop:
	cd src-tauri && cargo fmt --check

lint/desktop:
	cd src-tauri && cargo clippy --all-targets --locked -- -D warnings

test/desktop:
	cd src-tauri && cargo test --locked

# Web console (http://localhost:1420); build/web writes the static export to out/ (serve it as nginx.conf does)
dev/web: deps
	pnpm dev

build/web: deps
	pnpm build

preview/web: build/web
	cd out && python3 -m http.server 1420

docker:
	docker build -t $(IMAGE) \
		--build-arg APP__API__URL=$(APP__API__URL) \
		--build-arg APP__ZITADEL__ISSUER=$(APP__ZITADEL__ISSUER) \
		--build-arg APP__ZITADEL__CLIENT_ID=$(APP__ZITADEL__CLIENT_ID) \
		--build-arg APP__ZITADEL__PROJECT_ID=$(APP__ZITADEL__PROJECT_ID) .

# Desktop app for the current OS
dev/desktop: deps
	pnpm tauri dev

build/desktop: deps
	pnpm tauri build

# Per-OS installers (Tauri does not cross-compile; output in src-tauri/target/release/bundle/)
fetch-agent:
ifeq ($(OS),Windows_NT)
	powershell -ExecutionPolicy Bypass -File scripts/fetch-agent.ps1
else
	bash scripts/fetch-agent.sh
endif

build/windows:
ifeq ($(OS),Windows_NT)
	$(MAKE) fetch-agent
	pnpm install
	pnpm tauri build --config src-tauri/tauri.windows.conf.json
else
	@echo "ERROR: build/windows debe ejecutarse en Windows" && exit 1
endif

build/macos:
ifeq ($(UNAME_S),Darwin)
	bash scripts/fetch-agent.sh
	pnpm install
	pnpm tauri build
else
	@echo "ERROR: build/macos debe ejecutarse en macOS" && exit 1
endif

build/linux:
ifeq ($(UNAME_S),Linux)
	bash scripts/fetch-agent.sh
	pnpm install
	pnpm tauri build
else
	@echo "ERROR: build/linux debe ejecutarse en Linux" && exit 1
endif

# Cleanup
clean:
ifeq ($(OS),Windows_NT)
	@if exist out $(RM) out
	@if exist .next $(RM) .next
	@if exist src-tauri\target $(RM) src-tauri\target
	@if exist src-tauri\binaries $(RM) src-tauri\binaries
else
	@$(RM) out .next src-tauri/target src-tauri/binaries
endif
