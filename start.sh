#!/bin/bash

# Fantasy Football Analysis Application Startup Script
# Multi-Source Data Architecture (ESPN, Yahoo, Draft Sharks, ffanalytics)
# Half-PPR Scoring Format with Local MongoDB Storage

echo "🏈 Fantasy Football Analysis Application Startup"
echo "================================================"
echo "Data Sources: ESPN, Yahoo, Draft Sharks, ffanalytics"
echo "Scoring Format: Half-PPR"
echo "Database: MongoDB (Local)"
echo ""

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed"
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed"
    exit 1
fi

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is required but not installed"
    exit 1
fi

# Check if MongoDB is available
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB is required but not installed"
    exit 1
fi

# Check if mongosh is available
if ! command -v mongosh &> /dev/null; then
    echo "❌ MongoDB Shell (mongosh) is required but not installed"
    exit 1
fi

echo "✅ All prerequisites are available"
echo ""

# Function to check if a port is available
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $port is already in use"
        return 1
    fi
    return 0
}

# Check if required ports are available
echo "🔍 Checking port availability..."
if ! check_port 27017; then
    echo "   Port 27017 (MongoDB) is not available"
    exit 1
fi

if ! check_port 5001; then
    echo "   Port 5001 (Python Data Server) is not available"
    exit 1
fi

if ! check_port 5501; then
    echo "   Port 5501 (Node.js Backend) is not available"
    exit 1
fi

if ! check_port 3000; then
    echo "   Port 3000 (React Frontend) is not available"
    exit 1
fi

echo "✅ All required ports are available"
echo ""

# Function to start a service
start_service() {
    local service_name=$1
    local command=$2
    local directory=$3
    
    echo "🚀 Starting $service_name..."
    cd "$directory"
    
    if [ "$service_name" = "MongoDB" ]; then
        # Start MongoDB
        if [ -f "../start_mongodb.sh" ]; then
            chmod +x ../start_mongodb.sh
            ../start_mongodb.sh &
            echo "✅ $service_name started (PID: $!)"
        else
            echo "❌ start_mongodb.sh not found"
            exit 1
        fi
    elif [ "$service_name" = "Python Data Server" ]; then
        # Start Python data server
        if [ -f "start_data_server.sh" ]; then
            chmod +x start_data_server.sh
            ./start_data_server.sh &
            echo "✅ $service_name started (PID: $!)"
        else
            echo "❌ start_data_server.sh not found in $directory"
            exit 1
        fi
    else
        # Start Node.js or React service
        if [ -f "package.json" ]; then
            if [ "$service_name" = "React Frontend" ]; then
                npm start &
            else
                npm run dev &
            fi
            echo "✅ $service_name started (PID: $!)"
        else
            echo "❌ package.json not found in $directory"
            exit 1
        fi
    fi
    
    # Wait a moment for service to start
    sleep 3
    
    # Return to root directory
    cd ..
}

# Start MongoDB
start_service "MongoDB" "start_mongodb.sh" "."

# Wait for MongoDB to be ready
echo "⏳ Waiting for MongoDB to be ready..."
for i in {1..30}; do
    if mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
        echo "✅ MongoDB is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ MongoDB failed to start within 30 seconds"
        exit 1
    fi
    echo "   Waiting... ($i/30)"
    sleep 1
done

# Start Python Data Server
start_service "Python Data Server" "start_data_server.sh" "data"

# Wait for data server to be ready
echo "⏳ Waiting for Python data server to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:5001/health > /dev/null 2>&1; then
        echo "✅ Python data server is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Python data server failed to start within 30 seconds"
        exit 1
    fi
    echo "   Waiting... ($i/30)"
    sleep 1
done

# Start Node.js Backend
start_service "Node.js Backend" "npm run dev" "backend"

# Wait for backend to be ready
echo "⏳ Waiting for Node.js backend to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:5501/health > /dev/null 2>&1; then
        echo "✅ Node.js backend is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Node.js backend failed to start within 30 seconds"
        exit 1
    fi
    echo "   Waiting... ($i/30)"
    sleep 1
done

# Sync initial data from Python server to MongoDB
echo "🔄 Syncing initial player data to MongoDB..."
sleep 2
if curl -s -X POST http://localhost:5501/api/players/sync > /dev/null 2>&1; then
    echo "✅ Initial data sync completed"
else
    echo "⚠️  Initial data sync failed (will retry later)"
fi

# Start React Frontend
start_service "React Frontend" "npm start" "frontend"

# Wait for frontend to be ready
echo "⏳ Waiting for React frontend to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ React frontend is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ React frontend failed to start within 30 seconds"
        exit 1
    fi
    echo "   Waiting... ($i/30)"
    sleep 1
done

echo ""
echo "🎉 All services started successfully!"
echo "====================================="
echo "🗄️  MongoDB:           mongodb://localhost:27017/fantasy_football"
echo "📍 Python Data Server: http://localhost:5001"
echo "📍 Node.js Backend:    http://localhost:5501"
echo "📍 React Frontend:     http://localhost:3000"
echo ""
echo "🔌 Data Sources: ESPN, Yahoo, Draft Sharks, ffanalytics"
echo "⚡ Scoring Format: Half-PPR (0.5 points per reception)"
echo "💾 Local Storage: MongoDB with custom ranking algorithms"
echo ""
echo "📚 API Endpoints:"
echo "   • /health                    - Health checks"
echo "   • /api/players               - Player data (MongoDB)"
echo "   • /api/players/:position     - Position-specific players"
echo "   • /api/players/search        - Search players"
echo "   • /api/players/value-picks   - Undervalued players"
echo "   • POST /api/players/sync     - Sync from Python server"
echo "   • /api/rankings              - Consensus rankings"
echo "   • /api/draft/*               - Draft tools"
echo "   • /api/injuries/*            - Injury analysis"
echo "   • /api/schedule/*            - Schedule data"
echo ""
echo "🔄 Data Flow:"
echo "   React Frontend → Node.js Backend → MongoDB (Local)"
echo "   Python Data Server → MongoDB Sync (On-demand)"
echo ""
echo "🛑 To stop all services, press Ctrl+C"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down services..."
    
    # Kill all background processes
    jobs -p | xargs -r kill
    
    echo "✅ All services stopped"
    exit 0
}

# Set trap to cleanup on exit
trap cleanup SIGINT SIGTERM

# Keep script running and show status
while true; do
    echo "📊 Service Status:"
    echo "   MongoDB:           $(mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1 && echo "✅ Running" || echo "❌ Stopped")"
    echo "   Python Data Server: $(curl -s http://localhost:5001/health > /dev/null && echo "✅ Running" || echo "❌ Stopped")"
    echo "   Node.js Backend:    $(curl -s http://localhost:5501/health > /dev/null && echo "✅ Running" || echo "❌ Stopped")"
    echo "   React Frontend:     $(curl -s http://localhost:3000 > /dev/null && echo "✅ Running" || echo "❌ Stopped")"
    echo ""
    echo "⏰ Next status check in 30 seconds... (Press Ctrl+C to stop)"
    sleep 30
done
