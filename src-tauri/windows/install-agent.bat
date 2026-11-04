@echo off
setlocal enabledelayedexpansion

rem Instala/actualiza el agente WebSocket headless (tramitedoc-agent) como
rem parte del MSI de Firma GRA. Invocado por la CustomAction "InstallAgentCA"
rem definida en windows/agent-install.wxs, con INSTALLDIR como %1.
rem
rem La ubicacion exacta del sidecar/resources dentro de INSTALLDIR para un
rem bundle MSI no esta confirmada (solo se verifico para el bundle NSIS, que
rem los deja como INSTALLDIR\tramitedoc-agent.exe e INSTALLDIR\assets\) —
rem por eso se revisan varias rutas candidatas y se deja constancia en el
rem log de cual se uso, en vez de asumir una sola.

set "INSTALLDIR=%~1"
set "LOG=C:\Tramitedoc\gui-install-log.txt"

if not exist "C:\Tramitedoc" mkdir "C:\Tramitedoc"
if not exist "C:\Tramitedoc\assets" mkdir "C:\Tramitedoc\assets"
if not exist "C:\Tramitedoc\logs" mkdir "C:\Tramitedoc\logs"

echo. >> "%LOG%"
echo --- install-agent.bat (MSI) --- >> "%LOG%"
echo INSTALLDIR=%INSTALLDIR% >> "%LOG%"

taskkill /f /im tramitedoc-agent.exe >> "%LOG%" 2>&1
schtasks /Delete /TN "TramitedocAgent" /F >> "%LOG%" 2>&1

set "AGENT_SRC="
if exist "%INSTALLDIR%tramitedoc-agent.exe" set "AGENT_SRC=%INSTALLDIR%tramitedoc-agent.exe"
if exist "%INSTALLDIR%resources\tramitedoc-agent.exe" set "AGENT_SRC=%INSTALLDIR%resources\tramitedoc-agent.exe"
if exist "%INSTALLDIR%tramitedoc-agent-x86_64-pc-windows-msvc.exe" set "AGENT_SRC=%INSTALLDIR%tramitedoc-agent-x86_64-pc-windows-msvc.exe"

if defined AGENT_SRC (
  echo Agente encontrado en: %AGENT_SRC% >> "%LOG%"
  copy /Y "%AGENT_SRC%" "C:\Tramitedoc\tramitedoc-agent.exe" >> "%LOG%" 2>&1
) else (
  echo ERROR: no se encontro el sidecar del agente dentro de %INSTALLDIR% >> "%LOG%"
)

set "ASSETS_SRC="
if exist "%INSTALLDIR%assets\logo.png" set "ASSETS_SRC=%INSTALLDIR%assets"
if exist "%INSTALLDIR%resources\assets\logo.png" set "ASSETS_SRC=%INSTALLDIR%resources\assets"

if defined ASSETS_SRC (
  echo Assets encontrados en: %ASSETS_SRC% >> "%LOG%"
  xcopy /Y /I "%ASSETS_SRC%\*.*" "C:\Tramitedoc\assets\" >> "%LOG%" 2>&1
) else (
  echo ERROR: no se encontraron assets dentro de %INSTALLDIR% >> "%LOG%"
)

rem Misma tarea programada que installer.iss / installer-hooks.nsh: arranca
rem en logon, Cambio Rapido de Usuario y desbloqueo de estacion, para
rem cualquier usuario de la maquina.
set "TASKXML=%TEMP%\tramitedoc-task.xml"
> "%TASKXML%" echo ^<?xml version="1.0" encoding="UTF-16"?^>
>> "%TASKXML%" echo ^<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"^>
>> "%TASKXML%" echo   ^<Triggers^>
>> "%TASKXML%" echo     ^<LogonTrigger^>^<Enabled^>true^</Enabled^>^</LogonTrigger^>
>> "%TASKXML%" echo     ^<SessionStateChangeTrigger^>^<Enabled^>true^</Enabled^>^<StateChange^>ConsoleConnect^</StateChange^>^</SessionStateChangeTrigger^>
>> "%TASKXML%" echo     ^<SessionStateChangeTrigger^>^<Enabled^>true^</Enabled^>^<StateChange^>SessionUnlock^</StateChange^>^</SessionStateChangeTrigger^>
>> "%TASKXML%" echo   ^</Triggers^>
>> "%TASKXML%" echo   ^<Principals^>
>> "%TASKXML%" echo     ^<Principal id="Author"^>^<GroupId^>S-1-5-32-545^</GroupId^>^<RunLevel^>LeastPrivilege^</RunLevel^>^</Principal^>
>> "%TASKXML%" echo   ^</Principals^>
>> "%TASKXML%" echo   ^<Settings^>
>> "%TASKXML%" echo     ^<MultipleInstancesPolicy^>Parallel^</MultipleInstancesPolicy^>
>> "%TASKXML%" echo     ^<DisallowStartIfOnBatteries^>false^</DisallowStartIfOnBatteries^>
>> "%TASKXML%" echo     ^<StopIfGoingOnBatteries^>false^</StopIfGoingOnBatteries^>
>> "%TASKXML%" echo     ^<ExecutionTimeLimit^>PT0S^</ExecutionTimeLimit^>
>> "%TASKXML%" echo   ^</Settings^>
>> "%TASKXML%" echo   ^<Actions Context="Author"^>
>> "%TASKXML%" echo     ^<Exec^>^<Command^>C:\Tramitedoc\tramitedoc-agent.exe^</Command^>^</Exec^>
>> "%TASKXML%" echo   ^</Actions^>
>> "%TASKXML%" echo ^</Task^>

schtasks /Create /TN "TramitedocAgent" /XML "%TASKXML%" /F >> "%LOG%" 2>&1
echo schtasks exit code: %ERRORLEVEL% >> "%LOG%"

start "" "C:\Tramitedoc\tramitedoc-agent.exe"

echo --- install-agent.bat fin --- >> "%LOG%"
endlocal
exit /b 0
