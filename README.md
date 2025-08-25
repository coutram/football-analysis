# 🏈 Fantasy Football Analysis Application

A comprehensive fantasy football analysis platform built with a three-tier architecture, specifically optimized for **Half-PPR scoring** leagues (0.5 points per reception).

## 🎯 Features

- **Multi-Source Data**: ESPN, Yahoo, Draft Sharks, and ffanalytics integration
- **Half-PPR Scoring**: Optimized for your league's scoring format
- **Consensus Rankings**: Combined rankings from multiple sources
- **Draft Strategy**: ADP analysis and draft recommendations
- **Real-time Updates**: Live data from fantasy football sources
- **Responsive UI**: Modern React frontend with Tailwind CSS
- **RESTful API**: Fastify backend with comprehensive endpoints

## 🏗️ Architecture

### Three-Tier Design

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Node.js Backend │    │ Python Data Layer│
│   (Port 3000)   │◄──►│   (Port 5501)   │◄──►│   (Port 5001)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

#### 1. **Data Layer** (`/data`)
- **Multi-Source Integration**: ESPN, Yahoo, Draft Sharks, ffanalytics
- **Web Scraping**: Selenium-based data collection
- **Data Processing**: Consensus rankings and projections
- **Flask API Server**: RESTful endpoints on port 5001
- **Half-PPR Optimization**: Scoring-specific data analysis

#### 2. **Backend API** (`/backend`)
- **Fastify Server**: High-performance Node.js framework
- **Data Aggregation**: Combines data from Python layer
- **Business Logic**: Draft analysis and recommendations
- **RESTful Endpoints**: Comprehensive API on port 5501

#### 3. **Frontend** (`/frontend`)
- **React Application**: Modern, responsive UI
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization and charts
- **Real-time Updates**: Live data from backend

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Chrome Browser** (for web scraping)
- **Git** for version control

### 1. Clone and Setup
```bash
git clone <repository-url>
cd football-analysis
```

### 2. Start Data Layer
```bash
cd data
chmod +x start_data_server.sh
./start_data_server.sh
```
The data server will start on `http://localhost:5001`

### 3. Start Backend
```bash
cd backend
npm install
npm run dev
```
The backend will start on `http://localhost:5501`

### 4. Start Frontend
```bash
cd frontend
npm install
npm start
```
The frontend will start on `http://localhost:3000`

### 5. Or Use the Main Startup Script
```bash
chmod +x start.sh
./start.sh
```

## 📊 Data Sources

### Primary Sources
- **ESPN Fantasy Football**: Player rankings and projections
- **Yahoo Fantasy Sports**: Player rankings and ADP data
- **Draft Sharks**: Half-PPR ADP data and market analysis
- **ffanalytics**: Advanced projections and statistical analysis

### Scoring Format
- **Half-PPR (0.5 points per reception)**
- Standard fantasy scoring for yards and touchdowns
- Optimized for your league's scoring system

## 🔌 API Endpoints

### Data Layer (Port 5001)
```
GET  /health                    - Health check
GET  /api/players              - All players data
GET  /api/players/<position>   - Position-specific players
GET  /api/rankings             - Consensus rankings
GET  /api/projections          - Player projections
GET  /api/adp                  - ADP data
GET  /api/draft/recommendations - Draft recommendations
GET  /api/injuries             - Injury data
GET  /api/stats/summary        - Statistics summary
POST /api/data/refresh         - Refresh all data
GET  /api/data/status          - Data source status
```

### Backend (Port 5501)
```
GET  /api/players              - Player data with analysis
GET  /api/rankings             - Enhanced rankings
GET  /api/draft                - Draft strategy tools
GET  /api/injuries             - Injury analysis
GET  /api/schedule             - Game schedules
GET  /api/teambuilder          - Team building tools
```

## 🎯 Use Cases

### Draft Preparation
- **Consensus Rankings**: Multi-source player rankings
- **ADP Analysis**: Draft Sharks half-PPR ADP data
- **Value Picks**: Rankings vs ADP analysis
- **Position Strategy**: Position-specific recommendations

### In-Season Management
- **Player Analysis**: Performance trends and projections
- **Trade Evaluation**: Player value comparisons
- **Waiver Wire**: Free agent analysis
- **Lineup Optimization**: Start/sit recommendations

### League Analysis
- **Team Comparisons**: Roster strength analysis
- **Schedule Analysis**: Strength of schedule
- **Playoff Projections**: Championship probability
- **Historical Data**: Multi-season trends

