# Encode at the original dimensions and store a receipt. No resampling, painting or cropping.
param(
    [Parameter(Mandatory)][ValidatePattern('^[a-z][0-9]{2,3}$')][string]$Id,
    [Parameter(Mandatory)][string]$Source,
    [Parameter(Mandatory)][string]$Credit,
    [Parameter(Mandatory)][string]$Reference,
    [int]$Quality = 84
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$repo=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$lesson=Join-Path $repo 'lessons/secret-life-of-tracks'
$target=Join-Path $lesson "web/images/$Id.jpg"
$master=(Resolve-Path -LiteralPath $Source).Path
$image=[Drawing.Image]::FromFile($master)
try {
    $width=$image.Width
    $height=$image.Height
    $encoder=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
    $parameters=[Drawing.Imaging.EncoderParameters]::new(1)
    try {
        $parameters.Param[0]=[Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality,[long]$Quality)
        $image.Save($target,$encoder,$parameters)
    } finally { $parameters.Dispose() }
} finally { $image.Dispose() }

$catalogPath=Join-Path $lesson 'catalog.json'
$catalog=Get-Content -LiteralPath $catalogPath -Raw | ConvertFrom-Json -AsHashtable
$catalog[$Id]=[ordered]@{width=$width;height=$height;credit=$Credit}
$ordered=[ordered]@{}
foreach($name in ($catalog.Keys | Sort-Object)) { $ordered[$name]=$catalog[$name] }
$ordered | ConvertTo-Json | Set-Content -LiteralPath $catalogPath -Encoding utf8NoBOM
$records=Join-Path $PSScriptRoot 'production'
New-Item $records -ItemType Directory -Force | Out-Null
$receipt=[ordered]@{
  id=$Id
  reference=$Reference
  credit=$Credit
  master=(Split-Path -Leaf $master)
  sha256=(Get-FileHash -LiteralPath $master).Hash
  width=$width
  height=$height
  jpegQuality=$Quality
  file="web/images/$Id.jpg"
  jpegSha256=(Get-FileHash -LiteralPath $target).Hash
  bytes=(Get-Item -LiteralPath $target).Length
}
$receipt | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $records "$Id.json") -Encoding utf8NoBOM
Write-Output "$Id $width x $height $($receipt.bytes)"
