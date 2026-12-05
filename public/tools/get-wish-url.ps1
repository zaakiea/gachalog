[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

try {
  Add-Type -AssemblyName System.Web
} catch {
  Write-Host "System.Web tidak tersedia. Jalankan script dengan Windows PowerShell 5.1." -ForegroundColor Red
  exit 1
}

try {
  $protocol = [Net.SecurityProtocolType]::Tls12
  if ([Enum]::GetNames([Net.SecurityProtocolType]) -contains "Tls13") {
    $protocol = $protocol -bor [Net.SecurityProtocolType]::Tls13
  }
  [Net.ServicePointManager]::SecurityProtocol = $protocol
} catch {
}

$chinaFolder = [string]([char]0x539f) + [string]([char]0x795e)
$globalLog = Join-Path $env:USERPROFILE "AppData\LocalLow\miHoYo\Genshin Impact\output_log.txt"
$chinaLog = Join-Path $env:USERPROFILE ("AppData\LocalLow\miHoYo\" + $chinaFolder + "\output_log.txt")

$logs = @()

if (Test-Path -LiteralPath $globalLog) {
  $logs += [pscustomobject]@{
    Path = $globalLog
    Label = "Global"
    Hosts = @("public-operation-hk4e-sg.hoyoverse.com", "hk4e-api-os.hoyoverse.com")
  }
}

if (Test-Path -LiteralPath $chinaLog) {
  $logs += [pscustomobject]@{
    Path = $chinaLog
    Label = "CN"
    Hosts = @("public-operation-hk4e.mihoyo.com", "hk4e-api.mihoyo.com")
  }
}

if ($logs.Count -eq 0) {
  Write-Host "Tidak menemukan output_log.txt Genshin Impact." -ForegroundColor Yellow
  Write-Host ""
  Write-Host "Langkah yang perlu dilakukan:"
  Write-Host "1. Buka Genshin Impact."
  Write-Host "2. Buka menu Wish, lalu Wish History."
  Write-Host "3. Tunggu halaman riwayat selesai dimuat."
  Write-Host "4. Jalankan script ini lagi."
  exit 1
}

$logs = $logs | Sort-Object { (Get-Item -LiteralPath $_.Path).LastWriteTime } -Descending

function Find-GameDataPath {
  param([string]$LogPath)

  $lines = Get-Content -LiteralPath $LogPath -Tail 8000 -ErrorAction Stop
  $matches = $lines | Select-String -Pattern '([A-Za-z]:[\\/].+?(GenshinImpact_Data|YuanShen_Data))' -AllMatches

  if (-not $matches) {
    $lines = Get-Content -LiteralPath $LogPath -ErrorAction Stop
    $matches = $lines | Select-String -Pattern '([A-Za-z]:[\\/].+?(GenshinImpact_Data|YuanShen_Data))' -AllMatches
  }

  if (-not $matches) {
    return $null
  }

  $paths = foreach ($line in $matches) {
    foreach ($match in $line.Matches) {
      $match.Value
    }
  }

  $path = @($paths)[-1]

  if (-not $path) {
    return $null
  }

  return ($path -replace '/', '\')
}

function Find-CacheFile {
  param([string]$GameDataPath)

  $webCaches = Join-Path -Path $GameDataPath -ChildPath "webCaches"

  if (-not (Test-Path -LiteralPath $webCaches -PathType Container)) {
    return $null
  }

  $versionDir = Get-ChildItem -LiteralPath $webCaches -Directory -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1

  if (-not $versionDir) {
    return $null
  }

  $cacheFile = Join-Path -Path $versionDir.FullName -ChildPath "Cache\Cache_Data\data_2"

  if (-not (Test-Path -LiteralPath $cacheFile -PathType Leaf)) {
    return $null
  }

  return $cacheFile
}

function Get-CandidateUrls {
  param([string]$CacheFile)

  $tempFile = Join-Path $env:TEMP ("pity-count-cache-" + [Guid]::NewGuid().ToString("N") + ".bin")

  try {
    Copy-Item -LiteralPath $CacheFile -Destination $tempFile -Force
    $content = Get-Content -LiteralPath $tempFile -Raw -Encoding UTF8
    $candidates = [regex]::Matches($content, "https?://[^\x00\s`"'<>]+?game_biz=hk4e_(global|cn)")

    $urls = foreach ($candidate in $candidates) {
      $url = $candidate.Value
      $url = $url.Replace("&amp;", "&")
      $url = $url.Replace("\u0026", "&")
      $url = $url.Replace("\u003d", "=")
      $url = $url.Replace("\/", "/")
      $url
    }

    return @($urls | Select-Object -Unique)
  } finally {
    Remove-Item -LiteralPath $tempFile -Force -ErrorAction SilentlyContinue
  }
}

function Test-WishUrl {
  param(
    [string]$Url,
    [string[]]$Hosts
  )

  foreach ($hostName in $Hosts) {
    try {
      $uri = [System.UriBuilder]::new($Url)
      $uri.Scheme = "https"
      $uri.Host = $hostName
      $uri.Port = -1
      $uri.Path = "/gacha_info/api/getGachaLog"
      $uri.Fragment = ""

      $params = [System.Web.HttpUtility]::ParseQueryString($uri.Query)
      $params.Set("lang", "en")
      $params.Set("gacha_type", "301")
      $params.Set("size", "5")
      $params.Set("page", "1")
      $params.Remove("end_id")
      $uri.Query = $params.ToString()

      $response = Invoke-WebRequest -Uri $uri.Uri.AbsoluteUri -UseBasicParsing -TimeoutSec 12 -ErrorAction Stop
      $json = $response.Content | ConvertFrom-Json

      if ($json.retcode -eq 0) {
        $uid = $null
        if ($json.data -and $json.data.list -and $json.data.list.Count -gt 0) {
          $uid = $json.data.list[0].uid
        }

        return [pscustomobject]@{
          Url = $Url
          Uid = $uid
          Host = $hostName
        }
      }
    } catch {
    }
  }

  return $null
}

$found = $null
$cacheFound = $false

foreach ($log in $logs) {
  Write-Host ("Membaca log " + $log.Label + "...") -ForegroundColor DarkGray

  try {
    $gameDataPath = Find-GameDataPath -LogPath $log.Path
  } catch {
    continue
  }

  if (-not $gameDataPath) {
    continue
  }

  $cacheFile = Find-CacheFile -GameDataPath $gameDataPath

  if (-not $cacheFile) {
    continue
  }

  $cacheFound = $true
  Write-Host "Mencari URL wish history di cache..." -ForegroundColor DarkGray

  try {
    $urls = @(Get-CandidateUrls -CacheFile $cacheFile)
  } catch {
    continue
  }

  if ($urls.Count -eq 0) {
    continue
  }

  [array]::Reverse($urls)
  $limit = [Math]::Min($urls.Count, 12)

  for ($index = 0; $index -lt $limit; $index++) {
    $url = $urls[$index]
    $position = $index + 1

    Write-Host ("Memeriksa URL " + $position + "/" + $limit + "...") -NoNewline

    $found = Test-WishUrl -Url $url -Hosts $log.Hosts

    if ($found) {
      Write-Host " OK" -ForegroundColor Green
      break
    }

    Write-Host " gagal" -ForegroundColor DarkGray
    Start-Sleep -Milliseconds 500
  }

  if ($found) {
    break
  }
}

if (-not $found) {
  Write-Host ""
  Write-Host "Tidak menemukan URL wish history yang masih valid." -ForegroundColor Yellow
  Write-Host ""

  if (-not $cacheFound) {
    Write-Host "Cache game tidak ditemukan. Pastikan folder webCaches ada dan game sudah dijalankan."
  } else {
    Write-Host "Kemungkinan authkey sudah kedaluwarsa atau Wish History belum dimuat."
  }

  Write-Host ""
  Write-Host "Coba langkah berikut:"
  Write-Host "1. Buka Genshin Impact."
  Write-Host "2. Buka Wish, lalu Wish History."
  Write-Host "3. Tunggu beberapa detik sampai riwayat tampil."
  Write-Host "4. Jalankan script ini lagi."
  exit 1
}

try {
  Set-Clipboard -Value $found.Url -ErrorAction Stop
} catch {
  Write-Host "URL ditemukan tetapi clipboard tidak dapat diakses." -ForegroundColor Red
  Write-Host "Tutup aplikasi lain yang mungkin mengunci clipboard, lalu coba lagi."
  exit 1
}

Write-Host ""
Write-Host "URL wish history berhasil disalin ke clipboard." -ForegroundColor Green

if ($found.Uid) {
  Write-Host ("UID terdeteksi: " + $found.Uid) -ForegroundColor DarkGray
}

Write-Host "Kembali ke Pity Count, buka dialog Import, lalu tempel URL tersebut." -ForegroundColor Cyan
Write-Host "Jangan bagikan URL ini. Authkey berlaku sekitar 24 jam." -ForegroundColor Yellow

exit 0