## 🛠️ Development

### Project Structure
```
football-analysis/
├── data/                      # Python data layer
│   ├── multi_source_client.py # Multi-source data client
│   ├── data_manager.py        # Data orchestration
│   ├── api_server.py          # Flask API server
│   ├── requirements.txt       # Python dependencies
│   └── start_data_server.sh   # Data server startup
├── backend/                   # Node.js backend
│   ├── src/
│   │   ├── server.js         # Fastify server
│   │   └── routes/           # API routes
│   ├── package.json          # Node.js dependencies
│   └── .env.example          # Environment variables
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   └── App.js            # Main app component
│   ├── package.json          # React dependencies
│   └── tailwind.config.js    # Tailwind configuration
├── start.sh                   # Main startup script
└── README.md                  # This file
```

### Technology Stack
- **Data Layer**: Python, Flask, pandas, Selenium
- **Backend**: Node.js, Fastify, axios
- **Frontend**: React, Tailwind CSS, Recharts
- **Data Sources**: ESPN, Yahoo, Draft Sharks, ffanalytics

## 🔧 Configuration

### Environment Variables
Create `.env` files in each directory based on `.env.example`:

#### Data Layer (`.env`)
```bash
# Data Export Settings
DATA_EXPORT_DIR=data_exports
CACHE_DURATION_HOURS=1

# API Server Settings
API_HOST=0.0.0.0
API_PORT=5001
DEBUG_MODE=true

# Web Scraping Settings
HEADLESS_BROWSER=true
REQUEST_DELAY_SECONDS=1

# Scoring Format
SCORING_FORMAT=Half-PPR
PPR_POINTS=0.5
```

#### Backend (`.env`)
```bash
PORT=5501
NODE_ENV=development
DATA_API_URL=http://localhost:5001
```

## 🧪 Testing

### Test Individual Components
```bash
# Test data layer
cd data
python data_manager.py
python multi_source_client.py

# Test backend
cd backend
npm test

# Test frontend
cd frontend
npm test
```

### Test API Endpoints
```bash
# Data layer health check
curl http://localhost:5001/health

# Get QB players
curl http://localhost:5001/api/players/QB

# Get consensus rankings
curl http://localhost:5501/api/rankings
```

## 🚨 Troubleshooting

### Common Issues

1. **Port Conflicts**
   - Ensure ports 3000, 5001, and 5501 are available
   - Check for other services using these ports

2. **WebDriver Issues**
   - Ensure Chrome is installed
   - Check ChromeDriver compatibility
   - Use `HEADLESS_BROWSER=false` for debugging

3. **Data Source Failures**
   - Check internet connectivity
   - Verify source URLs are accessible
   - Review error logs for specific issues

4. **Cache Issues**
   - Clear cache: `POST /api/data/refresh`
   - Check cache status: `GET /api/data/status`
   - Verify cache directory permissions

### Debug Mode
Enable debug mode in configuration files:
```bash
# Data layer
DEBUG_MODE=true
LOG_LEVEL=DEBUG

# Backend
NODE_ENV=development
DEBUG=true
```

## 🔮 Future Enhancements

### Planned Features
- **Real-time Updates**: WebSocket support for live data
- **Advanced Analytics**: Machine learning projections
- **League Integration**: Direct ESPN/Yahoo league sync
- **Mobile App**: React Native mobile application
- **Historical Analysis**: Multi-season data analysis
- **Weather Integration**: Game-day weather impact

### Data Source Expansion
- **Additional Sources**: More fantasy football sites
- **International Leagues**: Global fantasy football support
- **DFS Integration**: Daily fantasy sports data
- **Sports Betting**: Odds and betting analysis

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Install dependencies for all layers
4. Make your changes
5. Test thoroughly
6. Submit a pull request

### Code Standards
- **Python**: Follow PEP 8, include docstrings
- **JavaScript**: Use ESLint, follow Airbnb style guide
- **React**: Use functional components, hooks
- **Testing**: Include tests for new functionality

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review error logs
3. Test individual components
4. Create an issue with detailed information

## 🏆 Acknowledgments

- **ESPN Fantasy Football** for player rankings
- **Yahoo Fantasy Sports** for ADP data
- **Draft Sharks** for half-PPR ADP analysis
- **ffanalytics** for statistical projections
- **Fantasy Football Community** for feedback and testing

---

**Ready to dominate your fantasy football league with multi-source data analysis?** 🏈⚡

**Optimized for Half-PPR scoring leagues** - Get the edge you need to win your championship!
