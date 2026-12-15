# Usage: .\set-domain.ps1 -Domain https://www.yourdomain.com [-From https://nutervoindia.github.io/nutervo]
# Replaces the old address in pages, sitemap, robots and manifest.
param([Parameter(Mandatory=$true)][string]$Domain, [string]$From = 'https://YOUR-DOMAIN')
$Domain = $Domain.TrimEnd('/'); $From = $From.TrimEnd('/')
$enc = New-Object System.Text.UTF8Encoding($false)
Get-ChildItem -Path $PSScriptRoot -Include *.html,*.xml,*.txt,*.webmanifest -File -Recurse |
  Where-Object { $_.FullName -notlike '*\.dev\*' -and $_.FullName -notlike '*\.claude\*' -and $_.FullName -notlike '*\assets\brand\*' } |
  ForEach-Object {
    $t = [IO.File]::ReadAllText($_.FullName)
    if ($t.Contains($From)) { [IO.File]::WriteAllText($_.FullName, $t.Replace($From, $Domain), $enc); "updated $($_.Name)" }
  }
