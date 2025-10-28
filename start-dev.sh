#!/bin/bash

# Adviz Development Startup Script
# This script helps start the development environment properly

echo "🚀 Starting Adviz Development Environment..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the Adviz root directory"
    exit 1
fi

# Check if environment files exist
if [ ! -f "server/.env" ]; then
    echo "⚠️  server/.env not found. Creating from example..."
    cp server/env.example server/.env
    echo "📝 Please edit server/.env with your MongoDB URI and JWT secret"
fi

if [ ! -f "client/.env.local" ]; then
    echo "⚠️  client/.env.local not found. Creating from example..."
    cp client/env.example client/.env.local
    echo "📝 Please edit client/.env.local with your API URL"
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing root dependencies..."
    npm install
fi

if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing server dependencies..."
    cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing client dependencies..."
    cd client && npm install && cd ..
fi

echo "✅ Dependencies installed"

# Check if MongoDB is running (optional)
if command -v mongod &> /dev/null; then
    if ! pgrep -x "mongod" > /dev/null; then
        echo "⚠️  MongoDB is not running. Please start MongoDB first:"
        echo "   brew services start mongodb-community"
        echo "   or"
        echo "   sudo systemctl start mongod"
    else
        echo "✅ MongoDB is running"
    fi
else
    echo "⚠️  MongoDB not found. Please install MongoDB"
fi

echo ""
echo "🎉 Environment ready!"
echo ""
echo "Starting development servers..."
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Start the development servers
npm run dev
