$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$settings=Import-Clixml "$env:LOCALAPPDATA/NxPatternPilot/accounts.xml"|ConvertFrom-SecureString -AsPlainText|ConvertFrom-Json
$env:NX_WORKFLOW_URL=$settings.connection
$env:PORT=4188
Write-Output 'NxPattern private pilot http://127.0.0.1:4188/'
try {node scripts/serve.js} finally {Remove-Item Env:NX_WORKFLOW_URL}
