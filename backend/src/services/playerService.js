const Player = require('../models/Player');
const axios = require('axios');

class PlayerService {
  constructor() {
    this.dataApiUrl = process.env.DATA_API_URL || 'http://localhost:5002';
  }

  /**
   * Sync player data from Python data server to MongoDB
   */
  async syncPlayerData() {
    try {
      console.log('🔄 Syncing player data from Python data server...');
      
      // Fetch all players from Python data server
      const response = await axios.get(`${this.dataApiUrl}/api/players`);
      
      if (!response.data.success) {
        throw new Error('Failed to fetch data from Python server');
      }

      const playersData = response.data.data;
      let syncedCount = 0;
      let updatedCount = 0;
      let createdCount = 0;

      // Process each position
      for (const [position, players] of Object.entries(playersData)) {
        if (Array.isArray(players)) {
          for (const playerData of players) {
            try {
              // Transform data to match our schema
              const transformedPlayer = this.transformPlayerData(playerData, position);
              
              // Check if player exists
              const existingPlayer = await Player.findOne({
                player_name: transformedPlayer.player_name,
                position: transformedPlayer.position,
                team: transformedPlayer.team
              });

              if (existingPlayer) {
                // Update existing player
                await Player.findByIdAndUpdate(
                  existingPlayer._id,
                  transformedPlayer,
                  { new: true, runValidators: true }
                );
                updatedCount++;
              } else {
                // Create new player
                await Player.create(transformedPlayer);
                createdCount++;
              }
              
              syncedCount++;
            } catch (error) {
              console.error(`Error processing player ${playerData.player_name}:`, error.message);
            }
          }
        }
      }

      // Recalculate consensus rankings after sync
      await this.recalculateConsensusRankings();

      console.log(`✅ Player data sync completed:`);
      console.log(`   📊 Total processed: ${syncedCount}`);
      console.log(`   🔄 Updated: ${updatedCount}`);
      console.log(`   ➕ Created: ${createdCount}`);

      return { syncedCount, updatedCount, createdCount };
      
    } catch (error) {
      console.error('❌ Error syncing player data:', error.message);
      throw error;
    }
  }

  /**
   * Transform Python data server data to MongoDB schema
   */
  transformPlayerData(playerData, position) {
    return {
      player_name: playerData.player_name,
      position: position,
      team: playerData.team,
      
      // Rankings from multiple sources
      rankings: {
        espn: {
          rank: playerData.espn_rank || null,
          points: playerData.espn_points || null,
          last_updated: new Date()
        },
        yahoo: {
          rank: playerData.yahoo_rank || null,
          points: playerData.yahoo_points || null,
          last_updated: new Date()
        },
        draft_sharks: {
          rank: playerData.draft_sharks_rank || null,
          adp: playerData.adp || null,
          last_updated: new Date()
        },
        ffanalytics: {
          rank: playerData.ffanalytics_rank || null,
          points: playerData.ffanalytics_points || null,
          last_updated: new Date()
        },
        numberfire: {
          rank: playerData.numberfire_rank || null,
          points: playerData.numberfire_points || null,
          last_updated: new Date()
        }
      },

      // ADP data
      adp: {
        overall: playerData.adp || null,
        position: playerData.position_adp || null,
        round: playerData.adp ? Math.ceil(playerData.adp / 12) : null,
        pick: playerData.adp || null,
        format: 'Half-PPR'
      },

      // Projections
      projections: {
        passing_yards: playerData.passing_yards || 0,
        passing_td: playerData.passing_td || 0,
        passing_int: playerData.passing_int || 0,
        rushing_yards: playerData.rushing_yards || 0,
        rushing_td: playerData.rushing_td || 0,
        receptions: playerData.receptions || 0,
        receiving_yards: playerData.receiving_yards || 0,
        receiving_td: playerData.receiving_td || 0,
        fumbles_lost: playerData.fumbles_lost || 0,
        fantasy_points: playerData.fantasy_points || 0
      },

      // Injury status
      injury_status: {
        status: playerData.injury_status || 'Healthy',
        description: playerData.injury_description || '',
        last_updated: new Date()
      },

      // Data sources
      data_sources: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics', 'NumberFire'],
      scoring_format: 'Half-PPR'
    };
  }

