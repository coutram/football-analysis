const axios = require('axios');

// Configuration
const DATA_API_BASE_URL = process.env.DATA_API_URL || 'http://localhost:5001';

/**
 * Get NFL schedule and game information
 */
async function getSchedule(req, reply) {
    try {
        const { week, team, season } = req.query;
        
        // For now, return mock schedule data since the Python data server doesn't have schedule endpoints yet
        // In the future, this would integrate with NFL API or other schedule data sources
        
        const mockSchedule = generateMockSchedule(week, team, season);
        
        return reply.send({
            success: true,
            data: mockSchedule,
            count: mockSchedule.length,
            week: week || 'All',
            team: team || 'All',
            season: season || 2025,
            note: 'Schedule data - will integrate with NFL API in future updates',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error fetching schedule data:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get strength of schedule analysis
 */
async function getStrengthOfSchedule(req, reply) {
    try {
        const { team, position } = req.query;
        
        // Get player rankings to analyze strength of schedule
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
                error: 'Failed to fetch rankings for SOS analysis',
                details: rankingsResponse.data.error
            });
        }
        
        // Generate strength of schedule analysis
        const sosAnalysis = analyzeStrengthOfSchedule(
            rankingsResponse.data.data,
            team,
            position
        );
        
        return reply.send({
            success: true,
            analysis: sosAnalysis,
            rankings_data: rankingsResponse.data.data,
            team: team || 'All',
            position: position || 'All',
            scoring_format: 'Half-PPR',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error generating strength of schedule analysis:', error.message);
        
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
 * Get bye week information
 */
async function getByeWeeks(req, reply) {
    try {
        const { team } = req.query;
        
        // Mock bye week data - in future would come from NFL API
        const byeWeeks = generateMockByeWeeks(team);
        
        return reply.send({
            success: true,
            data: byeWeeks,
            count: byeWeeks.length,
            team: team || 'All',
            note: 'Bye week data - will integrate with NFL API in future updates',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error fetching bye week data:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Get playoff schedule and analysis
 */
async function getPlayoffSchedule(req, reply) {
    try {
        const { round } = req.query;
        
        // Mock playoff schedule - in future would come from NFL API
        const playoffSchedule = generateMockPlayoffSchedule(round);
        
        return reply.send({
            success: true,
            data: playoffSchedule,
            count: playoffSchedule.length,
            round: round || 'All',
            note: 'Playoff schedule data - will integrate with NFL API in future updates',
            last_updated: new Date().toISOString()
        });
        
    } catch (error) {
        console.error('Error fetching playoff schedule:', error.message);
        
        return reply.status(500).send({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
}

/**
 * Generate mock NFL schedule data
 */
function generateMockSchedule(week, team, season) {
    const teams = [
        'BUF', 'MIA', 'NE', 'NYJ', 'BAL', 'CIN', 'CLE', 'PIT',
        'HOU', 'IND', 'JAX', 'TEN', 'DEN', 'KC', 'LV', 'LAC',
        'DAL', 'NYG', 'PHI', 'WAS', 'CHI', 'DET', 'GB', 'MIN',
        'ATL', 'CAR', 'NO', 'TB', 'ARI', 'LAR', 'SF', 'SEA'
    ];
    
    const schedule = [];
    
    // Generate games for specified week or all weeks
    const weeks = week ? [parseInt(week)] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    
    weeks.forEach(w => {
        // Generate 16 games per week (32 teams / 2)
        for (let i = 0; i < 16; i++) {
            const team1 = teams[i * 2];
            const team2 = teams[i * 2 + 1];
            
            if (team && team !== team1 && team !== team2) {
                continue;
            }
            
            schedule.push({
                week: w,
                game_id: `W${w}_G${i + 1}`,
                home_team: team1,
                away_team: team2,
                date: `2025-${String(Math.floor((w - 1) / 4) + 9).padStart(2, '0')}-${String(((w - 1) % 4) * 7 + 1).padStart(2, '0')}`,
                time: '1:00 PM ET',
                venue: `${team1} Stadium`,
                broadcast: 'CBS/FOX',
                weather: 'Partly Cloudy, 72°F',
                wind: '5 mph'
            });
        }
    });
    
    return schedule;
}

/**
 * Generate mock bye week data
 */
function generateMockByeWeeks(team) {
    const byeWeeks = [
        { team: 'BUF', bye_week: 7, opponents: ['MIA', 'NE', 'NYJ'] },
        { team: 'MIA', bye_week: 7, opponents: ['BUF', 'NE', 'NYJ'] },
        { team: 'NE', bye_week: 7, opponents: ['BUF', 'MIA', 'NYJ'] },
        { team: 'NYJ', bye_week: 7, opponents: ['BUF', 'MIA', 'NE'] },
        { team: 'BAL', bye_week: 8, opponents: ['CIN', 'CLE', 'PIT'] },
        { team: 'CIN', bye_week: 8, opponents: ['BAL', 'CLE', 'PIT'] },
        { team: 'CLE', bye_week: 8, opponents: ['BAL', 'CIN', 'PIT'] },
        { team: 'PIT', bye_week: 8, opponents: ['BAL', 'CIN', 'CLE'] },
        { team: 'HOU', bye_week: 9, opponents: ['IND', 'JAX', 'TEN'] },
        { team: 'IND', bye_week: 9, opponents: ['HOU', 'JAX', 'TEN'] },
        { team: 'JAX', bye_week: 9, opponents: ['HOU', 'IND', 'TEN'] },
        { team: 'TEN', bye_week: 9, opponents: ['HOU', 'IND', 'JAX'] },
        { team: 'DEN', bye_week: 10, opponents: ['KC', 'LV', 'LAC'] },
        { team: 'KC', bye_week: 10, opponents: ['DEN', 'LV', 'LAC'] },
        { team: 'LV', bye_week: 10, opponents: ['DEN', 'KC', 'LAC'] },
        { team: 'LAC', bye_week: 10, opponents: ['DEN', 'KC', 'LV'] },
        { team: 'DAL', bye_week: 11, opponents: ['NYG', 'PHI', 'WAS'] },
        { team: 'NYG', bye_week: 11, opponents: ['DAL', 'PHI', 'WAS'] },
        { team: 'PHI', bye_week: 11, opponents: ['DAL', 'NYG', 'WAS'] },
        { team: 'WAS', bye_week: 11, opponents: ['DAL', 'NYG', 'PHI'] },
        { team: 'CHI', bye_week: 12, opponents: ['DET', 'GB', 'MIN'] },
        { team: 'DET', bye_week: 12, opponents: ['CHI', 'GB', 'MIN'] },
        { team: 'GB', bye_week: 12, opponents: ['CHI', 'DET', 'MIN'] },
        { team: 'MIN', bye_week: 12, opponents: ['CHI', 'DET', 'GB'] },
        { team: 'ATL', bye_week: 13, opponents: ['CAR', 'NO', 'TB'] },
        { team: 'CAR', bye_week: 13, opponents: ['ATL', 'NO', 'TB'] },
        { team: 'NO', bye_week: 13, opponents: ['ATL', 'CAR', 'TB'] },
        { team: 'TB', bye_week: 13, opponents: ['ATL', 'CAR', 'NO'] },
        { team: 'ARI', bye_week: 14, opponents: ['LAR', 'SF', 'SEA'] },
        { team: 'LAR', bye_week: 14, opponents: ['ARI', 'SF', 'SEA'] },
        { team: 'SF', bye_week: 14, opponents: ['ARI', 'LAR', 'SEA'] },
        { team: 'SEA', bye_week: 14, opponents: ['ARI', 'LAR', 'SF'] }
    ];
    
    if (team) {
        return byeWeeks.filter(bye => bye.team === team.toUpperCase());
    }
    
    return byeWeeks;
}

/**
 * Generate mock playoff schedule
 */
function generateMockPlayoffSchedule(round) {
    const playoffSchedule = {
        'Wild Card': [
            { game_id: 'WC1', home_team: 'BUF', away_team: 'MIA', date: '2026-01-10', time: '8:15 PM ET' },
            { game_id: 'WC2', home_team: 'BAL', away_team: 'CIN', date: '2026-01-11', time: '1:00 PM ET' },
            { game_id: 'WC3', home_team: 'KC', away_team: 'LAC', date: '2026-01-11', time: '4:30 PM ET' },
            { game_id: 'WC4', home_team: 'SF', away_team: 'SEA', date: '2026-01-12', time: '1:00 PM ET' }
        ],
        'Divisional': [
            { game_id: 'DIV1', home_team: 'BUF', away_team: 'BAL', date: '2026-01-17', time: '8:15 PM ET' },
            { game_id: 'DIV2', home_team: 'KC', away_team: 'SF', date: '2026-01-18', time: '6:30 PM ET' }
        ],
        'Conference': [
            { game_id: 'AFC', home_team: 'BUF', away_team: 'KC', date: '2026-01-25', time: '3:00 PM ET' },
            { game_id: 'NFC', home_team: 'SF', away_team: 'DAL', date: '2026-01-26', time: '6:30 PM ET' }
        ],
        'Super Bowl': [
            { game_id: 'SB', home_team: 'BUF', away_team: 'SF', date: '2026-02-08', time: '6:30 PM ET', venue: 'Allegiant Stadium' }
        ]
    };
    
    if (round) {
        return playoffSchedule[round] || [];
    }
    
    return playoffSchedule;
}

/**
 * Analyze strength of schedule based on player rankings
 */
function analyzeStrengthOfSchedule(rankings, team, position) {
    const analysis = {
        overall_sos: 'Medium',
        position_sos: {},
        team_analysis: {},
        recommendations: []
    };
    
    if (!rankings) {
        return analysis;
    }
    
    // Filter rankings by position if specified
    let relevantRankings = rankings;
    if (position) {
        relevantRankings = rankings.filter(rank => 
            rank.position === position.toUpperCase()
        );
    }
    
    // Calculate average rank by team
    const teamRankings = {};
    relevantRankings.forEach(rank => {
        if (!teamRankings[rank.team]) {
            teamRankings[rank.team] = [];
        }
        teamRankings[rank.team].push(rank.consensus_rank);
    });
    
    // Calculate average rank for each team
    Object.keys(teamRankings).forEach(team => {
        const avgRank = teamRankings[team].reduce((sum, rank) => sum + rank, 0) / teamRankings[team].length;
        teamRankings[team] = avgRank;
    });
    
    // Sort teams by average rank (lower is better)
    const sortedTeams = Object.entries(teamRankings)
        .sort(([,a], [,b]) => a - b);
    
    // Determine SOS tiers
    const totalTeams = sortedTeams.length;
    const topTier = Math.ceil(totalTeams * 0.33);
    const bottomTier = Math.ceil(totalTeams * 0.33);
    
    analysis.team_analysis = {
        toughest_opponents: sortedTeams.slice(0, topTier).map(([team, rank]) => ({
            team,
            avg_rank: Math.round(rank * 100) / 100,
            difficulty: 'Hard'
        })),
        easiest_opponents: sortedTeams.slice(-bottomTier).reverse().map(([team, rank]) => ({
            team,
            avg_rank: Math.round(rank * 100) / 100,
            difficulty: 'Easy'
        })),
        middle_opponents: sortedTeams.slice(topTier, -bottomTier).map(([team, rank]) => ({
            team,
            avg_rank: Math.round(rank * 100) / 100,
            difficulty: 'Medium'
        }))
    };
    
    // Generate recommendations
    if (team) {
        const teamRank = teamRankings[team.toUpperCase()];
        if (teamRank) {
            if (teamRank <= sortedTeams[topTier][1]) {
                analysis.recommendations.push(`${team} has a tough schedule - consider trading for easier matchups`);
            } else if (teamRank >= sortedTeams[sortedTeams.length - bottomTier - 1][1]) {
                analysis.recommendations.push(`${team} has an easy schedule - good for playoff push`);
            } else {
                analysis.recommendations.push(`${team} has a balanced schedule - focus on player performance`);
            }
        }
    }
    
    analysis.recommendations.push('Monitor schedule changes and weather conditions');
    analysis.recommendations.push('Consider strength of schedule when making trades');
    analysis.recommendations.push('Half-PPR scoring makes matchups less critical than in standard leagues');
    
    return analysis;
}

module.exports = {
    getSchedule,
    getStrengthOfSchedule,
    getByeWeeks,
    getPlayoffSchedule
};
