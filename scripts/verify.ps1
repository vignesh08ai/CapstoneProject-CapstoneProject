$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$node = Join-Path $root ".tooling\node"
$env:PATH = "$node;$env:PATH"
$env:DATABASE_URL = "postgresql://cricworldz:cricworldz@localhost:5432/cricworldz"

$results = [ordered]@{}

Write-Host "Running lint..."
npm.cmd run lint
$results["lint"] = $LASTEXITCODE -eq 0

Write-Host "Running tests..."
npm.cmd test
$results["tests"] = $LASTEXITCODE -eq 0

Write-Host "Running builds..."
npm.cmd run build
$results["build"] = $LASTEXITCODE -eq 0

Write-Host "Validating Prisma schema..."
npm.cmd exec -w apps/api prisma validate
$results["prisma"] = $LASTEXITCODE -eq 0

Write-Host "Auditing production dependencies..."
npm.cmd audit --omit=dev
$results["dependency_audit"] = $LASTEXITCODE -eq 0

Write-Host "Checking required documents..."
$documents = @(
  "requirements.md",
  "architecture.md",
  "design-review.md",
  "impl-plan.md",
  "code-review.md",
  "README.md"
)
$missingDocuments = @($documents | Where-Object { -not (Test-Path (Join-Path $root $_)) })
$results["documents"] = $missingDocuments.Count -eq 0

Write-Host ""
foreach ($result in $results.GetEnumerator()) {
  $label = if ($result.Value) { "PASS" } else { "FAIL" }
  Write-Host "$label $($result.Key)"
}

if ($missingDocuments.Count -gt 0) {
  Write-Host "Missing documents:"
  $missingDocuments | ForEach-Object { Write-Host "  $_" }
}
