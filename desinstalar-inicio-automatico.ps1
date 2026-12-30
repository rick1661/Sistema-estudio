# Elimina el inicio automatico de CCNA 200-301 Study Hub y detiene el servidor en segundo plano
$StartupDir = [Environment]::GetFolderPath("Startup")
$ShortcutPath = Join-Path $StartupDir "CCNA Study Hub.lnk"

if (Test-Path $ShortcutPath) {
  Remove-Item $ShortcutPath -Force
  Write-Host "Acceso directo eliminado: $ShortcutPath" -ForegroundColor Yellow
} else {
  Write-Host "No se encontro acceso directo en Inicio." -ForegroundColor Gray
}

# Detener servidor PowerShell en segundo plano si esta activo
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object {
  $_.CommandLine -like "*\ccna-study-hub\iniciar-servidor.ps1*"
} | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
  Write-Host "Servidor en segundo plano detenido (PID $($_.ProcessId))." -ForegroundColor Green
}
