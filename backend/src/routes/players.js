const playerService = require('../services/playerService');

/**
 * Get all players data from MongoDB with local ranking
 */
async function getPlayers(req, reply) {
    try {
        const { position, refresh, limit = 100 } = req.query;
        
        // If refresh is requested, sync data from Python server first
        if (refresh === 'true') {
            await playerService.syncPlayerData();
        }
        
        // Get players from MongoDB
        const result = await playerService.getAllPlayers(position, parseInt(limit));
        
        return reply.send(result);
        
    } catch (error) {
        console.error('Error fetching players data:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get players by position from MongoDB with local ranking
 */
async function getPlayersByPosition(req, reply) {
    try {
        const { position } = req.params;
        const { refresh, limit = 100 } = req.query;
        
        // Validate position
        const validPositions = ['QB', 'RB', 'WR', 'TE'];
        if (!validPositions.includes(position.toUpperCase())) {
            return reply.status(400).send({
                success: false,
                error: 'Invalid position',
                message: 'Position must be one of: QB, RB, WR, TE',
                valid_positions: validPositions
            });
        }
        
        // If refresh is requested, sync data from Python server first
        if (refresh === 'true') {
            await playerService.syncPlayerData();
        }
        
        // Get players from MongoDB
        const result = await playerService.getPlayersByPosition(
            position.toUpperCase(), 
            parseInt(limit)
        );
        
        return reply.send(result);
        
    } catch (error) {
        console.error(`Error fetching ${req.params.position} players:`, error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get player statistics summary from MongoDB
 */
async function getPlayerStatsSummary(req, reply) {
    try {
        const result = await playerService.getPlayerStatsSummary();
        return reply.send(result);
        
    } catch (error) {
        console.error('Error fetching player stats summary:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Search players by name or team
 */
async function searchPlayers(req, reply) {
    try {
        const { q: query, position, limit = 50 } = req.query;
        
        if (!query) {
            return reply.status(400).send({
                success: false,
                error: 'Missing search query',
                message: 'Query parameter "q" is required'
            });
        }
        
        const result = await playerService.searchPlayers(
            query, 
            position, 
            parseInt(limit)
        );
        
        return reply.send(result);
        
    } catch (error) {
        console.error('Error searching players:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get value picks (undervalued players)
 */
async function getValuePicks(req, reply) {
    try {
        const { position, limit = 20 } = req.query;
        
        const result = await playerService.getValuePicks(position, parseInt(limit));
        return reply.send(result);
        
    } catch (error) {
        console.error('Error fetching value picks:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Sync player data from Python server to MongoDB
 */
async function syncPlayerData(req, reply) {
    try {
        const result = await playerService.syncPlayerData();
        
        return reply.send({
            success: true,
            message: 'Player data synchronized successfully',
            sync_result: result,
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error syncing player data:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Sync failed',
            message: error.message
        });
    }
}

module.exports = {
    getPlayers,
    getPlayersByPosition,
    getPlayerStatsSummary,
    searchPlayers,
    getValuePicks,
    syncPlayerData
};
