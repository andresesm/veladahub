$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot

Write-Host '=== VeladaHUB: verificacion estructural ===' -ForegroundColor Cyan
Write-Host ''

& (Join-Path $PSScriptRoot 'build-source.ps1') -VerifyOnly

$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
  Write-Host ''
  Write-Host 'Validando sintaxis, DOM y contratos runtime con Node...' -ForegroundColor Cyan
  & $node.Path (Join-Path $PSScriptRoot 'verify-project.mjs')
  if ($LASTEXITCODE -ne 0) {
    throw "verify-project.mjs fallo con codigo $LASTEXITCODE"
  }

  Write-Host ''
  Write-Host 'Ejecutando smoke test de carga secuencial de modulos...' -ForegroundColor Cyan
  & $node.Path (Join-Path $PSScriptRoot 'smoke-runtime.mjs')
  if ($LASTEXITCODE -ne 0) {
    throw "smoke-runtime.mjs fallo con codigo $LASTEXITCODE"
  }
}
else {
  Write-Host ''
  Write-Host 'AVISO: Node no esta instalado; se omiten checks de sintaxis/DOM/smoke runtime.' -ForegroundColor Yellow
  Write-Host 'La paridad del bundle y de styles.css si fue verificada.' -ForegroundColor Yellow
}

Write-Host ''
Write-Host 'Verificacion completada.' -ForegroundColor Green
