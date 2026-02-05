#!/bin/bash
# Start Blaze Campaign Generator with proper backgrounding

cd /root/.openclaw/workspace/blaze-campaign-generator

# Kill any existing node processes on port 3001
pkill -f "node.*server.js" 2>/dev/null
sleep 1

# Start server with nohup
nohup node backend/server.js > /tmp/campaign-generator.log 2>&1 &
PID=$!

# Save PID
echo $PID > /tmp/campaign-generator.pid

echo "✅ Server started with PID: $PID"
echo "🌐 Access: http://72.62.213.119:3001"
echo "📊 Logs: tail -f /tmp/campaign-generator.log"

# Wait and verify
sleep 3
if ps -p $PID > /dev/null; then
    echo "✅ Server is running"
    curl -s http://localhost:3001/ | head -1
else
    echo "❌ Server failed to start"
    tail -20 /tmp/campaign-generator.log
fi