  /**
   * Recalculate consensus rankings for all players
   */
  async recalculateConsensusRankings() {
    try {
      console.log('🔄 Recalculating consensus rankings...');
      
      const players = await Player.find({});
      let updatedCount = 0;

      for (const player of players) {
        // Calculate consensus rank
        const consensusRank = player.calculateConsensusRank();
        if (consensusRank !== null) {
          player.consensus_rank = consensusRank;
          
          // Calculate value rating
          player.value_rating = player.calculateValueRating();
          
          await player.save();
          updatedCount++;
        }
      }

      // Assign final consensus ranks based on sorted average ranks
      const sortedPlayers = await Player.find({})
        .sort({ avg_rank: 1 })
        .select('_id avg_rank');

      for (let i = 0; i < sortedPlayers.length; i++) {
        await Player.findByIdAndUpdate(
          sortedPlayers[i]._id,
          { consensus_rank: i + 1 }
        );
      }

      console.log(`✅ Consensus rankings updated for ${updatedCount} players`);
      
    } catch (error) {
      console.error('❌ Error recalculating consensus rankings:', error.message);
      throw error;
    }
  }

  /**
   * Get all players with MongoDB ranking
   */
  async getAllPlayers(position = null, limit = 100) {
    try {
      const query = position ? { position } : {};
      const players = await Player.find(query)
        .sort({ consensus_rank: 1 })
        .limit(limit)
        .select('-__v');

      return {
        success: true,
        data: players,
        count: players.length,
        position: position || 'All',
        scoring_format: 'Half-PPR',
        sources: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching players from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Get players by position with MongoDB ranking
   */
  async getPlayersByPosition(position, limit = 100) {
    try {
      const players = await Player.getPlayersByPosition(position, limit);
      
      return {
        success: true,
        data: players,
        count: players.length,
        position: position,
        scoring_format: 'Half-PPR',
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error fetching ${position} players from MongoDB:`, error.message);
      throw error;
    }
  }

  /**
   * Get top players with MongoDB ranking
   */
  async getTopPlayers(position = null, limit = 50) {
    try {
      const players = await Player.getTopPlayers(position, limit);
      
      return {
        success: true,
        data: players,
        count: players.length,
        position: position || 'All',
        limit: limit,
        scoring_format: 'Half-PPR',
        sources: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics'],
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching top players from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Get value picks (undervalued players)
   */
  async getValuePicks(position = null, limit = 20) {
    try {
      const players = await Player.getValuePicks(position, limit);
      
      return {
        success: true,
        data: players,
        count: players.length,
        position: position || 'All',
        limit: limit,
        scoring_format: 'Half-PPR',
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching value picks from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Get injured players
   */
  async getInjuredPlayers() {
    try {
      const players = await Player.getInjuredPlayers();
      
      return {
        success: true,
        data: players,
        count: players.length,
        note: 'Injury data from multiple sources',
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching injured players from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Get player statistics summary
   */
  async getPlayerStatsSummary() {
    try {
      const totalPlayers = await Player.countDocuments();
      const positions = await Player.aggregate([
        {
          $group: {
            _id: '$position',
            count: { $sum: 1 },
            top_players: {
              $push: {
                player_name: '$player_name',
                consensus_rank: '$consensus_rank',
                avg_rank: '$avg_rank'
              }
            }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      // Get top player for each position
      const positionStats = {};
      for (const pos of positions) {
        positionStats[pos._id] = {
          count: pos.count,
          top_players: pos.top_players
            .sort((a, b) => (a.consensus_rank || 999) - (b.consensus_rank || 999))
            .slice(0, 3)
        };
      }

      return {
        success: true,
        summary: {
          total_players: totalPlayers,
          positions: positionStats,
          last_updated: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Error fetching player stats summary from MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Search players by name or team
   */
  async searchPlayers(query, position = null, limit = 50) {
    try {
      const searchQuery = {
        $or: [
          { player_name: { $regex: query, $options: 'i' } },
          { team: { $regex: query, $options: 'i' } }
        ]
      };

      if (position) {
        searchQuery.position = position;
      }

      const players = await Player.find(searchQuery)
        .sort({ consensus_rank: 1 })
        .limit(limit)
        .select('-__v');

      return {
        success: true,
        data: players,
        count: players.length,
        query: query,
        position: position || 'All',
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error searching players in MongoDB:', error.message);
      throw error;
    }
  }
}

module.exports = new PlayerService();
