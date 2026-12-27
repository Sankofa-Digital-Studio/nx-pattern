param([ValidateSet('submitter','reviewer','approver','observer')]$Role='submitter')
$settings=Import-Clixml "$env:LOCALAPPDATA/NxPatternPilot/accounts.xml"|ConvertFrom-SecureString -AsPlainText|ConvertFrom-Json
$name="pilot-$Role"
$settings.users.$name|Set-Clipboard
Write-Output "Username $name. Its password was copied to your clipboard. Clear the clipboard after signing in."
