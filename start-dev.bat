@echo off
REM Adviz Development Startup Script for Windows
REM This script helps start the development environment properly

echo 🚀 Starting Adviz Development Environment...

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ Please run this script from the Adviz root directory
    pause
    exit /b 1
)

REM Check if environment files exist
if not exist "server\.env" (
    echo ⚠️  server\.env not found. Creating from example...
    copy "server\env.example" "server\.env"
    echo 📝 Please edit server\.env with your MongoDB URI and JWT secret
)

if not exist "client\.env.local" (
    echo ⚠️  client\.env.local not found. Creating from example...
    copy "client\env.example" "client\.env.local"
    echo 📝 Please edit client\.env.local with your API URL
)

REM Check if dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

if not exist "server\node_modules" (
    echo 📦 Installing server dependencies...
    cd server
    npm install
    cd ..
)

if not exist "client\node_modules" (
    echo 📦 Installing client dependencies...
    cd client
    npm install
    cd ..
)

echo ✅ Dependencies installed

echo.
echo 🎉 Environment ready!
echo.
echo Starting development servers...
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo Press Ctrl+C to stop all servers
echo.

REM Start the development servers
npm run dev
