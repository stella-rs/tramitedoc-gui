; Install the agent sidecar ($INSTDIR\tramitedoc-agent.exe, no triple suffix) to C:\Tramitedoc; logs each step.

!macro _LogLine text
  FileOpen $9 "C:\Tramitedoc\gui-install-log.txt" a
  FileSeek $9 0 END
  FileWrite $9 "${text}$\r$\n"
  FileClose $9
!macroend

!macro NSIS_HOOK_PREINSTALL
  CreateDirectory "C:\Tramitedoc"
  !insertmacro _LogLine "--- preinstall $\"Firma$\" ---"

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

  ; Same task as installer.iss: logon, ConsoleConnect and unlock, for ANY user (Principal = Users group).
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

  ; Start now instead of waiting for the next logon/unlock.
  Exec '"C:\Tramitedoc\tramitedoc-agent.exe"'
  !insertmacro _LogLine "--- postinstall fin ---"
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  DetailPrint "Deteniendo Tramitedoc Agent..."
  ExecWait '"$SYSDIR\taskkill.exe" /f /im tramitedoc-agent.exe'
  ExecWait '"$SYSDIR\schtasks.exe" /Delete /TN "TramitedocAgent" /F'
  ; Keep C:\Tramitedoc: it holds the user's config.json, logs and assets.
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
!macroend
