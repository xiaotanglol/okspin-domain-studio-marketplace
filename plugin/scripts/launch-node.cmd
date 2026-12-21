@echo off
setlocal DisableDelayedExpansion
set "STUDIO_NODE="
call :candidate "%CODEX_MCP_NODE_PATH%"
if defined STUDIO_NODE goto launch
call :candidate "%CODEX_BROWSER_USE_NODE_PATH%"
if defined STUDIO_NODE goto launch
if defined CODEX_ELECTRON_RESOURCES_PATH call :candidate "%CODEX_ELECTRON_RESOURCES_PATH%\cua_node\bin\node.exe"
if defined STUDIO_NODE goto launch
if defined USERPROFILE call :candidate "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if defined STUDIO_NODE goto launch
if defined LOCALAPPDATA for /d %%R in ("%LOCALAPPDATA%\OpenAI\Codex\runtimes\cua_node\*") do if not defined STUDIO_NODE call :candidate "%%~fR\bin\node.exe"
if defined STUDIO_NODE goto launch
for /f "delims=" %%R in ('where node 2^>nul') do if not defined STUDIO_NODE call :candidate "%%R"
if defined STUDIO_NODE goto launch
echo Domain Studio needs Node ^>=20.19. Set CODEX_MCP_NODE_PATH to a compatible runtime or restart Codex. 1>&2
exit /b 127
:candidate
if "%~1"=="" exit /b 0
if not exist "%~1" exit /b 0
"%~1" -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>20||(a===20&&b>=19)?0:1)" >nul 2>&1
if not errorlevel 1 set "STUDIO_NODE=%~1"
exit /b 0
:launch
cd /d "%SystemRoot%"
"%STUDIO_NODE%" "%~dp0..\dist\server.cjs" %*
exit /b %errorlevel%
