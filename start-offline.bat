@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Установка зависимостей...
  call npm install
)
echo Сборка приложения...
call npm run build
echo Запуск «Мая сям’я» без интернета...
start "" http://localhost:4173
node scripts\start-demo.mjs --offline
