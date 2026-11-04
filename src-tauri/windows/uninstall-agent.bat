@echo off
rem Deja C:\Tramitedoc intacto (config.json, logs, assets) — solo detiene el
rem proceso y quita la tarea programada, igual que installer-hooks.nsh.
taskkill /f /im tramitedoc-agent.exe
schtasks /Delete /TN "TramitedocAgent" /F
exit /b 0
