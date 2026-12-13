param(
    [string]$KeystorePath = "$PSScriptRoot\mahacane-release.keystore",
    [string]$Alias = "mahacane"
)

$ErrorActionPreference = "Stop"

if (Test-Path $KeystorePath) {
    Write-Host "Keystore already exists at: $KeystorePath" -ForegroundColor Yellow
} else {
    Write-Host "Generating Android release signing keystore at: $KeystorePath" -ForegroundColor Cyan
    Write-Host "You will be prompted to enter a keystore password and key details." -ForegroundColor Gray
    & keytool -genkeypair -v `
        -keystore $KeystorePath `
        -alias $Alias `
        -keyalg RSA `
        -keysize 2048 `
        -validity 10000
    if ($LASTEXITCODE -ne 0) { throw "keytool failed to generate keystore." }
}

Write-Host "`nExtracting SHA-256 fingerprint for /.well-known/assetlinks.json..." -ForegroundColor Cyan
$certOut = & keytool -list -v -keystore $KeystorePath -alias $Alias
$shaLine = ($certOut | Select-String -Pattern "SHA256:\s*(.+)$").Matches.Groups[1].Value.Trim()

Write-Host "`n============================================================================" -ForegroundColor Green
Write-Host "  Set this environment variable on your deployed Spring Boot host:" -ForegroundColor Green
Write-Host "  TWA_PACKAGE_NAME=com.mahacane.tracker" -ForegroundColor White
Write-Host "  TWA_SHA256_FINGERPRINTS=$shaLine" -ForegroundColor Yellow
Write-Host "============================================================================" -ForegroundColor Green
Write-Host "  Then verify: https://<your-domain>/.well-known/assetlinks.json" -ForegroundColor Cyan
Write-Host "  IMPORTANT: Never commit *.keystore or keystore.properties to Git!" -ForegroundColor Red
