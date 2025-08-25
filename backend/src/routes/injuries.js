const axios = require('axios');

// Configuration
const DATA_API_BASE_URL = process.env.DATA_API_URL || 'http://localhost:5001';

/**
 * Get injury data from the Python data server
 */
async function getInjuries(req, reply) {
    try {
        const { position, severity, refresh } = req.query;
        
        // Build the URL for the Python data server
        let url = `${DATA_API_BASE_URL}/api/injuries`;
        const params = new URLSearchParams();
        
        if (refresh === 'true') {
            params.append('refresh', 'true');
        }
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }
        
        // Fetch data from Python data server
        const response = await axios.get(url);
        
        if (response.data.success) {
            let filteredData = response.data.data;
            
            // Filter by position if specified
            if (position) {
                filteredData = filteredData.filter(injury => 
                    injury.position === position.toUpperCase()
                );
            }
            
            // Filter by severity if specified
            if (severity) {
                const validSeverities = ['Questionable', 'Doubtful', 'Out', 'IR'];
                if (validSeverities.includes(severity)) {
                    filteredData = filteredData.filter(injury => 
                        injury.injury === severity
                    );
                }
            }
            
            return reply.send({
                success: true,
                data: filteredData,
                count: filteredData.length,
                position: position || 'All',
                severity: severity || 'All',
                note: response.data.note || 'Injury data from multiple sources',
                last_updated: new Date().toISOString()
            });
        } else {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch injury data from data server',
                details: response.data.error
            });
        }
        
    } catch (error) {
        console.error('Error fetching injury data:', error.message);
        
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
 * Get injury analysis and impact assessment
 */
async function getInjuryAnalysis(req, reply) {
    try {
        const { position } = req.query;
        
        // Get injury data
        const injuriesUrl = `${DATA_API_BASE_URL}/api/injuries`;
        const injuriesResponse = await axios.get(injuriesUrl);
        
        if (!injuriesResponse.data.success) {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch injury data for analysis',
                details: injuriesResponse.data.error
            });
        }
        
        // Get player rankings for impact assessment
        const rankingsUrl = `${DATA_API_BASE_URL}/api/rankings`;
        const rankingsParams = new URLSearchParams();
        
        if (position) {
            rankingsParams.append('position', position.toUpperCase());
        }
        
        const rankingsResponse = await axios.get(
            `${rankingsUrl}?${rankingsParams.toString()}`
        );
        
        if (!rankingsResponse.data.success) {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch rankings for injury analysis',
                details: rankingsResponse.data.error
            });
        }
        
        // Analyze injury impact
        const analysis = analyzeInjuryImpact(
            injuriesResponse.data.data,
            rankingsResponse.data.data,
            position
        );
        
        return reply.send({
            success: true,
            analysis,
            injury_data: injuriesResponse.data.data,
            rankings_data: rankingsResponse.data.data,
            position: position || 'All',
            scoring_format: 'Half-PPR',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error generating injury analysis:', error.message);
        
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
 * Get injury trends and patterns
 */
async function getInjuryTrends(req, reply) {
    try {
        const { position, timeframe } = req.query;
        
        // Get injury data
        const injuriesUrl = `${DATA_API_BASE_URL}/api/injuries`;
        const injuriesResponse = await axios.get(injuriesUrl);
        
        if (!injuriesResponse.data.success) {
            return reply.status(500).send({
                success: false,
                error: 'Failed to fetch injury data for trend analysis',
                details: injuriesResponse.data.error
            });
        }
        
        // Analyze injury trends
        const trends = analyzeInjuryTrends(
            injuriesResponse.data.data,
            position,
            timeframe
        );
        
        return reply.send({
            success: true,
            trends,
            injury_data: injuriesResponse.data.data,
            position: position || 'All',
            timeframe: timeframe || 'Current',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error generating injury trends:', error.message);
        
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
 * Analyze injury impact on player value and rankings
 */
function analyzeInjuryImpact(injuries, rankings, position) {
    const analysis = {
        high_impact_injuries: [],
        moderate_impact_injuries: [],
        low_impact_injuries: [],
        replacement_recommendations: [],
        risk_assessment: 'Low'
    };
    
    if (!injuries || !rankings) {
        return analysis;
    }
    
    // Filter injuries by position if specified
    let relevantInjuries = injuries;
    if (position) {
        relevantInjuries = injuries.filter(injury => 
            injury.position === position.toUpperCase()
        );
    }
    
    // Categorize injuries by impact
    relevantInjuries.forEach(injury => {
        // Find player in rankings
        const playerRanking = rankings.find(rank => 
            rank.player_name === injury.player_name
        );
        
        if (playerRanking) {
            const impact = assessInjuryImpact(injury, playerRanking);
            
            if (impact === 'High') {
                analysis.high_impact_injuries.push({
                    player_name: injury.player_name,
                    position: injury.position,
                    team: injury.team,
                    injury: injury.injury,
                    status: injury.status,
                    rank: playerRanking.consensus_rank,
                    impact_reason: 'Top-ranked player with significant injury'
                });
            } else if (impact === 'Moderate') {
                analysis.moderate_impact_injuries.push({
                    player_name: injury.player_name,
                    position: injury.position,
                    team: injury.team,
                    injury: injury.injury,
                    status: injury.status,
                    rank: playerRanking.consensus_rank,
                    impact_reason: 'Mid-tier player with moderate injury'
                });
            } else {
                analysis.low_impact_injuries.push({
                    player_name: injury.player_name,
                    position: injury.position,
                    team: injury.team,
                    injury: injury.injury,
                    status: injury.status,
                    rank: playerRanking.consensus_rank,
                    impact_reason: 'Lower-ranked player with minor injury'
                });
            }
        }
    });
    
    // Generate replacement recommendations
    if (analysis.high_impact_injuries.length > 0) {
        analysis.risk_assessment = 'High';
        analysis.replacement_recommendations = generateReplacementRecommendations(
            analysis.high_impact_injuries,
            rankings
        );
    } else if (analysis.moderate_impact_injuries.length > 0) {
        analysis.risk_assessment = 'Moderate';
    }
    
    return analysis;
}

/**
 * Assess the impact level of an injury
 */
function assessInjuryImpact(injury, ranking) {
    const rank = ranking.consensus_rank;
    const injuryStatus = injury.injury;
    
    // High impact: Top 20 player with serious injury
    if (rank <= 20 && (injuryStatus === 'Out' || injuryStatus === 'IR')) {
        return 'High';
    }
    
    // Moderate impact: Top 50 player with questionable status
    if (rank <= 50 && injuryStatus === 'Questionable') {
        return 'Moderate';
    }
    
    // Low impact: Lower-ranked player or minor injury
    return 'Low';
}

/**
 * Generate replacement recommendations for injured players
 */
function generateReplacementRecommendations(injuredPlayers, rankings) {
    const recommendations = [];
    
    injuredPlayers.forEach(injured => {
        // Find healthy players in similar ranking range
        const similarRankings = rankings.filter(rank => 
            rank.position === injured.position &&
            rank.consensus_rank >= injured.rank - 10 &&
            rank.consensus_rank <= injured.rank + 10
        );
        
        // Sort by rank and take top 3
        const topReplacements = similarRankings
            .sort((a, b) => a.consensus_rank - b.consensus_rank)
            .slice(0, 3);
        
        recommendations.push({
            injured_player: injured.player_name,
            position: injured.position,
            replacements: topReplacements.map(rep => ({
                player_name: rep.player_name,
                team: rep.team,
                rank: rep.consensus_rank,
                reason: `Similar rank (${rep.consensus_rank}) to injured player (${injured.rank})`
            }))
        });
    });
    
    return recommendations;
}

/**
 * Analyze injury trends and patterns
 */
function analyzeInjuryTrends(injuries, position, timeframe) {
    const trends = {
        position_breakdown: {},
        severity_distribution: {},
        team_analysis: {},
        recommendations: []
    };
    
    if (!injuries) {
        return trends;
    }
    
    // Filter by position if specified
    let relevantInjuries = injuries;
    if (position) {
        relevantInjuries = injuries.filter(injury => 
            injury.position === position.toUpperCase()
        );
    }
    
    // Position breakdown
    relevantInjuries.forEach(injury => {
        if (!trends.position_breakdown[injury.position]) {
            trends.position_breakdown[injury.position] = 0;
        }
        trends.position_breakdown[injury.position]++;
    });
    
    // Severity distribution
    relevantInjuries.forEach(injury => {
        if (!trends.severity_distribution[injury.injury]) {
            trends.severity_distribution[injury.injury] = 0;
        }
        trends.severity_distribution[injury.injury]++;
    });
    
    // Team analysis
    relevantInjuries.forEach(injury => {
        if (!trends.team_analysis[injury.team]) {
            trends.team_analysis[injury.team] = 0;
        }
        trends.team_analysis[injury.team]++;
    });
    
    // Generate recommendations
    if (Object.keys(trends.position_breakdown).length > 0) {
        const mostInjuredPosition = Object.entries(trends.position_breakdown)
            .sort(([,a], [,b]) => b - a)[0][0];
        
        trends.recommendations.push(
            `${mostInjuredPosition} position has the most injuries - consider depth in this position`
        );
    }
    
    if (trends.severity_distribution['Out'] > 0) {
        trends.recommendations.push(
            'Multiple players are out - focus on healthy alternatives'
        );
    }
    
    trends.recommendations.push('Monitor injury reports regularly for updates');
    trends.recommendations.push('Consider handcuffing top RBs to mitigate injury risk');
    
    return trends;
}

module.exports = {
    getInjuries,
    getInjuryAnalysis,
    getInjuryTrends
};
