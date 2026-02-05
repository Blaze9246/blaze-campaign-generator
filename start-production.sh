#!/bin/bash
# Blaze Campaign Generator - Production Start Script

echo "🔥 Starting Blaze Campaign Generator..."

# Change to app directory
cd /root/.openclaw/workspace/blaze-campaign-generator

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Create data directory for auth
mkdir -p data

# Start the server
echo "🚀 Starting server on port 3001..."
node backend/server.js &

# Save PID
SERVER_PID=$!
echo $SERVER_PID > /tmp/blaze-campaign-generator.pid

echo "✅ Server started!"
echo "🌐 Frontend: http://72.62.213.119:3001"
echo "📊 API: http://72.62.213.119:3001/api"
echo ""
echo "To stop: kill $(cat /tmp/blaze-campaign-generator.pid)"
