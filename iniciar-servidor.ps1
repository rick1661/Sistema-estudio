# Servidor web local + Base de Datos persistente en disco para CCNA 200-301 Study Hub
param(
  [int]$Port = 8301,
  [switch]$OpenBrowser
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataDir = Join-Path $Root "data"
$ProgressDir = Join-Path $DataDir "progress"
$UsersFile = Join-Path $DataDir "users.json"
$SessionFile = Join-Path $DataDir "session.json"
$TransCacheDir = Join-Path $DataDir "translations"
$PageTransDir = Join-Path $TransCacheDir "pages"
$Prefix = "http://localhost:$Port/"

# Crear estructura de base de datos en disco si no existe
if (-not (Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir -Force | Out-Null }
if (-not (Test-Path $ProgressDir)) { New-Item -ItemType Directory -Path $ProgressDir -Force | Out-Null }
if (-not (Test-Path $TransCacheDir)) { New-Item -ItemType Directory -Path $TransCacheDir -Force | Out-Null }
if (-not (Test-Path $PageTransDir)) { New-Item -ItemType Directory -Path $PageTransDir -Force | Out-Null }

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Web.Extensions -ErrorAction SilentlyContinue

function Get-TextHash([string]$Text) {
  $Sha = [System.Security.Cryptography.SHA256]::Create()
  try {
    $Bytes = $Sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($Text))
    return ([System.BitConverter]::ToString($Bytes) -replace "-", "").Substring(0, 24).ToLower()
  } finally {
    $Sha.Dispose()
  }
}

function Split-IntoChunks([string]$Text, [int]$MaxLen = 420) {
  $Chunks = New-Object System.Collections.Generic.List[string]
  $Paragraphs = $Text -split "\r?\n\r?\n+"
  foreach ($Para in $Paragraphs) {
    $Clean = ($Para -replace "\s+", " ").Trim()
    if (-not $Clean) { continue }
    if ($Clean.Length -le $MaxLen) {
      $Chunks.Add($Clean)
      continue
    }
    $Sentences = $Clean -split '(?<=[\.\!\?\:])\s+'
    $Buf = ""
    foreach ($S in $Sentences) {
      if ($S.Length -gt $MaxLen) {
        if ($Buf) { $Chunks.Add($Buf.Trim()); $Buf = "" }
        $Words = $S -split '\s+'
        foreach ($W in $Words) {
          if (($Buf.Length + $W.Length + 1) -gt $MaxLen) {
            if ($Buf) { $Chunks.Add($Buf.Trim()) }
            $Buf = $W
          } else {
            $Buf = if ($Buf) { "$Buf $W" } else { $W }
          }
        }
      } elseif (($Buf.Length + $S.Length + 1) -gt $MaxLen) {
        if ($Buf) { $Chunks.Add($Buf.Trim()) }
        $Buf = $S
      } else {
        $Buf = if ($Buf) { "$Buf $S" } else { $S }
      }
    }
    if ($Buf) { $Chunks.Add($Buf.Trim()) }
  }
  return ,$Chunks
}

function Translate-ChunkMultiProvider([string]$Chunk) {
  $Esc = [System.Uri]::EscapeDataString($Chunk)
  $Ua = @{ "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }

  # Proveedor 1: Google dict-chrome-ex (alta calidad y bloques amplios)
  try {
    $Url1 = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=es&q=$Esc"
    $Resp1 = Invoke-RestMethod -Uri $Url1 -Headers $Ua -TimeoutSec 10
    if ($Resp1 -is [string] -and -not [string]::IsNullOrWhiteSpace($Resp1)) {
      return [System.Net.WebUtility]::HtmlDecode($Resp1)
    }
    if ($Resp1 -is [System.Array] -and $Resp1.Length -gt 0) {
      $Joined = ($Resp1 | ForEach-Object { if ($_ -is [System.Array]) { $_[0] } else { [string]$_ } }) -join ""
      if (-not [string]::IsNullOrWhiteSpace($Joined)) {
        return [System.Net.WebUtility]::HtmlDecode($Joined)
      }
    }
  } catch {
    # Caer a proveedor 2
  }

  # Proveedor 2 (Respaldo): MyMemory con parametro 'de=' (cuota gratuita 10x mayor)
  $SubChunks = if ($Chunk.Length -gt 420) { Split-IntoChunks $Chunk 420 } else { @($Chunk) }
  $OutParts = New-Object System.Collections.Generic.List[string]
  foreach ($Sub in $SubChunks) {
    $EscSub = [System.Uri]::EscapeDataString($Sub)
    $Url2 = "https://api.mymemory.translated.net/get?q=$EscSub&langpair=en|es&de=ccnastudyhub@example.org"
    $Resp2 = Invoke-RestMethod -Uri $Url2 -TimeoutSec 10
    if ($Resp2 -and $Resp2.responseData -and $Resp2.responseData.translatedText) {
      $Txt2 = [System.Net.WebUtility]::HtmlDecode([string]$Resp2.responseData.translatedText)
      if ($Txt2 -match "MYMEMORY WARNING") {
        throw "Cuota temporal de traducción alcanzada. Intenta de nuevo en unos minutos."
      }
      $OutParts.Add($Txt2)
    } else {
      throw "Respuesta vacía del proveedor de traducción."
    }
  }
  return ($OutParts -join " ")
}

function Translate-EnToEs([string]$Text) {
  $Trimmed = $Text.Trim()
  if (-not $Trimmed) { return @{ ok = $true; translated = ""; cached = $true } }
  $Hash = Get-TextHash $Trimmed
  $CachePath = Join-Path $TransCacheDir "$Hash.txt"
  if (Test-Path $CachePath -PathType Leaf) {
    $CachedText = [System.IO.File]::ReadAllText($CachePath, $Utf8NoBom)
    if ($CachedText -and $CachedText -notmatch "MYMEMORY WARNING") {
      return @{ ok = $true; translated = $CachedText; cached = $true }
    }
  }

  $Chunks = Split-IntoChunks $Trimmed 1100
  $TranslatedParts = New-Object System.Collections.Generic.List[string]
  foreach ($Chunk in $Chunks) {
    $TranslatedParts.Add((Translate-ChunkMultiProvider $Chunk))
  }
  $FullResult = $TranslatedParts -join "`n`n"
  Write-AtomicUtf8 $CachePath $FullResult
  return @{ ok = $true; translated = $FullResult; cached = $false }
}

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-AtomicUtf8([string]$Path, [string]$Content) {
  $TmpPath = "$Path.tmp"
  $BakPath = "$Path.bak"
  [System.IO.File]::WriteAllText($TmpPath, $Content, $Utf8NoBom)
  if (Test-Path $Path) {
    Copy-Item -Path $Path -Destination $BakPath -Force -ErrorAction SilentlyContinue
  }
  Move-Item -Path $TmpPath -Destination $Path -Force
}

function Read-Utf8OrDefault([string]$Path, [string]$DefaultJson) {
  if (Test-Path $Path -PathType Leaf) {
    $Txt = [System.IO.File]::ReadAllText($Path, $Utf8NoBom)
    if (-not [string]::IsNullOrWhiteSpace($Txt)) { return $Txt }
  }
  return $DefaultJson
}

function Read-RequestBody($Request) {
  $Reader = New-Object System.IO.StreamReader($Request.InputStream, $Utf8NoBom)
  try {
    return $Reader.ReadToEnd()
  } finally {
    $Reader.Close()
  }
}

function Send-Json($Response, [int]$StatusCode, [string]$JsonBody) {
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
  $Bytes = $Utf8NoBom.GetBytes($JsonBody)
  $Response.ContentLength64 = $Bytes.Length
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
}

# Inicializar archivos base si no existen
if (-not (Test-Path $UsersFile)) { Write-AtomicUtf8 $UsersFile "[]" }
if (-not (Test-Path $SessionFile)) { Write-AtomicUtf8 $SessionFile '{"activeUserId":null}' }

# Evitar instancias duplicadas si el puerto ya está activo
try {
  $TcpCheck = New-Object System.Net.Sockets.TcpClient
  $Async = $TcpCheck.BeginConnect("127.0.0.1", $Port, $null, $null)
  if ($Async.AsyncWaitHandle.WaitOne(250, $false)) {
    $TcpCheck.EndConnect($Async)
    $TcpCheck.Close()
    if ($OpenBrowser) { Start-Process $Prefix }
    exit 0
  }
  $TcpCheck.Close()
} catch {
  # Puerto libre, continuar
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  CCNA 200-301 Study Hub activo en $Prefix" -ForegroundColor Green
Write-Host "  Base de datos en disco: $DataDir" -ForegroundColor Cyan
Write-Host "  Presiona Ctrl + C para detener el servidor." -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

if ($OpenBrowser) {
  Start-Process $Prefix
}

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".pdf"  = "application/pdf"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    try {
      $Req = $Context.Request
      $Res = $Context.Response
      $Method = $Req.HttpMethod.ToUpper()
      $ReqPath = $Req.Url.LocalPath

      # ==================== REST API DE BASE DE DATOS ====================
      if ($ReqPath.StartsWith("/api/")) {
        if ($ReqPath -eq "/api/health" -and $Method -eq "GET") {
          $SafeDir = $DataDir -replace "\\", "\\\\"
          Send-Json $Res 200 "{`"ok`":true,`"storage`":`"disk-db`",`"dataDir`":`"$SafeDir`"}"
        }
        elseif ($ReqPath -eq "/api/pdf-info" -and $Method -eq "GET") {
          $AllPdfs = @(Get-ChildItem -Path $Root -Filter "*.pdf" -File)
          $Vol1 = $AllPdfs | Where-Object { $_.Name -ieq "CCNA.pdf" -or $_.Name -match "vol\.?\s*1" } | Select-Object -First 1
          $Vol2 = $AllPdfs | Where-Object { $_.Name -match "vol\.?[-_\s]*2" } | Select-Object -First 1
          if (-not $Vol1 -and $AllPdfs.Count -gt 0) {
            $Vol1 = $AllPdfs | Where-Object { -not $Vol2 -or $_.Name -ne $Vol2.Name } | Select-Object -First 1
          }
          $Serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
          $PayloadObj = @{
            found = [bool]($Vol1 -or $Vol2)
            name  = if ($Vol1) { $Vol1.Name } elseif ($Vol2) { $Vol2.Name } else { $null }
            url   = if ($Vol1) { "/" + [System.Uri]::EscapeDataString($Vol1.Name) } elseif ($Vol2) { "/" + [System.Uri]::EscapeDataString($Vol2.Name) } else { $null }
            vol1  = if ($Vol1) { @{ name = $Vol1.Name; url = "/" + [System.Uri]::EscapeDataString($Vol1.Name); size = $Vol1.Length } } else { $null }
            vol2  = if ($Vol2) { @{ name = $Vol2.Name; url = "/" + [System.Uri]::EscapeDataString($Vol2.Name); size = $Vol2.Length } } else { $null }
          }
          Send-Json $Res 200 ($Serializer.Serialize($PayloadObj))
        }
        elseif ($ReqPath -match '^/api/page-translation/v(\d+)/(\d+)$') {
          $Vol = $Matches[1]
          $Pg = $Matches[2]
          $PageFile = Join-Path $PageTransDir "v${Vol}_p${Pg}.txt"
          $Serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
          if ($Method -eq "GET") {
            if (Test-Path $PageFile -PathType Leaf) {
              $Txt = [System.IO.File]::ReadAllText($PageFile, $Utf8NoBom)
              $SavedAt = (Get-Item $PageFile).LastWriteTime.ToString("yyyy-MM-dd HH:mm")
              Send-Json $Res 200 ($Serializer.Serialize(@{ ok = $true; found = $true; translated = $Txt; savedAt = $SavedAt }))
            } else {
              Send-Json $Res 200 '{"ok":true,"found":false}'
            }
          }
          elseif ($Method -eq "DELETE") {
            if (Test-Path $PageFile) { Remove-Item $PageFile -Force -ErrorAction SilentlyContinue }
            Send-Json $Res 200 '{"ok":true}'
          }
          else {
            Send-Json $Res 405 '{"ok":false,"error":"Method Not Allowed"}'
          }
        }
        elseif ($ReqPath -eq "/api/translate" -and $Method -eq "POST") {
          $Body = Read-RequestBody $Req
          try {
            $Parsed = $Body | ConvertFrom-Json
            $SourceText = [string]$Parsed.text
            $PageVol = $Parsed.vol
            $PageNum = $Parsed.page
            $ForceRetranslate = [bool]$Parsed.force
            if ([string]::IsNullOrWhiteSpace($SourceText)) {
              Send-Json $Res 400 '{"ok":false,"error":"Texto vacío"}'
            } else {
              if ($SourceText.Length -gt 6000) { $SourceText = $SourceText.Substring(0, 6000) }
              $PageFile = if ($PageVol -and $PageNum) { Join-Path $PageTransDir ("v{0}_p{1}.txt" -f [int]$PageVol, [int]$PageNum) } else { $null }
              if ($PageFile -and (-not $ForceRetranslate) -and (Test-Path $PageFile -PathType Leaf)) {
                $SavedTxt = [System.IO.File]::ReadAllText($PageFile, $Utf8NoBom)
                $TrRes = @{ ok = $true; translated = $SavedTxt; cached = $true; savedLocally = $true }
              } else {
                if ($ForceRetranslate) {
                  $Hash = Get-TextHash $SourceText.Trim()
                  $HashPath = Join-Path $TransCacheDir "$Hash.txt"
                  if (Test-Path $HashPath) { Remove-Item $HashPath -Force -ErrorAction SilentlyContinue }
                }
                $TrRes = Translate-EnToEs $SourceText
                if ($PageFile -and $TrRes.ok -and $TrRes.translated) {
                  Write-AtomicUtf8 $PageFile $TrRes.translated
                  $TrRes["savedLocally"] = $true
                }
              }
              $Serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
              $OutJson = $Serializer.Serialize($TrRes)
              Send-Json $Res 200 $OutJson
            }
          } catch {
            $ErrMsg = ($_.Exception.Message -replace '"', '\"' -replace "`r|`n", " ")
            Send-Json $Res 502 "{`"ok`":false,`"error`":`"No se pudo traducir (verifica conexión a Internet): $ErrMsg`"}"
          }
        }
        elseif ($ReqPath -eq "/api/state" -and $Method -eq "GET") {
          $UsersJson = Read-Utf8OrDefault $UsersFile "[]"
          $SessionJson = Read-Utf8OrDefault $SessionFile '{"activeUserId":null}'
          $ProgEntries = @()
          if (Test-Path $ProgressDir) {
            Get-ChildItem -Path $ProgressDir -Filter "*.json" -File | ForEach-Object {
              $Uid = [System.IO.Path]::GetFileNameWithoutExtension($_.Name)
              if ($Uid -match '^[a-zA-Z0-9_-]+$') {
                $Raw = Read-Utf8OrDefault $_.FullName "{}"
                $ProgEntries += "`"$Uid`":$Raw"
              }
            }
          }
          $ProgMapJson = "{" + ($ProgEntries -join ",") + "}"
          $Payload = "{`"ok`":true,`"users`":$UsersJson,`"session`":$SessionJson,`"progressByUser`":$ProgMapJson}"
          Send-Json $Res 200 $Payload
        }
        elseif ($ReqPath -eq "/api/users" -and $Method -eq "PUT") {
          $Body = Read-RequestBody $Req
          if ([string]::IsNullOrWhiteSpace($Body)) {
            Send-Json $Res 400 '{"ok":false,"error":"Empty body"}'
          } else {
            Write-AtomicUtf8 $UsersFile $Body
            Send-Json $Res 200 '{"ok":true}'
          }
        }
        elseif ($ReqPath -eq "/api/session" -and $Method -eq "PUT") {
          $Body = Read-RequestBody $Req
          if ([string]::IsNullOrWhiteSpace($Body)) {
            Send-Json $Res 400 '{"ok":false,"error":"Empty body"}'
          } else {
            Write-AtomicUtf8 $SessionFile $Body
            Send-Json $Res 200 '{"ok":true}'
          }
        }
        elseif ($ReqPath -match '^/api/progress/([a-zA-Z0-9_-]+)$') {
          $Uid = $Matches[1]
          $UserProgFile = Join-Path $ProgressDir "$Uid.json"
          if ($Method -eq "GET") {
            $Raw = Read-Utf8OrDefault $UserProgFile "{}"
            Send-Json $Res 200 $Raw
          }
          elseif ($Method -eq "PUT") {
            $Body = Read-RequestBody $Req
            if ([string]::IsNullOrWhiteSpace($Body)) {
              Send-Json $Res 400 '{"ok":false,"error":"Empty body"}'
            } else {
              Write-AtomicUtf8 $UserProgFile $Body
              Send-Json $Res 200 '{"ok":true}'
            }
          }
          elseif ($Method -eq "DELETE") {
            if (Test-Path $UserProgFile) { Remove-Item $UserProgFile -Force -ErrorAction SilentlyContinue }
            if (Test-Path "$UserProgFile.bak") { Remove-Item "$UserProgFile.bak" -Force -ErrorAction SilentlyContinue }
            Send-Json $Res 200 '{"ok":true}'
          }
          else {
            Send-Json $Res 405 '{"ok":false,"error":"Method Not Allowed"}'
          }
        }
        else {
          Send-Json $Res 404 '{"ok":false,"error":"API endpoint not found"}'
        }

        $Res.OutputStream.Close()
        continue
      }

      # ==================== ARCHIVOS ESTÁTICOS ====================
      if ($ReqPath -eq "/") { $ReqPath = "/index.html" }
      $DecodedPath = [System.Uri]::UnescapeDataString($ReqPath)
      $SafeRel = $DecodedPath.TrimStart("/") -replace "/", "\"
      $FilePath = Join-Path $Root $SafeRel

      if ((Test-Path $FilePath -PathType Leaf)) {
        $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
        $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
        if ($Ext -eq ".pdf") {
          $Res.Headers["Content-Disposition"] = "inline"
          $Res.Headers["Cache-Control"] = "public, max-age=3600"
        } else {
          $Res.Headers["Cache-Control"] = "no-cache"
        }
        if ($Method -eq "HEAD") {
          $Res.ContentLength64 = (Get-Item $FilePath).Length
        } else {
          $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
          $Res.ContentLength64 = $Bytes.Length
          $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
        }
      } else {
        $Res.StatusCode = 404
        $Msg = $Utf8NoBom.GetBytes("404 Not Found")
        $Res.ContentLength64 = $Msg.Length
        $Res.OutputStream.Write($Msg, 0, $Msg.Length)
      }
      $Res.OutputStream.Close()
    } catch {
      # Ignorar desconexiones abruptas del navegador
    }
  }
} finally {
  $Listener.Stop()
}
