# Obtiene el binario del agente (tramitedoc-agent.exe) para empaquetarlo
# como sidecar de Tauri en el instalador de Windows.
#
# El agente vive en su propio repositorio (tramitedoc-agent) y publica sus
# binarios en R2 en cada release. Este script:
#   - si se define AGENT_BIN, copia ese archivo local (p. ej. un build propio:
#     ..\tramitedoc-agent\dist\tramitedoc-agent.exe);
#   - si no, descarga la versión AGENT_VERSION (o la última, leyendo
#     latest.json) desde AGENT_RELEASES_URL.
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File scripts/fetch-agent.ps1
#   $env:AGENT_VERSION="1.1.8"; powershell -File scripts/fetch-agent.ps1
#   $env:AGENT_BIN="..\tramitedoc-agent\dist\tramitedoc-agent.exe"; powershell -File scripts/fetch-agent.ps1

$ErrorActionPreference = "Stop"

$ReleasesUrl = if ($env:AGENT_RELEASES_URL) { $env:AGENT_RELEASES_URL.TrimEnd("/") } else { "https://pub-a33641c64e604943ba0aa9535af6c9a7.r2.dev" }
$Root = Split-Path -Parent $PSScriptRoot
$BinDir = Join-Path $Root "src-tauri\binaries"
# Tauri exige el sufijo con el target triple en externalBin.
$Dest = Join-Path $BinDir "tramitedoc-agent-x86_64-pc-windows-msvc.exe"

New-Item -ItemType Directory -Force -Path $BinDir | Out-Null

if ($env:AGENT_BIN) {
    if (-not (Test-Path $env:AGENT_BIN)) { throw "AGENT_BIN no existe: $env:AGENT_BIN" }
    Copy-Item -Force $env:AGENT_BIN $Dest
    Write-Host "Agente copiado desde $env:AGENT_BIN -> $Dest"
    exit 0
}

$Version = $env:AGENT_VERSION
if (-not $Version) {
    $latest = Invoke-RestMethod -Uri "$ReleasesUrl/latest.json" -Headers @{ "Cache-Control" = "no-cache" }
    $Version = $latest.version
}
$Version = $Version.TrimStart("v")

$Url = "$ReleasesUrl/v$Version/tramitedoc-agent.exe"
Write-Host "Descargando agente v$Version desde $Url"
Invoke-WebRequest -Uri $Url -OutFile $Dest -UseBasicParsing
Write-Host "Agente v$Version -> $Dest"
