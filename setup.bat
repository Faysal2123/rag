@echo off
echo 🤖 AI Document Search Application Setup
echo ======================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v18 or higher.
    pause
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1,2,3 delims=." %%a in ('node --version') do set NODE_VERSION=%%a
set NODE_VERSION=%NODE_VERSION:~1%
if %NODE_VERSION% LSS 18 (
    echo ❌ Node.js version 18 or higher is required. Current version: 
    node --version
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Check if Docker is installed (for Weaviate)
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Docker is not installed. You'll need to use Weaviate Cloud Services instead.
    echo    Visit: https://console.weaviate.cloud/
) else (
    echo ✅ Docker is installed
)

REM Create backend .env file
echo.
echo 📝 Setting up backend environment...
cd backend

if not exist .env (
    (
        echo PORT=8080
        echo OPENAI_API_KEY=your_openai_api_key_here
        echo WEAVIATE_HOST=localhost:8080
    ) > .env
    echo ✅ Created backend/.env file
    echo ⚠️  Please update OPENAI_API_KEY in backend/.env with your actual API key
) else (
    echo ✅ backend/.env already exists
)

REM Install backend dependencies
echo.
echo 📦 Installing backend dependencies...
call npm install

cd ..

REM Create frontend .env.local file
echo.
echo 📝 Setting up frontend environment...
cd frontend

if not exist .env.local (
    (
        echo NEXT_PUBLIC_API_URL=http://localhost:8080
    ) > .env.local
    echo ✅ Created frontend/.env.local file
) else (
    echo ✅ frontend/.env.local already exists
)

REM Install frontend dependencies
echo.
echo 📦 Installing frontend dependencies...
call npm install

cd ..

REM Start Weaviate if Docker is available
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    echo.
    echo 🐳 Starting Weaviate with Docker...
    
    REM Check if Weaviate container is already running
    docker ps | findstr weaviate >nul
    if %errorlevel% equ 0 (
        echo ✅ Weaviate is already running
    ) else (
        REM Check if Weaviate container exists but is stopped
        docker ps -a | findstr weaviate >nul
        if %errorlevel% equ 0 (
            echo 🔄 Starting existing Weaviate container...
            docker start weaviate
        ) else (
            echo 🆕 Creating and starting Weaviate container...
            docker run -d --name weaviate -p 8080:8080 -e QUERY_DEFAULTS_LIMIT=25 -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true -e PERSISTENCE_DATA_PATH=/var/lib/weaviate -e DEFAULT_VECTORIZER_MODULE=none -e ENABLE_MODULES= -e CLUSTER_HOSTNAME=node1 semitechnologies/weaviate:1.22.4
        )
        
        echo ⏳ Waiting for Weaviate to start...
        timeout /t 10 /nobreak >nul
        
        REM Check if Weaviate is responding
        curl -s http://localhost:8080/v1/meta >nul 2>&1
        if %errorlevel% equ 0 (
            echo ✅ Weaviate is running and responding
        ) else (
            echo ⚠️  Weaviate might still be starting up. Please wait a moment.
        )
    )
) else (
    echo.
    echo ⚠️  Docker not available. Please set up Weaviate manually:
    echo    1. Sign up at https://console.weaviate.cloud/
    echo    2. Update WEAVIATE_HOST in backend/.env
)

echo.
echo 🎉 Setup complete!
echo.
echo 📋 Next steps:
echo 1. Update OPENAI_API_KEY in backend/.env with your actual API key
echo 2. Start the backend: cd backend ^&^& npm start
echo 3. Start the frontend: cd frontend ^&^& npm run dev
echo 4. Open http://localhost:3000 in your browser
echo.
echo 📚 For more information, see README.md
pause
