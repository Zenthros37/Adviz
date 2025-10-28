@echo off
REM Adviz Setup Script for Windows
REM This script sets up the development environment for Adviz

echo 🚀 Setting up Adviz development environment...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ and try again.
    pause
    exit /b 1
)

echo ✅ Node.js detected
node --version

REM Install root dependencies
echo 📦 Installing root dependencies...
npm install

REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
npm install
cd ..

REM Install client dependencies
echo 📦 Installing client dependencies...
cd client
npm install
cd ..

REM Create environment files
echo ⚙️ Setting up environment files...

REM Server environment
if not exist "server\.env" (
    copy "server\env.example" "server\.env"
    echo ✅ Created server\.env file
    echo ⚠️  Please update server\.env with your MongoDB URI and JWT secret
) else (
    echo ✅ server\.env already exists
)

REM Client environment
if not exist "client\.env.local" (
    copy "client\env.example" "client\.env.local"
    echo ✅ Created client\.env.local file
    echo ⚠️  Please update client\.env.local with your API URL
) else (
    echo ✅ client\.env.local already exists
)

echo.
echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Update server\.env with your MongoDB connection string and JWT secret
echo 2. Update client\.env.local with your API URL
echo 3. Start the development servers:
echo    npm run dev
echo.
echo The application will be available at:
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000
echo.
echo Happy coding! 🚀
pause

