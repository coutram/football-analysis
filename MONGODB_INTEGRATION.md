# 🗄️ MongoDB Integration for Fantasy Football Analysis

## Overview

This application now uses **MongoDB** as a local database to store and rank player data from multiple sources (ESPN, Yahoo, Draft Sharks, ffanalytics). This provides several advantages:

- **Local Data Storage**: Fast access to player data without external API calls
- **Custom Ranking Algorithms**: Implement your own ranking logic and scoring systems
- **Data Persistence**: Player data is stored locally and persists between sessions
- **Real-time Analysis**: Perform complex queries and analysis on local data
- **Offline Capability**: Access player data even when external sources are unavailable

## 🏗️ Architecture

```
React Frontend (Port 3000)
         ↓
Node.js Backend (Port 5501)
         ↓
MongoDB (Port 27017) ← Local Database
         ↑
Python Data Server (Port 5001)
         ↓
Multiple Data Sources:
├── ESPN Fantasy Football
├── Yahoo Fantasy Sports
├── Draft Sharks (Half-PPR ADP)
└── ffanalytics
```

## 🚀 Quick Start

### 1. Start MongoDB
```bash
chmod +x start_mongodb.sh
./start_mongodb.sh
```

### 2. Start All Services
```bash
chmod +x start.sh
./start.sh
```

### 3. Manual Setup (Alternative)
```bash
# Terminal 1: Start MongoDB
./start_mongodb.sh

# Terminal 2: Start Python Data Server
cd data
./start_data_server.sh

# Terminal 3: Start Node.js Backend
cd backend
npm run dev

# Terminal 4: Start React Frontend
cd frontend
npm start
```

## 📊 Database Schema

### Players Collection
```javascript
{
  player_name: "Christian McCaffrey",
  position: "RB",
  team: "SF",
  
  // Rankings from Multiple Sources
  rankings: {
    espn: { rank: 1, points: 285.6, last_updated: Date },
    yahoo: { rank: 1, points: 285.6, last_updated: Date },
    draft_sharks: { rank: 1, adp: 1.2, last_updated: Date },
    ffanalytics: { rank: 1, points: 285.6, last_updated: Date }
  },
  
  // Calculated Fields
  consensus_rank: 1,        // Overall ranking
  avg_rank: 1,             // Average of all sources
  value_rating: "Fair Value", // Undervalued/Overvalued/Fair Value
  
  // ADP Data
  adp: {
    overall: 1.2,
    position: 1,
    round: 1,
    format: "Half-PPR"
  },
  
  // Projections
  projections: {
    rushing_yards: 1459,
    rushing_td: 14,
    receptions: 67,
    receiving_yards: 564,
    receiving_td: 7,
    fantasy_points: 285.6
  },
  
  // Metadata
  data_sources: ["ESPN", "Yahoo", "Draft Sharks", "ffanalytics"],
  scoring_format: "Half-PPR",
  last_updated: Date
}
```

## 🔄 Data Synchronization

### Automatic Sync
- Data is automatically synced when the application starts
- Use `?refresh=true` query parameter to force a refresh
- Example: `GET /api/players?refresh=true`

### Manual Sync
```bash
# Sync all player data from Python server to MongoDB
curl -X POST http://localhost:5501/api/players/sync
```

### Sync Process
1. **Fetch Data**: Retrieve player data from Python data server
2. **Transform**: Convert to MongoDB schema format
3. **Upsert**: Update existing players or create new ones
4. **Calculate Rankings**: Recompute consensus rankings
5. **Update Indexes**: Ensure optimal query performance

## 📈 Ranking Algorithms

### Consensus Ranking
- **Weighted Average**: Combines rankings from all sources
- **Standard Deviation**: Measures ranking consistency across sources
- **Position-Specific**: Separate rankings for QB, RB, WR, TE

### Value Rating
- **Undervalued**: Player ranked higher than ADP (good value)
- **Fair Value**: Player rank matches ADP
- **Overvalued**: Player ranked lower than ADP (potential reach)

### Calculation Logic
```javascript
// Consensus rank calculation
const ranks = [espn_rank, yahoo_rank, draft_sharks_rank, ffanalytics_rank];
const avgRank = ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length;

// Value rating calculation
const valueDifference = adp - avgRank;
if (valueDifference > 2) return "Undervalued";
if (valueDifference < -2) return "Overvalued";
return "Fair Value";
```

## 🔍 API Endpoints

