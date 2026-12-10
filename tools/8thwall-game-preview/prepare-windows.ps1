# Windows developer staging; run in PowerShell with Node.js/npm and Windows tar installed.
param([Parameter(Mandatory=$true)][string]$Output)
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$out=[IO.Path]::GetFullPath($Output)
if($out -eq $root -or $out.StartsWith($root.TrimEnd('\')+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Output must be outside repository'}
if(Test-Path $out){throw 'Choose a new output directory'}
$work=Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $work | Out-Null
Push-Location $work
try {
 $raw= & npm.cmd pack --ignore-scripts --json '@8thwall/engine-binary@1.0.0'
 if($LASTEXITCODE -ne 0){throw 'npm pack failed'}
 $pkg=($raw -join "`n" | ConvertFrom-Json)[0]
 if($pkg.name -ne '@8thwall/engine-binary' -or $pkg.version -ne '1.0.0'){throw 'Package identity mismatch'}
 $sha=[Security.Cryptography.SHA512]::Create()
 try{$actual='sha512-'+[Convert]::ToBase64String($sha.ComputeHash([IO.File]::ReadAllBytes((Join-Path $work $pkg.filename))))}finally{$sha.Dispose()}
 if($actual -ne $pkg.integrity){throw 'Package integrity mismatch'}
 & tar.exe -xzf $pkg.filename
 if($LASTEXITCODE -ne 0){throw 'Extraction failed'}
 if(!(Test-Path 'package/dist/xr.js') -or !(Test-Path 'package/LICENSE')){throw 'Missing engine files'}
 New-Item -ItemType Directory -Path $out | Out-Null
 Copy-Item 'package' (Join-Path $out 'engine') -Recurse
 foreach($name in @('index.html','preview.mjs','application-rules.mjs','performance-metrics.mjs')){Copy-Item (Join-Path $PSScriptRoot $name) $out}
 foreach($name in @('three.module.js','three.core.js','THREE-LICENSE.txt')){Copy-Item (Join-Path $root "ice-cream-park/vendor/$name") $out}
 $manifest=Get-ChildItem (Join-Path $out 'engine') -File -Recurse | Sort-Object FullName | ForEach-Object { (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower()+'  '+$_.FullName.Substring($out.Length+1).Replace('\','/') }
 $manifest | Set-Content (Join-Path $out 'ENGINE-SHA256SUMS') -Encoding ascii
 Write-Host "Private preview staged at $out"
}finally{Pop-Location;Remove-Item $work -Recurse -Force}
