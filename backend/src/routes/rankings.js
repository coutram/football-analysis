const axios = require('axios');

// Configuration
const DATA_API_BASE_URL = process.env.DATA_API_URL || 'http://localhost:5001';

/**
 * Get consensus rankings from the Python data server
 */
async function getRankings(req, reply) {
    try {
        const { position, limit, refresh } = req.query;
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/rankings`;
        const params = new URLSearchParams();
        
        if (position) {
            params.append('position', position.toUpperCase());
        }
        if (limit) {
            params.append('limit', limit);
        }
        if (refresh === 'true') {
            params.append('refresh', 'true');
        }
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }
        
        // Fetch data from Python data server
        const response = await axios.get(url);
        
        if (response.data.success) {
            return reply.send({
                success: true,
                data: response.data.data,
                count: response.data.count,
                position: response.data.position,
                scoring_format: response.data.scoring_format,
                sources: response.data.sources || ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch rankings from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error('Error fetching rankings:', error.message);
        
        // Check if it's a connection error to the data server
        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            return reply.status(503).send({
                success: false,
                error: 'Data server is not available',
                message: 'Please ensure the Python data server is running on port 5001',
                code: 'DATA_SERVER_UNAVAILABLE'
            });
        }
        
        // Check if it's an axios error with response
        if (error.response) {
            return reply.status(error.response.status).send({
                success: false,
                error: 'Data server error',
                message: error.response.data.error || 'Unknown error from data server',
                status: error.response.status
            });
        }
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get rankings by position from the Python data server
 */
async function getRankingsByPosition(req, reply) {
    try {
        const { position } = req.params;
        const { limit, refresh } = req.query;
        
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
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/rankings`;
        const params = new URLSearchParams();
        
        params.append('position', position.toUpperCase());
        if (limit) {
            params.append('limit', limit);
        }
        if (refresh === 'true') {
            params.append('refresh', 'true');
        }
        
        url += `?${params.toString()}`;
        
        // Fetch data from Python data server
        const response = await axios.get(url);
        
        if (response.data.success) {
            return reply.send({
                success: true,
                data: response.data.data,
                count: response.data.count,
                position: position.toUpperCase(),
                scoring_format: response.data.scoring_format,
                sources: response.data.sources || ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch position rankings from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error(`Error fetching ${req.params.position} rankings:`, error.message);
        
        // Check if it's a connection error to the data server
        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            return reply.status(503).send({
                success: false,
                error: 'Data server is not available',
                message: 'Please ensure the Python data server is running on port 5001',
                code: 'DATA_SERVER_UNAVAILABLE'
            });
        }
        
        // Check if it's an axios error with response
        if (error.response) {
            return reply.status(error.response.status).send({
                success: false,
                error: 'Data server error',
                message: error.response.data.error || 'Unknown error from data server',
                status: error.response.status
            });
        }
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get top players by position from the Python data server
 */
async function getTopPlayers(req, reply) {
    try {
        const { position, limit = 10 } = req.query;
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/rankings`;
        const params = new URLSearchParams();
        
        if (position) {
            params.append('position', position.toUpperCase());
        }
        params.append('limit', limit);
        
        url += `?${params.toString()}`;
        
        // Fetch data from Python data server
        const response = await axios.get(url);
        
        if (response.data.success) {
            // Get top players based on consensus rank
            const topPlayers = response.data.data.slice(0, parseInt(limit));
            
            return reply.send({
                success: true,
                data: topPlayers,
                count: topPlayers.length,
                position: response.data.position,
                limit: parseInt(limit),
                scoring_format: response.data.scoring_format,
                sources: response.data.sources || ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch top players from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error('Error fetching top players:', error.message);
        
        // Check if it's a connection error to the data server
        if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
            return reply.status(503).send({
                success: false,
                error: 'Data server is not available',
                message: 'Please ensure the Python data server is running on port 5001',
                code: 'DATA_SERVER_UNAVAILABLE'
            });
        }
        
        // Check if it's an axios error with response
        if (error.response) {
            return reply.status(error.response.status).send({
                success: false,
                error: 'Data server error',
                message: error.response.data.error || 'Unknown error from data server',
                status: error.response.status
            });
        }
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

module.exports = {
    getRankings,
    getRankingsByPosition,
    getTopPlayers
};
