#!/bin/bash

# Fantasy Football MongoDB Startup Script
# This script starts MongoDB and initializes the database

echo "🗄️  Starting MongoDB for Fantasy Football Analysis..."
echo "=================================================="

# Check if MongoDB is running
if pgrep -x "mongod" > /dev/null; then
    echo "✅ MongoDB is already running"
else
    echo "🚀 Starting MongoDB..."
    
    # Start MongoDB in the background
    mongod --dbpath ~/data/db --logpath ~/data/logs/mongodb.log --fork
    
    if [ $? -eq 0 ]; then
        echo "✅ MongoDB started successfully"
    else
        echo "❌ Failed to start MongoDB"
        echo "💡 Make sure MongoDB is installed and the data directory exists"
        echo "   You can create the data directory with: mkdir -p ~/data/db ~/data/logs"
        exit 1
    fi
fi

# Wait a moment for MongoDB to be ready
sleep 2

# Check if MongoDB is accessible
if mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
    echo "✅ MongoDB is accessible"
else
    echo "❌ MongoDB is not accessible"
    echo "💡 Waiting for MongoDB to be ready..."
    sleep 3
    
    if mongosh --eval "db.runCommand('ping')" > /dev/null 2>&1; then
        echo "✅ MongoDB is now accessible"
    else
        echo "❌ MongoDB is still not accessible"
        exit 1
    fi
fi

# Initialize the fantasy football database
echo "🔧 Initializing Fantasy Football database..."

mongosh --eval "
use fantasy_football;

// Create collections
db.createCollection('players');
db.createCollection('rankings');
db.createCollection('injuries');
db.createCollection('schedule');

// Create indexes for better performance
db.players.createIndex({ 'player_name': 1, 'position': 1, 'team': 1 });
db.players.createIndex({ 'consensus_rank': 1, 'position': 1 });
db.players.createIndex({ 'avg_rank': 1, 'position': 1 });
db.players.createIndex({ 'adp': 1, 'position': 1 });
db.players.createIndex({ 'value_rating': 1, 'position': 1 });
db.players.createIndex({ 'injury_status.status': 1 });
db.players.createIndex({ 'data_sources': 1 });
db.players.createIndex({ 'last_updated': 1 });

// Create a sample document to verify the collection
db.players.insertOne({
    player_name: 'Sample Player',
    position: 'QB',
    team: 'SAMPLE',
    rankings: {
        espn: { rank: 1, points: 300, last_updated: new Date() },
        yahoo: { rank: 1, points: 300, last_updated: new Date() },
        draft_sharks: { rank: 1, adp: 1, last_updated: new Date() },
        ffanalytics: { rank: 1, points: 300, last_updated: new Date() }
    },
    consensus_rank: 1,
    avg_rank: 1,
    adp: { overall: 1, format: 'Half-PPR' },
    value_rating: 'Fair Value',
    data_sources: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
    scoring_format: 'Half-PPR',
    created_at: new Date(),
    last_updated: new Date()
});

// Remove the sample document
db.players.deleteOne({ player_name: 'Sample Player' });

print('✅ Fantasy Football database initialized successfully');
print('📊 Collections created: players, rankings, injuries, schedule');
print('🔍 Indexes created for optimal query performance');
print('🎯 Ready for player data synchronization');
"

if [ $? -eq 0 ]; then
    echo "✅ Database initialization completed"
    echo ""
    echo "📊 Database Status:"
    echo "   Name: fantasy_football"
    echo "   Collections: players, rankings, injuries, schedule"
    echo "   Indexes: Created for optimal performance"
    echo ""
    echo "🚀 Ready to start the Node.js backend server"
    echo "   Run: cd backend && npm run dev"
    echo ""
    echo "🔄 To sync data from Python server:"
    echo "   POST /api/players/sync"
    echo ""
    echo "📈 To view data:"
    echo "   GET /api/players"
    echo "   GET /api/players/QB"
    echo "   GET /api/players/value-picks"
else
    echo "❌ Database initialization failed"
    exit 1
fi

echo ""
echo "🛑 MongoDB will continue running in the background"
echo "   To stop MongoDB: pkill mongod"
echo "   To view logs: tail -f ~/data/logs/mongodb.log"
