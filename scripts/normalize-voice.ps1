$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$sourceDir = Join-Path $root 'raw_voice_backup'
$fallbackSourceDir = Join-Path $root 'public\assets\audio\raw_voice'
$outputDir = Join-Path $root 'public\assets\audio\voice'

$ffmpeg = $env:FFMPEG_PATH
if (-not $ffmpeg) {
  $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
  if ($cmd) { $ffmpeg = $cmd.Source }
}
if (-not $ffmpeg) {
  $winget = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Recurse -Filter ffmpeg.exe -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty FullName
  if ($winget) { $ffmpeg = $winget }
}
if (-not $ffmpeg -or -not (Test-Path $ffmpeg)) {
  Write-Error "ffmpeg not found. Install it with: winget install --id Gyan.FFmpeg -e"
}

if (-not (Test-Path $sourceDir)) {
  $sourceDir = $fallbackSourceDir
}
if (-not (Test-Path $sourceDir)) {
  Write-Error "Voice source folder not found."
}

New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

$files = Get-ChildItem $sourceDir -File | Where-Object { $_.Extension -match '\.(m4a|wav|mp3|aac|ogg)$' } | Sort-Object Name
if (-not $files) {
  Write-Error "No source audio files in $sourceDir"
}

function Get-LoudnormStats([string]$path) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $stderr = & $ffmpeg -hide_banner -i $path -af 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json' -f null - 2>&1 | Out-String
  $ErrorActionPreference = $prev
  $match = [regex]::Match($stderr, '\{\s*"input_i"[\s\S]*?\}')
  if (-not $match.Success) {
    throw "Could not measure loudness for $path"
  }
  return $match.Value | ConvertFrom-Json
}

$ok = 0
foreach ($file in $files) {
  $out = Join-Path $outputDir ($file.BaseName + '.mp3')
  $stats = Get-LoudnormStats $file.FullName
  $filter = 'loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:' +
    "measured_I=$($stats.input_i):measured_TP=$($stats.input_tp):measured_LRA=$($stats.input_lra):measured_thresh=$($stats.input_thresh):offset=$($stats.target_offset)"
  & $ffmpeg -y -hide_banner -loglevel error -i $file.FullName -af $filter -ar 44100 -b:a 128k $out
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $out)) {
    Write-Error "Failed to process $($file.Name)"
  }
  $ok += 1
  Write-Output "OK $($file.BaseName).mp3"
}

Write-Output "Processed $ok files into $outputDir"
