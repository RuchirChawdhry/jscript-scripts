$ErrorActionPreference = 'Stop'
function Invoke-Script([string]$Script, [string[]]$Arguments) {
    $output = & cscript.exe //nologo //E:JScript $Script @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Script failed: $LASTEXITCODE" }
    return $output
}
$dir = Join-Path $env:RUNNER_TEMP "jscript-fixture"
New-Item -ItemType Directory -Path $dir | Out-Null
try {
    $file = Join-Path $dir "example.xml"
    Set-Content -LiteralPath $file -Value '<root><item id="1">hello</item></root>' -Encoding ASCII
    $xml = Invoke-Script 'Get-Xml.js' @($file, '/root/item')
    if (([xml]($xml -join "`n")).item.'#text' -ne 'hello') { throw 'XPath output mismatch' }
    if ((Invoke-Script 'Get-ChildItem.js' @($dir)) -notcontains $file) { throw 'Missing file' }
    $info = [xml]((Invoke-Script 'Get-FileInfo.js' @($file)) -join "`n")
    if ($info.file.name -ne 'example.xml' -or [long]$info.file.size -ne (Get-Item $file).Length) { throw 'File info mismatch' }
    $env:JSCRIPT_TEST = 'present'
    if ((Invoke-Script 'Get-Environment.js' @('PROCESS')) -notcontains 'JSCRIPT_TEST=present') { throw 'Missing environment variable' }
    $reg = 'HKCU:\Software\JScriptScriptsTest'
    New-Item -Path $reg -Force | Out-Null
    New-ItemProperty -Path $reg -Name 'Example' -Value 'hello' -Force | Out-Null
    if ((Invoke-Script 'Get-RegistryValue.js' @('HKCU\Software\JScriptScriptsTest\Example')) -ne 'hello') { throw 'Registry value mismatch' }
    $desktop = Invoke-Script 'Get-SpecialFolder.js' @('Desktop')
    if (-not $desktop) { throw 'Missing Desktop path' }
    $link = Join-Path $dir 'example.lnk'
    Invoke-Script 'New-Shortcut.js' @($link, "$env:SystemRoot\System32\cmd.exe", '/c exit 0')
    if (-not (Test-Path $link)) { throw 'Missing shortcut' }
    $shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
    if ($shortcut.TargetPath -ne "$env:SystemRoot\System32\cmd.exe" -or $shortcut.Arguments -ne '/c exit 0') { throw 'Shortcut mismatch' }
    & cscript.exe //nologo //E:JScript Invoke-Command.js 'cmd.exe /c exit 7'
    if ($LASTEXITCODE -ne 7) { throw 'Exit code mismatch' }
    Write-Host 'PASS: standalone scripts'
} finally {
    Remove-Item -LiteralPath $dir -Recurse -Force
    if (Test-Path 'HKCU:\Software\JScriptScriptsTest') { Remove-Item 'HKCU:\Software\JScriptScriptsTest' -Recurse -Force }
}
