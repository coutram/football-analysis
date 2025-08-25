const mongoose = require('mongoose');

// Player Schema for MongoDB
const playerSchema = new mongoose.Schema({
  // Basic Information
  player_name: {
    type: String,
    required: true,
    index: true
  },
  position: {
    type: String,
    required: true,
    enum: ['QB', 'RB', 'WR', 'TE'],
    index: true
  },
  team: {
    type: String,
    required: true,
    index: true
  },
  jersey_number: String,
  experience: Number,
  age: Number,
  
  // Rankings from Multiple Sources
  rankings: {
    espn: {
      rank: Number,
      points: Number,
      last_updated: Date
    },
    yahoo: {
      rank: Number,
      points: Number,
      last_updated: Date
    },
    draft_sharks: {
      rank: Number,
      adp: Number,
      last_updated: Date
    },
    ffanalytics: {
      rank: Number,
      points: Number,
      last_updated: Date
    }
  },
  
  // Consensus Rankings
  consensus_rank: {
    type: Number,
    index: true
  },
  avg_rank: {
    type: Number,
    index: true
  },
  rank_standard_deviation: Number,
  
  // ADP Data
  adp: {
    overall: Number,
    position: Number,
    round: Number,
    pick: Number,
    format: {
      type: String,
      enum: ['Half-PPR', 'Standard', 'PPR'],
      default: 'Half-PPR'
    }
  },
  
  // Value Analysis
  value_rating: {
    type: String,
    enum: ['Undervalued', 'Fair Value', 'Overvalued'],
    index: true
  },
  value_difference: Number, // Difference between rank and ADP
  
  // Projections
  projections: {
    passing_yards: Number,
    passing_td: Number,
    passing_int: Number,
    rushing_yards: Number,
    rushing_td: Number,
    receptions: Number,
    receiving_yards: Number,
    receiving_td: Number,
    fumbles_lost: Number,
    fantasy_points: Number
  },
  
  // Injury Status
  injury_status: {
    status: {
      type: String,
      enum: ['Healthy', 'Questionable', 'Doubtful', 'Out', 'IR'],
      default: 'Healthy'
    },
    description: String,
    expected_return: Date,
    last_updated: Date
  },
  
  // Bye Week
  bye_week: Number,
  
  // Strength of Schedule
  strength_of_schedule: {
    overall: String, // 'Easy', 'Medium', 'Hard'
    position_specific: String,
    rank: Number
  },
  
  // Draft Recommendations
  draft_recommendations: {
    round: Number,
    reason: String,
    risk_level: {
      type: String,
      enum: ['Low', 'Medium', 'High']
    },
    upside: {
      type: String,
      enum: ['Low', 'Medium', 'High']
    }
  },
  
  // Metadata
  data_sources: [{
    type: String,
    enum: ['ESPN', 'Yahoo', 'Draft Sharks', 'ffanalytics']
  }],
  scoring_format: {
    type: String,
    default: 'Half-PPR'
  },
  last_updated: {
    type: Date,
    default: Date.now,
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
playerSchema.index({ player_name: 1, position: 1, team: 1 });
playerSchema.index({ consensus_rank: 1, position: 1 });
playerSchema.index({ avg_rank: 1, position: 1 });
playerSchema.index({ adp: 1, position: 1 });
playerSchema.index({ value_rating: 1, position: 1 });
playerSchema.index({ 'injury_status.status': 1 });
playerSchema.index({ 'data_sources': 1 });

// Virtual for full name
playerSchema.virtual('full_name').get(function() {
  return this.player_name;
});

// Method to calculate consensus rank
playerSchema.methods.calculateConsensusRank = function() {
  const ranks = [];
  if (this.rankings.espn.rank) ranks.push(this.rankings.espn.rank);
  if (this.rankings.yahoo.rank) ranks.push(this.rankings.yahoo.rank);
  if (this.rankings.draft_sharks.rank) ranks.push(this.rankings.draft_sharks.rank);
  if (this.rankings.ffanalytics.rank) ranks.push(this.rankings.ffanalytics.rank);
  
  if (ranks.length === 0) return null;
  
  this.avg_rank = ranks.reduce((sum, rank) => sum + rank, 0) / ranks.length;
  this.rank_standard_deviation = Math.sqrt(
    ranks.reduce((sum, rank) => sum + Math.pow(rank - this.avg_rank, 2), 0) / ranks.length
  );
  
  // Sort by average rank and assign consensus rank
  return this.avg_rank;
};

// Method to calculate value rating
playerSchema.methods.calculateValueRating = function() {
  if (!this.avg_rank || !this.adp.overall) return 'Fair Value';
  
  const difference = this.adp.overall - this.avg_rank;
  this.value_difference = difference;
  
  if (difference > 2) return 'Undervalued';
  if (difference < -2) return 'Overvalued';
  return 'Fair Value';
};

// Static method to get players by position with ranking
playerSchema.statics.getPlayersByPosition = function(position, limit = 100) {
  return this.find({ position })
    .sort({ consensus_rank: 1 })
    .limit(limit)
    .select('-__v');
};

// Static method to get top players
playerSchema.statics.getTopPlayers = function(position = null, limit = 50) {
  const query = position ? { position } : {};
  return this.find(query)
    .sort({ consensus_rank: 1 })
    .limit(limit)
    .select('-__v');
};

// Static method to get value picks
playerSchema.statics.getValuePicks = function(position = null, limit = 20) {
  const query = { value_rating: 'Undervalued' };
  if (position) query.position = position;
  
  return this.find(query)
    .sort({ value_difference: -1 })
    .limit(limit)
    .select('-__v');
};

// Static method to get injured players
playerSchema.statics.getInjuredPlayers = function() {
  return this.find({
    'injury_status.status': { $in: ['Questionable', 'Doubtful', 'Out', 'IR'] }
  })
    .sort({ consensus_rank: 1 })
    .select('-__v');
};

// Pre-save middleware to update calculated fields
playerSchema.pre('save', function(next) {
  if (this.isModified('rankings')) {
    this.calculateConsensusRank();
  }
  
  if (this.isModified('avg_rank') || this.isModified('adp.overall')) {
    this.value_rating = this.calculateValueRating();
  }
  
  this.last_updated = new Date();
  next();
});

module.exports = mongoose.model('Player', playerSchema);
