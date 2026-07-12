@echo off
setlocal EnableExtensions
title Project Viper
cd /d "%~dp0"

echo [Project Viper] Stopping listeners on port 4200 only...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$conns = Get-NetTCPConnection -LocalPort 4200 -State Listen -ErrorAction SilentlyContinue; " ^
  "if (-not $conns) { Write-Host '  (none)'; exit 0 }; " ^
  "$pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique; " ^
  "foreach ($procId in $pids) { " ^
  "  try { $p = Get-Process -Id $procId -ErrorAction Stop; " ^
  "    Write-Host ('  kill PID ' + $procId + ' (' + $p.ProcessName + ')'); " ^
  "    Stop-Process -Id $procId -Force -ErrorAction Stop " ^
  "  } catch { Write-Host ('  skip PID ' + $procId + ': ' + $_.Exception.Message) } " ^
  "}"

timeout /t 1 /nobreak >nul
echo [Project Viper] Starting http://127.0.0.1:4200
call npm run dev
endlocal
