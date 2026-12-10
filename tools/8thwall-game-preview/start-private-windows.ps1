# Start private Windows preview with an existing trusted server certificate.
param([Parameter(Mandatory=$true)][string]$LanIP,[Parameter(Mandatory=$true)][string]$Certificate,[Parameter(Mandatory=$true)][string]$Key,[int]$Port=8443)
$ErrorActionPreference='Stop'
$cert=(Resolve-Path $Certificate).Path
$key=(Resolve-Path $Key).Path
$ip=[Net.IPAddress]::Parse($LanIP)
if($ip.AddressFamily -ne [Net.Sockets.AddressFamily]::InterNetwork){throw 'IPv4 required'}
$b=$ip.GetAddressBytes()
if(!($b[0] -eq 10 -or ($b[0] -eq 172 -and $b[1] -ge 16 -and $b[1] -le 31) -or ($b[0] -eq 192 -and $b[1] -eq 168))){throw 'Use a private LAN IPv4 address'}
if(!(Get-NetIPAddress -AddressFamily IPv4 | Where-Object IPAddress -eq $LanIP)){throw 'IP is not assigned to this computer'}
if($Port -lt 1 -or $Port -gt 65535){throw 'Invalid port'}
$stage=Join-Path $env:TEMP ('private-ar-'+[Guid]::NewGuid().ToString('N'))
$prior=$env:AR_PREVIEW_PASSWORD
try{
 & (Join-Path $PSScriptRoot 'prepare-windows.ps1') -Output $stage
 & node (Join-Path $PSScriptRoot 'verify-stage.mjs') $stage
 if($LASTEXITCODE -ne 0){throw 'Stage verification failed'}
 $env:AR_PREVIEW_PASSWORD= & node -e "console.log(require('crypto').randomBytes(18).toString('hex'))"
 if($LASTEXITCODE -ne 0){throw 'Password generation failed'}
 Write-Host "Temporary staging directory: $stage"
 Write-Host "On trusted Wi-Fi, open https://${LanIP}:$Port"
 Write-Host "Username: tester"
 Write-Host "Password: $env:AR_PREVIEW_PASSWORD"
 Write-Host 'Use trusted TLS; stop with Ctrl+C. Keep port restricted to local network.'
 & node (Join-Path $PSScriptRoot 'serve-private.mjs') $stage $cert $key $LanIP $Port
 if($LASTEXITCODE -ne 0){throw 'Server exited with error'}
}finally{
 $env:AR_PREVIEW_PASSWORD=$prior
 if(Test-Path $stage){Remove-Item $stage -Recurse -Force}
}
