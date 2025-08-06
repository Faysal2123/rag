#!/bin/bash

echo "🤖 AI Document Search Application Setup"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if Docker is installed (for Weaviate)
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You'll need to use Weaviate Cloud Services instead."
    echo "   Visit: https://console.weaviate.cloud/"
else
    echo "✅ Docker is installed"
fi

# Create backend .env file
echo ""
echo "📝 Setting up backend environment..."
cd backend

if [ ! -f .env ]; then
    cat > .env << EOF
PORT=8080
OPENAI_API_KEY=your_openai_api_key_here
WEAVIATE_HOST=localhost:8080
EOF
    echo "✅ Created backend/.env file"
    echo "⚠️  Please update OPENAI_API_KEY in backend/.env with your actual API key"
else
    echo "✅ backend/.env already exists"
fi

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
npm install

cd ..

# Create frontend .env.local file
echo ""
echo "📝 Setting up frontend environment..."
cd frontend

if [ ! -f .env.local ]; then
    cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:8080
EOF
    echo "✅ Created frontend/.env.local file"
else
    echo "✅ frontend/.env.local already exists"
fi

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
npm install

cd ..

# Start Weaviate if Docker is available
if command -v docker &> /dev/null; then
    echo ""
    echo "🐳 Starting Weaviate with Docker..."
    
    # Check if Weaviate container is already running
    if docker ps | grep -q weaviate; then
        echo "✅ Weaviate is already running"
    else
        # Check if Weaviate container exists but is stopped
        if docker ps -a | grep -q weaviate; then
            echo "🔄 Starting existing Weaviate container..."
            docker start weaviate
        else
            echo "🆕 Creating and starting Weaviate container..."
            docker run -d \
                --name weaviate \
                -p 8080:8080 \
                -e QUERY_DEFAULTS_LIMIT=25 \
                -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
                -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
                -e DEFAULT_VECTORIZER_MODULE='none' \
                -e ENABLE_MODULES='' \
                -e CLUSTER_HOSTNAME='node1' \
                semitechnologies/weaviate:1.22.4
        fi
        
        echo "⏳ Waiting for Weaviate to start..."
        sleep 10
        
        # Check if Weaviate is responding
        if curl -s http://localhost:8080/v1/meta > /dev/null; then
            echo "✅ Weaviate is running and responding"
        else
            echo "⚠️  Weaviate might still be starting up. Please wait a moment."
        fi
    fi
else
    echo ""
    echo "⚠️  Docker not available. Please set up Weaviate manually:"
    echo "   1. Sign up at https://console.weaviate.cloud/"
    echo "   2. Update WEAVIATE_HOST in backend/.env"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update OPENAI_API_KEY in backend/.env with your actual API key"
echo "2. Start the backend: cd backend && npm start"
echo "3. Start the frontend: cd frontend && npm run dev"
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo "📚 For more information, see README.md"
