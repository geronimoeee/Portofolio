@echo off
rem Menjalankan portofolio di http://localhost:8770
cd /d "%~dp0"
if not exist "C:\xampp\php\php.exe" (
  echo PHP XAMPP tidak ditemukan di C:\xampp\php\php.exe
  pause
  exit /b 1
)
start "" http://localhost:8770/
"C:\xampp\php\php.exe" -S localhost:8770
