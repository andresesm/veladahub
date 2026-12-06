param(
  [switch]$VerifyOnly
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot

function Write-BoxingBundle {
  param(
    [Parameter(Mandatory = $true)][string]$SourceDir,
    [Parameter(Mandatory = $true)][string]$OutputPath,
    [switch]$VerifyOnly
  )

  $files = Get-ChildItem -Path $SourceDir -Filter '*.js' -File | Sort-Object Name
  if (-not $files -or $files.Count -eq 0) {
    throw "No se encontraron modulos JS en $SourceDir"
  }

  $temp = [System.IO.Path]::GetTempFileName()
  $utf8 = New-Object System.Text.UTF8Encoding($false)

  try {
    $stream = [System.IO.File]::Open($temp, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
    try {
      $prefix = $utf8.GetBytes("(() => {`n")
      $stream.Write($prefix, 0, $prefix.Length)

      foreach ($file in $files) {
        $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
        $stream.Write($bytes, 0, $bytes.Length)
        if ($bytes.Length -eq 0 -or $bytes[$bytes.Length - 1] -ne 10) {
          $newline = $utf8.GetBytes("`n")
          $stream.Write($newline, 0, $newline.Length)
        }
      }

      $suffix = $utf8.GetBytes("})();`n")
      $stream.Write($suffix, 0, $suffix.Length)
    }
    finally {
      $stream.Dispose()
    }

    if ($VerifyOnly) {
      if (-not (Test-Path $OutputPath)) {
        throw "No existe el bundle legacy para verificar: $OutputPath"
      }
      $sourceHash = (Get-FileHash -Algorithm SHA256 $temp).Hash
      $runtimeHash = (Get-FileHash -Algorithm SHA256 $OutputPath).Hash
      if ($sourceHash -ne $runtimeHash) {
        throw "boxing.js no coincide con los modulos de src\boxing"
      }
      Write-Host "OK  boxing.js coincide con el bundle generado desde src\boxing." -ForegroundColor Green
      return
    }

    [System.IO.File]::Copy($temp, $OutputPath, $true)
    Write-Host "BUILD  $OutputPath" -ForegroundColor Cyan
  }
  finally {
    Remove-Item $temp -Force -ErrorAction SilentlyContinue
  }
}

function Join-BinaryParts {
  param(
    [Parameter(Mandatory = $true)][string]$SourceDir,
    [Parameter(Mandatory = $true)][string]$Pattern,
    [Parameter(Mandatory = $true)][string]$OutputPath,
    [switch]$VerifyOnly
  )

  $files = Get-ChildItem -Path $SourceDir -Filter $Pattern -File | Sort-Object Name
  if (-not $files -or $files.Count -eq 0) {
    throw "No se encontraron partes en $SourceDir con patron $Pattern"
  }

  $temp = [System.IO.Path]::GetTempFileName()
  try {
    $stream = [System.IO.File]::Open($temp, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
    try {
      foreach ($file in $files) {
        $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
        $stream.Write($bytes, 0, $bytes.Length)
      }
    }
    finally {
      $stream.Dispose()
    }

    if ($VerifyOnly) {
      if (-not (Test-Path $OutputPath)) {
        throw "No existe el archivo runtime para verificar: $OutputPath"
      }
      $sourceHash = (Get-FileHash -Algorithm SHA256 $temp).Hash
      $runtimeHash = (Get-FileHash -Algorithm SHA256 $OutputPath).Hash
      if ($sourceHash -ne $runtimeHash) {
        throw "El runtime no coincide con las fuentes parciales: $OutputPath"
      }
      Write-Host "OK  $([System.IO.Path]::GetFileName($OutputPath)) coincide byte por byte con sus partes." -ForegroundColor Green
      return
    }

    [System.IO.File]::Copy($temp, $OutputPath, $true)
    Write-Host "BUILD  $OutputPath" -ForegroundColor Cyan
  }
  finally {
    Remove-Item $temp -Force -ErrorAction SilentlyContinue
  }
}

$boxingSource = Join-Path $Root 'src\boxing'
$stylesSource = Join-Path $Root 'src\styles'
$boxingOutput = Join-Path $Root 'boxing.js'
$stylesOutput = Join-Path $Root 'styles.css'

Write-BoxingBundle -SourceDir $boxingSource -OutputPath $boxingOutput -VerifyOnly:$VerifyOnly
Join-BinaryParts -SourceDir $stylesSource -Pattern '*.part.css' -OutputPath $stylesOutput -VerifyOnly:$VerifyOnly

if (-not $VerifyOnly) {
  Write-Host ''
  Write-Host 'Build completado.' -ForegroundColor Green
  Write-Host 'Nota: index.html carga los modulos src\boxing\*.js directamente.' -ForegroundColor DarkGray
  Write-Host 'boxing.js queda como bundle de compatibilidad/rollback y no debe cargarse junto con los modulos.' -ForegroundColor DarkGray
  Write-Host 'Ejecuta tools\verify-project.ps1 para validar contratos y sintaxis.'
}
