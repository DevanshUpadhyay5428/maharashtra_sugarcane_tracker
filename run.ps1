$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$mavenWrapper = Join-Path $PSScriptRoot "mvnw.cmd"
if (-not (Test-Path $mavenWrapper)) {
    throw "Maven wrapper not found: $mavenWrapper"
}

Write-Host "Starting the authenticated Spring Boot application..." -ForegroundColor Green
Write-Host "Open http://localhost:8080/auth to sign in." -ForegroundColor Yellow

& $mavenWrapper spring-boot:run
exit $LASTEXITCODE
