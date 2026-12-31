# Skrip otomatis push 6 halaman Wiki resmi ke https://github.com/gauzamf22/ZAA-DS.wiki.git
# Prasyarat: Klik "Create the first page" lalu "Save Page" sekali di https://github.com/gauzamf22/ZAA-DS/wiki/_new
$ErrorActionPreference = "Stop"
$wikiSrc = Join-Path $PSScriptRoot "..\docs\github-wiki"
$tmpDir = Join-Path $env:TEMP ("zaads-wiki-" + [guid]::NewGuid().ToString("N").Substring(0, 8))

Write-Host "Mengkloning repositori wiki ZAA-DS..."
git clone https://github.com/gauzamf22/ZAA-DS.wiki.git $tmpDir
Copy-Item -Path (Join-Path $wikiSrc "*.md") -Destination $tmpDir -Force
Set-Location $tmpDir
git add -A
git commit -m "docs(wiki): publish complete ZAA'DS documentation wiki"
git push origin master
Set-Location $PSScriptRoot
Remove-Item -Recurse -Force $tmpDir
Write-Host "Selesai! Wiki ZAA'DS sudah live di https://github.com/gauzamf22/ZAA-DS/wiki"