### Player Data (MongoDB)
```bash
# Get all players
GET /api/players

# Get players by position
GET /api/players/QB
GET /api/players/RB
GET /api/players/WR
GET /api/players/TE

# Search players
GET /api/players/search?q=mccaffrey&position=RB

# Get value picks
GET /api/players/value-picks?position=RB&limit=10

# Player statistics
GET /api/players/stats/summary

# Sync data from Python server
POST /api/players/sync
```

### Query Parameters
- `limit`: Number of players to return (default: 100)
- `refresh`: Force data refresh from Python server
- `position`: Filter by position (QB, RB, WR, TE)
- `q`: Search query for player names or teams

## 🛠️ Customization

### Modify Ranking Algorithm
Edit `backend/src/models/Player.js`:
```javascript
// Custom ranking calculation
playerSchema.methods.calculateConsensusRank = function() {
  // Your custom logic here
  const customWeight = {
    espn: 0.3,
    yahoo: 0.3,
    draft_sharks: 0.2,
    ffanalytics: 0.2
  };
  
  // Apply weights and calculate
  // ...
};
```

### Add Custom Fields
```javascript
// Add to playerSchema
custom_field: {
  type: String,
  default: 'default_value'
},

// Add custom methods
playerSchema.methods.customMethod = function() {
  // Your custom logic
};
```

### Custom Queries
```javascript
// Add to Player model
playerSchema.statics.getCustomPlayers = function(criteria) {
  return this.find(criteria)
    .sort({ custom_field: 1 })
    .select('-__v');
};
```

## 📊 Performance Optimization

### Indexes
The following indexes are automatically created:
- `player_name + position + team` (compound)
- `consensus_rank + position`
- `avg_rank + position`
- `adp + position`
- `value_rating + position`
- `injury_status.status`
- `data_sources`
- `last_updated`

### Query Optimization
```javascript
// Efficient queries
Player.find({ position: 'RB' }).sort({ consensus_rank: 1 }).limit(50);

// Use indexes
Player.find({ 'rankings.espn.rank': { $lte: 10 } });

// Aggregation for statistics
Player.aggregate([
  { $group: { _id: '$position', count: { $sum: 1 } } }
]);
```

## 🔧 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Check MongoDB logs
tail -f ~/data/logs/mongodb.log

# Restart MongoDB
pkill mongod
./start_mongodb.sh
```

### Data Sync Issues
```bash
# Check Python server status
curl http://localhost:5001/health

# Manual sync
curl -X POST http://localhost:5501/api/players/sync

# Check sync logs in backend console
```

### Performance Issues
```bash
# Check MongoDB performance
mongosh --eval "db.players.getIndexes()"
mongosh --eval "db.players.stats()"

# Monitor queries
mongosh --eval "db.setProfilingLevel(2)"
```

## 📈 Monitoring & Maintenance

### Database Statistics
```bash
# Connect to MongoDB
mongosh fantasy_football

# View collections
show collections

# Player count by position
db.players.aggregate([
  { $group: { _id: '$position', count: { $sum: 1 } } }
])

# Recent updates
db.players.find({}, { player_name: 1, last_updated: 1 })
  .sort({ last_updated: -1 })
  .limit(10)
```

### Backup & Restore
```bash
# Backup database
mongodump --db fantasy_football --out ./backup

# Restore database
mongorestore --db fantasy_football ./backup/fantasy_football
```

### Data Cleanup
```bash
# Remove old data
mongosh --eval "
use fantasy_football;
db.players.deleteMany({ last_updated: { \$lt: new Date(Date.now() - 30*24*60*60*1000) } });
"
```

## 🎯 Benefits of MongoDB Integration

1. **Performance**: Local data access is 10-100x faster than API calls
2. **Reliability**: Data persists locally, reducing dependency on external services
3. **Customization**: Implement your own ranking algorithms and scoring systems
4. **Scalability**: Handle large datasets with efficient indexing and queries
5. **Offline Access**: Access player data without internet connection
6. **Real-time Analysis**: Perform complex queries and calculations instantly
7. **Data Ownership**: Full control over your fantasy football data

## 🚀 Next Steps

1. **Start the application** with `./start.sh`
2. **Explore the API** at `http://localhost:5501/health`
3. **View the frontend** at `http://localhost:3000`
4. **Customize rankings** by modifying the Player model
5. **Add new features** using the MongoDB schema

The MongoDB integration transforms your fantasy football analysis from a simple data viewer into a powerful, customizable analysis platform with local data storage and custom ranking algorithms!
