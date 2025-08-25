import React, { useState, useEffect } from 'react';
import { Building2, Plus, Trash2, Users, Trophy, Target } from 'lucide-react';

const TeamBuilder = () => {
  const [team, setTeam] = useState({
    QB: [],
    RB: [],
    WR: [],
    TE: [],
    K: [],
    DEF: []
  });
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('ALL');

  const positions = ['ALL', 'QB', 'RB', 'WR', 'TE', 'K', 'DEF'];
  const maxPlayers = {
    QB: 2,
    RB: 4,
    WR: 4,
    TE: 2,
    K: 1,
    DEF: 1
  };

  useEffect(() => {
    // Mock available players - would be replaced with actual API calls
    const mockPlayers = [
      { id: 1, name: 'Christian McCaffrey', position: 'RB', team: 'SF', fantasy_points: 285.6, rank: 1 },
      { id: 2, name: 'Tyreek Hill', position: 'WR', team: 'MIA', fantasy_points: 275.3, rank: 2 },
      { id: 3, name: 'Austin Ekeler', position: 'RB', team: 'LAC', fantasy_points: 268.9, rank: 3 },
      { id: 4, name: 'Patrick Mahomes', position: 'QB', team: 'KC', fantasy_points: 320.8, rank: 6 },
      { id: 5, name: 'Travis Kelce', position: 'TE', team: 'KC', fantasy_points: 245.2, rank: 7 },
      { id: 6, name: 'Justin Tucker', position: 'K', team: 'BAL', fantasy_points: 165.4, rank: 8 }
    ];
    
    setAvailablePlayers(mockPlayers);
  }, []);

  const addPlayer = (player) => {
    const position = player.position;
    if (team[position].length < maxPlayers[position]) {
      setTeam(prev => ({
        ...prev,
        [position]: [...prev[position], player]
      }));
      setAvailablePlayers(prev => prev.filter(p => p.id !== player.id));
    }
  };

  const removePlayer = (player, position) => {
    setTeam(prev => ({
      ...prev,
      [position]: prev[position].filter(p => p.id !== player.id)
    }));
    setAvailablePlayers(prev => [...prev, player]);
  };

  const filteredPlayers = availablePlayers.filter(player => {
    if (searchTerm && !player.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (selectedPosition !== 'ALL' && player.position !== selectedPosition) return false;
    return true;
  });

  const getTeamStrength = () => {
    let totalPoints = 0;
    let totalRank = 0;
    let playerCount = 0;

    Object.values(team).flat().forEach(player => {
      totalPoints += player.fantasy_points;
      totalRank += player.rank;
      playerCount++;
    });

    if (playerCount === 0) return { strength: 'Empty', color: 'text-gray-500' };

    const avgRank = totalRank / playerCount;
    if (avgRank <= 10) return { strength: 'Elite', color: 'text-green-600' };
    if (avgRank <= 25) return { strength: 'Strong', color: 'text-blue-600' };
    if (avgRank <= 50) return { strength: 'Average', color: 'text-yellow-600' };
    return { strength: 'Weak', color: 'text-red-600' };
  };

  const getPositionColor = (position) => {
    const colors = {
      'QB': 'bg-blue-100 text-blue-800',
      'RB': 'bg-green-100 text-green-800',
      'WR': 'bg-purple-100 text-purple-800',
      'TE': 'bg-orange-100 text-orange-800',
      'K': 'bg-gray-100 text-gray-800',
      'DEF': 'bg-red-100 text-red-800'
    };
    return colors[position] || 'bg-gray-100 text-gray-800';
  };

  const teamStrength = getTeamStrength();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Team Builder</h1>
        <p className="text-gray-600">Build and manage your fantasy football team</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Overview */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Trophy className="h-5 w-5 mr-2 text-yellow-500" />
              Your Team
            </h2>
            
            {/* Team Strength */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Team Strength:</span>
                <span className={`text-lg font-bold ${teamStrength.color}`}>
                  {teamStrength.strength}
                </span>
              </div>
            </div>

            {/* Team by Position */}
            {Object.entries(team).map(([position, players]) => (
              <div key={position} className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-medium text-gray-900">
                    {position} ({players.length}/{maxPlayers[position]})
                  </h3>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPositionColor(position)}`}>
                    {position}
                  </span>
                </div>
                <div className="space-y-2">
                  {players.map((player) => (
                    <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-primary-600">
                            {player.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{player.name}</div>
                          <div className="text-sm text-gray-600">{player.team} • #{player.rank}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => removePlayer(player, position)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {players.length === 0 && (
                    <div className="p-3 bg-gray-50 rounded-lg text-center text-gray-500">
                      No {position} players
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Available Players */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-500" />
              Available Players
            </h2>

            {/* Search and Filters */}
            <div className="mb-4 space-y-3">
              <input
                type="text"
                placeholder="Search players..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {positions.map(position => (
                  <option key={position} value={position}>
                    {position === 'ALL' ? 'All Positions' : position}
                  </option>
                ))}
              </select>
            </div>

            {/* Players List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredPlayers.map((player) => {
                const canAdd = team[player.position].length < maxPlayers[player.position];
                return (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-primary-600">
                          {player.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{player.name}</div>
                        <div className="text-sm text-gray-600">
                          {player.team} • #{player.rank} • {player.fantasy_points.toFixed(1)} pts
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => addPlayer(player)}
                      disabled={!canAdd}
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${
                        canAdd
                          ? 'bg-primary-600 text-white hover:bg-primary-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {canAdd ? (
                        <Plus className="h-4 w-4" />
                      ) : (
                        'Full'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamBuilder;
