; Hooks NSIS que hacen que el instalador de Firma GRA también instale
; (o actualice) el agente WebSocket headless (tramitedoc-agent), sin
; depender de su propio instalador Inno Setup por separado.
;
; El agente viaja como "sidecar" de Tauri (bundle.externalBin en
; tauri.windows.conf.json). A diferencia de macOS/Linux, en Windows Tauri
; instala el sidecar SIN el sufijo de target-triple: queda como
; "$INSTDIR\tramitedoc-agent.exe" tal cual (confirmado inspeccionando una
; instalación real — no asumido). Los resources (bundle.resources) quedan
; directo en "$INSTDIR\assets\", no bajo una subcarpeta "resources\".
;
; Se copian ambos a C:\Tramitedoc — la misma ruta fija que usa
; scripts/install-windows.ps1 / installers/windows/installer.iss — para que
; un equipo que ya tenía el agente instalado por separado (config.json,
; certificados ya vistos) siga funcionando igual.
;
; Cada paso deja rastro en C:\Tramitedoc\gui-install-log.txt: si algo vuelve
; a fallar, ese archivo dice exactamente qué paso fue y con qué código de
; salida, sin depender de pescar el detalle del instalador en vivo.
;
; Referencia de los hooks disponibles:
; https://v2.tauri.app/distribute/windows-installer/#installer-hooks

!macro _LogLine text
  FileOpen $9 "C:\Tramitedoc\gui-install-log.txt" a
  FileSeek $9 0 END
  FileWrite $9 "${text}$\r$\n"
  FileClose $9
!macroend

!macro NSIS_HOOK_PREINSTALL
  CreateDirectory "C:\Tramitedoc"
  !insertmacro _LogLine "--- preinstall $\"Firma GRA$\" ---"

  DetailPrint "Deteniendo Tramitedoc Agent si está en ejecución..."
  ExecWait '"$SYSDIR\taskkill.exe" /f /im tramitedoc-agent.exe' $8
  !insertmacro _LogLine "taskkill tramitedoc-agent.exe -> $8"

  ExecWait '"$SYSDIR\schtasks.exe" /Delete /TN "TramitedocAgent" /F' $8
  !insertmacro _LogLine "schtasks /Delete TramitedocAgent -> $8"
!macroend

!macro NSIS_HOOK_POSTINSTALL
  DetailPrint "Instalando Tramitedoc Agent..."
  !insertmacro _LogLine "--- postinstall ---"

  CreateDirectory "C:\Tramitedoc"
  CreateDirectory "C:\Tramitedoc\assets"
  CreateDirectory "C:\Tramitedoc\logs"

  IfFileExists "$INSTDIR\tramitedoc-agent.exe" 0 +3
    !insertmacro _LogLine "sidecar encontrado en $INSTDIR\tramitedoc-agent.exe"
    Goto agent_found
  !insertmacro _LogLine "ERROR: no se encontro $INSTDIR\tramitedoc-agent.exe (sidecar no bundleado)"
  agent_found:
  CopyFiles /SILENT "$INSTDIR\tramitedoc-agent.exe" "C:\Tramitedoc\tramitedoc-agent.exe"
  IfFileExists "C:\Tramitedoc\tramitedoc-agent.exe" 0 +3
    !insertmacro _LogLine "copiado OK a C:\Tramitedoc\tramitedoc-agent.exe"
    Goto agent_copied
  !insertmacro _LogLine "ERROR: la copia a C:\Tramitedoc\tramitedoc-agent.exe no dejo el archivo ahi"
  agent_copied:

  IfFileExists "$INSTDIR\assets\logo.png" 0 +3
    !insertmacro _LogLine "assets encontrados en $INSTDIR\assets"
    Goto assets_found
  !insertmacro _LogLine "ERROR: no se encontro $INSTDIR\assets\logo.png (resources no bundleados ahi)"
  assets_found:
  CopyFiles /SILENT "$INSTDIR\assets\*.*" "C:\Tramitedoc\assets\"

  ; Misma tarea programada que registra installer.iss: arranca en logon
  ; normal, Cambio Rápido de Usuario (ConsoleConnect) y desbloqueo de
  ; estación, para CUALQUIER usuario de la máquina (Principal = grupo
  ; Users), no solo quien corrió el instalador.
  FileOpen $0 "$PLUGINSDIR\tramitedoc-task.xml" w
  FileWrite $0 '<?xml version="1.0" encoding="UTF-16"?>$\r$\n'
  FileWrite $0 '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">$\r$\n'
  FileWrite $0 '  <Triggers>$\r$\n'
  FileWrite $0 '    <LogonTrigger><Enabled>true</Enabled></LogonTrigger>$\r$\n'
  FileWrite $0 '    <SessionStateChangeTrigger><Enabled>true</Enabled><StateChange>ConsoleConnect</StateChange></SessionStateChangeTrigger>$\r$\n'
  FileWrite $0 '    <SessionStateChangeTrigger><Enabled>true</Enabled><StateChange>SessionUnlock</StateChange></SessionStateChangeTrigger>$\r$\n'
  FileWrite $0 '  </Triggers>$\r$\n'
  FileWrite $0 '  <Principals>$\r$\n'
  FileWrite $0 '    <Principal id="Author"><GroupId>S-1-5-32-545</GroupId><RunLevel>LeastPrivilege</RunLevel></Principal>$\r$\n'
  FileWrite $0 '  </Principals>$\r$\n'
  FileWrite $0 '  <Settings>$\r$\n'
  FileWrite $0 '    <MultipleInstancesPolicy>Parallel</MultipleInstancesPolicy>$\r$\n'
  FileWrite $0 '    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>$\r$\n'
  FileWrite $0 '    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>$\r$\n'
  FileWrite $0 '    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>$\r$\n'
  FileWrite $0 '  </Settings>$\r$\n'
  FileWrite $0 '  <Actions Context="Author">$\r$\n'
  FileWrite $0 '    <Exec><Command>C:\Tramitedoc\tramitedoc-agent.exe</Command></Exec>$\r$\n'
  FileWrite $0 '  </Actions>$\r$\n'
  FileWrite $0 '</Task>'
  FileClose $0
  !insertmacro _LogLine "XML de tarea escrito en $PLUGINSDIR\tramitedoc-task.xml"

  ExecWait '"$SYSDIR\schtasks.exe" /Create /TN "TramitedocAgent" /XML "$PLUGINSDIR\tramitedoc-task.xml" /F' $8
  !insertmacro _LogLine "schtasks /Create TramitedocAgent -> $8"

  ; Arrancarlo ya, no esperar al próximo logon/desbloqueo.
  Exec '"C:\Tramitedoc\tramitedoc-agent.exe"'
  !insertmacro _LogLine "--- postinstall fin ---"
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DetailPrint "Deteniendo Tramitedoc Agent..."
  ExecWait '"$SYSDIR\taskkill.exe" /f /im tramitedoc-agent.exe'
  ExecWait '"$SYSDIR\schtasks.exe" /Delete /TN "TramitedocAgent" /F'
  ; No se borra C:\Tramitedoc: ahí viven config.json, logs y los assets del
  ; usuario — desinstalar la app de escritorio no debe perder eso.
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
!macroend
