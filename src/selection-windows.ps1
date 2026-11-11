$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class LingoSelection {
    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")]
    public static extern short GetAsyncKeyState(int key);
}
'@

$target = [LingoSelection]::GetForegroundWindow()
if ($target -eq [IntPtr]::Zero) { Write-Output 'cancelled'; exit }
# Ctrl/Alt/Shift and either Windows key must be released before sending Ctrl+C.
$keys = @(0x10, 0x11, 0x12, 0x5B, 0x5C)
for ($attempt = 0; $attempt -lt 150; $attempt++) {
    if ([LingoSelection]::GetForegroundWindow() -ne $target) { Write-Output 'cancelled'; exit }
    $held = $false
    foreach ($key in $keys) {
        if (([LingoSelection]::GetAsyncKeyState($key) -band 0x8000) -ne 0) { $held = $true }
    }
    if (-not $held) {
        [System.Windows.Forms.SendKeys]::SendWait('^c')
        Write-Output 'copied'
        exit
    }
    Start-Sleep -Milliseconds 20
}
Write-Output 'cancelled'
