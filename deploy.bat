@echo off
chcp 65001 >nul
echo ========================================
echo   🚀 Deploy ke GitHub Pages
echo ========================================
echo.

REM Cek apakah git sudah terinstall
git --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Git tidak ditemukan!
    echo Silakan install Git terlebih dahulu dari https://git-scm.com/
    pause
    exit /b 1
)

REM Cek apakah sudah ada remote
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo [INFO] Remote repository belum dikonfigurasi!
    echo.
    echo Silakan jalankan perintah berikut terlebih dahulu:
    echo   git remote add origin https://github.com/USERNAME/REPO_NAME.git
    echo.
    echo Ganti USERNAME dan REPO_NAME dengan milik Anda.
    echo Lihat DEPLOY_INSTRUCTIONS.md untuk panduan lengkap.
    echo.
    pause
    exit /b 1
)

echo [1/4] Menambahkan perubahan ke staging...
git add .

echo.
echo [2/4] Membuat commit...
set /p commit_msg="Masukkan pesan commit (atau tekan Enter untuk default): "
if "%commit_msg%"=="" set commit_msg=Update aplikasi

git commit -m "%commit_msg%"

if errorlevel 1 (
    echo.
    echo [INFO] Tidak ada perubahan untuk di-commit.
    echo.
)

echo.
echo [3/4] Push ke GitHub...
git push origin main

if errorlevel 1 (
    echo.
    echo [ERROR] Push gagal!
    echo Kemungkinan penyebab:
    echo   - Belum login ke GitHub
    echo   - Tidak ada koneksi internet
    echo   - Branch belum di-set upstream
    echo.
    echo Coba jalankan: git push -u origin main
    echo.
    pause
    exit /b 1
)

echo.
echo [4/4] Selesai!
echo.
echo ========================================
echo   ✅ Deploy Berhasil!
echo ========================================
echo.
echo Website akan update dalam 1-2 menit.
echo Cek di Settings → Pages untuk melihat URL website Anda.
echo.
pause
