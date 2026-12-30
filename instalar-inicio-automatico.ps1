# Instala el acceso directo de CCNA 200-301 Study Hub en la carpeta Inicio (Startup) de Windows
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$VbsPath = Join-Path $ProjectDir "iniciar-oculto.vbs"
$StartupDir = [Environment]::GetFolderPath("Startup")
$ShortcutPath = Join-Path $StartupDir "CCNA Study Hub.lnk"

$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "$env:SystemRoot\System32\wscript.exe"
$Shortcut.Arguments = "`"$VbsPath`""
$Shortcut.WorkingDirectory = $ProjectDir
$Shortcut.Description = "Inicia CCNA 200-301 Study Hub en http://localhost:8301 al arrancar Windows"
$Shortcut.Save()

Write-Host "Inicio automatico instalado correctamente en:" -ForegroundColor Green
Write-Host "  $ShortcutPath" -ForegroundColor Cyan
