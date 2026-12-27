param()
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$env:PORT=42882
$settings=Import-Clixml "$env:LOCALAPPDATA/NxPatternPilot/accounts.xml"|ConvertFrom-SecureString -AsPlainText|ConvertFrom-Json
$env:NX_WORKFLOW_URL=$settings.connection
$env:NX_QA=($settings.users|ConvertTo-Json -Compress)
$env:PW=(Get-ChildItem "$HOME/AppData/Local/npm-cache/_npx/*/node_modules/playwright/package.json"|Select-Object -Last 1).DirectoryName
$env:OUT=(Get-Item ..).FullName
try {node scripts/verify-local.mjs} finally {Remove-Item Env:NX_QA,Env:NX_WORKFLOW_URL}
