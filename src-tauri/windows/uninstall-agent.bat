@echo off
rem Leaves C:\Tramitedoc (config.json, logs, assets) intact; only stops the agent and removes the task.
taskkill /f /im tramitedoc-agent.exe
schtasks /Delete /TN "TramitedocAgent" /F
exit /b 0
