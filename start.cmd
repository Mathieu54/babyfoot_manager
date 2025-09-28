@echo off
echo Démarrage des serveurs FRONT et BACK

:: BACKEND
start "BACKEND" cmd /k "cd /d babyfoot_api && npm run dev"

:: FROTNEND
start "FRONTEND" cmd /k "cd /d babyfoot_front && npm run dev"

exit