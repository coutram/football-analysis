const axios = require('axios');

// Configuration
const DATA_API_BASE_URL = process.env.DATA_API_URL || 'http://localhost:5001';

/**
 * Get draft recommendations from the Python data server
 */
async function getDraftRecommendations(req, reply) {
    try {
        const { position, round, refresh } = req.query;
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/draft/recommendations`;
        const params = new URLSearchParams();
        
        if (position) {
            params.append('position', position.toUpperCase());
        }
        if (round) {
            params.append('round', round);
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
                recommendations: response.data.recommendations,
                scoring_format: response.data.scoring_format,
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch draft recommendations from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error('Error fetching draft recommendations:', error.message);
        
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
 * Get ADP data from the Python data server
 */
async function getADPData(req, reply) {
    try {
        const { position, format, refresh } = req.query;
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/adp`;
        const params = new URLSearchParams();
        
        if (position) {
            params.append('position', position.toUpperCase());
        }
        if (format) {
            params.append('format', format);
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
                format: response.data.format,
                scoring_format: response.data.scoring_format,
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch ADP data from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error('Error fetching ADP data:', error.message);
        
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
 * Get draft strategy insights based on consensus rankings and ADP
 */
async function getDraftStrategy(req, reply) {
    try {
        const { position, round } = req.query;
        
        // Get draft recommendations
        const recommendationsUrl = `${DATA_API_BASE_URL}/api/draft/recommendations`;
        const recommendationsParams = new URLSearchParams();
        
        if (position) {
            recommendationsParams.append('position', position.toUpperCase());
        }
        if (round) {
            recommendationsParams.append('round', round);
        }
        
        const recommendationsResponse = await axios.get(
            `${recommendationsUrl}?${recommendationsParams.toString()}`
        );
        
        // Get ADP data for comparison
        const adpUrl = `${DATA_API_BASE_URL}/api/adp`;
        const adpParams = new URLSearchParams();
        
        if (position) {
            adpParams.append('position', position.toUpperCase());
        }
        
        const adpResponse = await axios.get(`${adpUrl}?${adpParams.toString()}`);
        
        if (recommendationsResponse.data.success && adpResponse.data.success) {
            // Analyze draft strategy based on recommendations and ADP
            const strategy = analyzeDraftStrategy(
                recommendationsResponse.data.recommendations,
                adpResponse.data.data,
                position,
                round
            );
            
            return reply.send({
                success: true,
                strategy,
                recommendations: recommendationsResponse.data.recommendations,
                adp_data: adpResponse.data.data,
                position: position || 'All',
                round: round || 'All',
                scoring_format: 'Half-PPR',
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch data for draft strategy analysis',
                recommendations_error: recommendationsResponse.data.error,
                adp_error: adpResponse.data.error
            });
        }
        
    } catch (error) {
        console.error('Error generating draft strategy:', error.message);
        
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
 * Analyze draft strategy based on recommendations and ADP data
 */
function analyzeDraftStrategy(recommendations, adpData, position, round) {
    const strategy = {
        position_focus: position || 'Balanced',
        round_strategy: round || 'Best Available',
        value_picks: [],
        reaches: [],
        sleepers: [],
        general_advice: []
    };
    
    if (!recommendations || !recommendations.recommendations) {
        return strategy;
    }
    
    // Analyze value picks (ranked higher than ADP)
    strategy.value_picks = recommendations.recommendations
        .filter(rec => rec.value_rating === 'Undervalued')
        .slice(0, 5)
        .map(rec => ({
            player_name: rec.player_name,
            position: rec.position,
            team: rec.team,
            consensus_rank: rec.consensus_rank,
            adp: rec.adp,
            value_difference: rec.adp ? rec.adp - rec.consensus_rank : 'Unknown',
            reason: rec.reason
        }));
    
    // Analyze reaches (ranked lower than ADP)
    strategy.reaches = recommendations.recommendations
        .filter(rec => rec.value_rating === 'Overvalued')
        .slice(0, 5)
        .map(rec => ({
            player_name: rec.player_name,
            position: rec.position,
            team: rec.team,
            consensus_rank: rec.consensus_rank,
            adp: rec.adp,
            value_difference: rec.adp ? rec.consensus_rank - rec.adp : 'Unknown',
            reason: rec.reason
        }));
    
    // Identify sleepers (players with high upside but lower ADP)
    strategy.sleepers = recommendations.recommendations
        .filter(rec => rec.value_rating === 'Undervalued' && rec.consensus_rank > 50)
        .slice(0, 5)
        .map(rec => ({
            player_name: rec.player_name,
            position: rec.position,
            team: rec.team,
            consensus_rank: rec.consensus_rank,
            adp: rec.adp,
            upside: 'High',
            reason: rec.reason
        }));
    
    // Generate general advice
    if (position) {
        strategy.general_advice.push(`Focus on ${position} depth in the middle rounds`);
        strategy.general_advice.push(`Consider reaching for elite ${position} talent early`);
    }
    
    if (round) {
        strategy.general_advice.push(`Round ${round} strategy: Target high-upside players`);
        strategy.general_advice.push(`Avoid reaching for players in round ${round}`);
    }
    
    strategy.general_advice.push('Use consensus rankings to identify value picks');
    strategy.general_advice.push('Monitor ADP trends for market inefficiencies');
    strategy.general_advice.push('Half-PPR scoring favors pass-catching RBs and volume WRs');
    
    return strategy;
}

module.exports = {
    getDraftRecommendations,
    getADPData,
    getDraftStrategy
};
