# Detiene y reinicia limpiamente el servidor local de CCNA 200-301 Study Hub
param(
  [int]$Port = 8301,
  [switch]$NoBrowser
)

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ServerScript = Join-Path $ProjectDir "iniciar-servidor.ps1"

Write-Host "Deteniendo instancias activas de CCNA Study Hub..." -ForegroundColor Yellow
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object {
  $_.CommandLine -like "*\ccna-study-hub\iniciar-servidor.ps1*" -and $_.ProcessId -ne $PID
} | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
  Write-Host "  Proceso detenido (PID $($_.ProcessId))" -ForegroundColor Gray
}

Start-Sleep -Milliseconds 600

$ArgList = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$ServerScript`" -Port $Port"
if (-not $NoBrowser) {
  $ArgList += " -OpenBrowser"
}

Start-Process powershell.exe -ArgumentList $ArgList -WindowStyle Hidden
Start-Sleep -Milliseconds 1000

try {
  $Resp = Invoke-WebRequest -Uri "http://localhost:$Port/" -UseBasicParsing -TimeoutSec 3
  if ($Resp.StatusCode -eq 200) {
    Write-Host "CCNA 200-301 Study Hub reiniciado correctamente en http://localhost:$Port/" -ForegroundColor Green
  }
} catch {
  Write-Host "El servidor fue lanzado, verifica http://localhost:$Port/ en unos segundos." -ForegroundColor Yellow
}
