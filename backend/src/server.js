#!/usr/bin/env node

const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const rateLimit = require('@fastify/rate-limit');

// Import database connection
const connectDB = require('./config/database');

// Import route functions
const { getPlayers, getPlayersByPosition, getPlayerStatsSummary, searchPlayers, getValuePicks, syncPlayerData } = require('./routes/players');
const { getRankings, getRankingsByPosition, getTopPlayers } = require('./routes/rankings');
const { getDraftRecommendations, getADPData, getDraftStrategy } = require('./routes/draft');
const { getInjuries, getInjuryAnalysis, getInjuryTrends } = require('./routes/injuries');
const { getSchedule, getStrengthOfSchedule, getByeWeeks, getPlayoffSchedule } = require('./routes/schedule');

// Register plugins
fastify.register(cors, {
  origin: true,
  credentials: true
});

fastify.register(helmet, {
  contentSecurityPolicy: false
});

fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute'
});

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { 
    status: 'healthy', 
    service: 'Fantasy Football Backend API',
    database: 'MongoDB',
    timestamp: new Date().toISOString(),
    data_sources: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
    scoring_format: 'Half-PPR'
  };
});

// Players routes with MongoDB
fastify.get('/api/players', getPlayers);
fastify.get('/api/players/:position', getPlayersByPosition);
fastify.get('/api/players/stats/summary', getPlayerStatsSummary);
fastify.get('/api/players/search', searchPlayers);
fastify.get('/api/players/value-picks', getValuePicks);
fastify.post('/api/players/sync', syncPlayerData);

// Rankings routes
fastify.get('/api/rankings', getRankings);
fastify.get('/api/rankings/position/:position', getRankingsByPosition);
fastify.get('/api/rankings/top', getTopPlayers);

// Draft routes
fastify.get('/api/draft/recommendations', getDraftRecommendations);
fastify.get('/api/draft/adp', getADPData);
fastify.get('/api/draft/strategy', getDraftStrategy);

// Injuries routes
fastify.get('/api/injuries', getInjuries);
fastify.get('/api/injuries/analysis', getInjuryAnalysis);
fastify.get('/api/injuries/trends', getInjuryTrends);

// Schedule routes
fastify.get('/api/schedule', getSchedule);
fastify.get('/api/schedule/sos', getStrengthOfSchedule);
fastify.get('/api/schedule/bye-weeks', getByeWeeks);
fastify.get('/api/schedule/playoffs', getPlayoffSchedule);

// Team builder route (placeholder for now)
fastify.get('/api/teambuilder', async (request, reply) => {
  return {
    success: true,
    message: 'Team builder functionality coming soon',
    features: [
      'Roster construction',
      'Position balance analysis',
      'Bye week optimization',
      'Strength of schedule integration'
    ],
    last_updated: new Date().toISOString()
  };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  
  // Handle specific error types
  if (error.code === 'FST_ERR_BAD_URL') {
    return reply.status(400).send({
      success: false,
      error: 'Invalid URL',
      message: 'The requested URL is malformed'
    });
  }
  
  if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') {
    return reply.status(400).send({
      success: false,
      error: 'Invalid content type',
      message: 'The request contains an invalid content type'
    });
  }
  
  // Default error response
  return reply.status(500).send({
    success: false,
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

// 404 handler
fastify.setNotFoundHandler((request, reply) => {
  return reply.status(404).send({
    success: false,
    error: 'Endpoint not found',
    message: `The endpoint ${request.method} ${request.url} does not exist`,
    available_endpoints: [
      'GET  /health',
      'GET  /api/players',
      'GET  /api/players/:position',
      'GET  /api/players/stats/summary',
      'GET  /api/players/search',
      'GET  /api/players/value-picks',
      'POST /api/players/sync',
      'GET  /api/rankings',
      'GET  /api/rankings/position/:position',
      'GET  /api/draft/recommendations',
      'GET  /api/draft/adp',
      'GET  /api/draft/strategy',
      'GET  /api/injuries',
      'GET  /api/injuries/analysis',
      'GET  /api/injuries/trends',
      'GET  /api/schedule',
      'GET  /api/schedule/sos',
      'GET  /api/schedule/bye-weeks',
      'GET  /api/schedule/playoffs',
      'GET  /api/teambuilder'
    ]
  });
});

// Start server
const start = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();
    
    const port = process.env.PORT || 5501;
    const host = process.env.HOST || '0.0.0.0';
    
    await fastify.listen({ port, host });
    
    console.log('🏈 Fantasy Football Backend API Server Started');
    console.log('==============================================');
    console.log(`📍 Server running on: http://${host}:${port}`);
    console.log('🗄️  Database: MongoDB (Local)');
    console.log('🔌 Data sources: ESPN, Yahoo, Draft Sharks, ffanalytics');
    console.log('⚡ Scoring format: Half-PPR');
    console.log('');
    console.log('📚 Available endpoints:');
    console.log('   GET  /health                    - Health check');
    console.log('   GET  /api/players               - All players (MongoDB)');
    console.log('   GET  /api/players/:position     - Position-specific players');
    console.log('   GET  /api/players/stats/summary - Player statistics');
    console.log('   GET  /api/players/search        - Search players');
    console.log('   GET  /api/players/value-picks   - Undervalued players');
    console.log('   POST /api/players/sync          - Sync from Python server');
    console.log('   GET  /api/rankings              - Consensus rankings');
    console.log('   GET  /api/draft/recommendations - Draft recommendations');
    console.log('   GET  /api/draft/adp             - ADP data');
    console.log('   GET  /api/draft/strategy        - Draft strategy analysis');
    console.log('   GET  /api/injuries              - Injury data');
    console.log('   GET  /api/injuries/analysis     - Injury impact analysis');
    console.log('   GET  /api/injuries/trends       - Injury trends');
    console.log('   GET  /api/schedule              - NFL schedule');
    console.log('   GET  /api/schedule/sos          - Strength of schedule');
    console.log('   GET  /api/schedule/bye-weeks    - Bye week information');
    console.log('   GET  /api/schedule/playoffs     - Playoff schedule');
    console.log('   GET  /api/teambuilder           - Team building tools');
    console.log('');
    console.log('🔄 Data Flow:');
    console.log('   React Frontend → Node.js Backend → MongoDB (Local)');
    console.log('   Python Data Server → MongoDB Sync (On-demand)');
    console.log('');
    console.log('💾 Local MongoDB storage with custom ranking algorithms');
    console.log('🛡️ Security headers and rate limiting enabled');
    
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
