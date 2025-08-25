import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, RefreshCw } from 'lucide-react';

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [filteredPlayers, setFilteredPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('consensus_rank');
  const [sortOrder, setSortOrder] = useState('asc');

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5501';

  const positions = ['All', 'QB', 'RB', 'WR', 'TE'];

  useEffect(() => {
    fetchPlayers();
  }, []);

  useEffect(() => {
    filterAndSortPlayers();
  }, [players, selectedPosition, searchTerm, sortBy, sortOrder]);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/players`);
      const data = await response.json();

      if (data.success) {
        // The backend returns a flat array of players, not nested by position
        const allPlayers = data.data || [];
        console.log('Fetched players:', allPlayers.length, allPlayers.slice(0, 3));
        setPlayers(allPlayers);
      } else {
        throw new Error(data.error || 'Failed to fetch players');
      }
    } catch (err) {
      console.error('Error fetching players:', err);
      setError('Failed to load players data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPlayers = () => {
    let filtered = [...players];

    // Filter by position
    if (selectedPosition !== 'All') {
      filtered = filtered.filter(player => player.position === selectedPosition);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(player =>
        player.player_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.team.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort players
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle numeric values
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }

      // Handle string values
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc' 
          ? aValue.localeCompare(bValue) 
          : bValue.localeCompare(aValue);
      }

      return 0;
    });

    setFilteredPlayers(filtered);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const exportToCSV = () => {
    const headers = ['Rank', 'Player', 'Position', 'Team', 'Avg Rank', 'ADP', 'NF Rank', 'Value Rating'];
    const csvData = filteredPlayers.map(player => [
      player.consensus_rank || 'N/A',
      player.player_name,
      player.position,
      player.team && player.team !== player.position ? player.team : 'N/A',
      player.avg_rank ? player.avg_rank.toFixed(1) : 'N/A',
      player.adp && player.adp.overall ? player.adp.overall.toFixed(1) : 'N/A',
      player.rankings && player.rankings.numberfire && player.rankings.numberfire.rank ? player.rankings.numberfire.rank : 'N/A',
      player.value_rating || 'N/A'
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fantasy-football-players-${selectedPosition.toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading players data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Players</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchPlayers}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Player Rankings</h1>
          <p className="text-gray-600">
            Consensus rankings from multiple sources • Half-PPR scoring optimized
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Position Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {positions.map(pos => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search players or teams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={fetchPlayers}
                className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
              <button
                onClick={exportToCSV}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <p className="text-blue-800 font-medium">
                Showing {filteredPlayers.length} players
                {selectedPosition !== 'All' && ` for ${selectedPosition}`}
                {searchTerm && ` matching "${searchTerm}"`}
              </p>
              <p className="text-blue-600 text-sm">
                Data from ESPN, Yahoo, Draft Sharks, ffanalytics, and NumberFire
              </p>
            </div>
            <div className="text-blue-600 text-sm">
              Last updated: {new Date().toLocaleString()}
            </div>
          </div>
        </div>

        {/* Players Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('consensus_rank')}
                  >
                    <div className="flex items-center gap-1">
                      Rank
                      {sortBy === 'consensus_rank' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('player_name')}
                  >
                    <div className="flex items-center gap-1">
                      Player
                      {sortBy === 'player_name' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('position')}
                  >
                    <div className="flex items-center gap-1">
                      Pos
                      {sortBy === 'position' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('team')}
                  >
                    <div className="flex items-center gap-1">
                      Team
                      {sortBy === 'team' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('avg_rank')}
                  >
                    <div className="flex items-center gap-1">
                      Avg Rank
                      {sortBy === 'avg_rank' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('adp')}
                  >
                    <div className="flex items-center gap-1">
                      ADP
                      {sortBy === 'adp' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('numberfire_rank')}
                  >
                    <div className="flex items-center gap-1">
                      NF Rank
                      {sortBy === 'numberfire_rank' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                  <th 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('value_rating')}
                  >
                    <div className="flex items-center gap-1">
                      Value
                      {sortBy === 'value_rating' && (
                        <span className="text-blue-600">
                          {sortOrder === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPlayers.map((player, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {player.consensus_rank || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {player.player_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        player.position === 'QB' ? 'bg-blue-100 text-blue-800' :
                        player.position === 'RB' ? 'bg-green-100 text-green-800' :
                        player.position === 'WR' ? 'bg-yellow-100 text-yellow-800' :
                        player.position === 'TE' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {player.position}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.team && player.team !== player.position ? player.team : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.avg_rank ? player.avg_rank.toFixed(1) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.adp && player.adp.overall ? player.adp.overall.toFixed(1) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.rankings && player.rankings.numberfire && player.rankings.numberfire.rank ? player.rankings.numberfire.rank : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {player.value_rating ? (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          player.value_rating === 'Undervalued' ? 'bg-green-100 text-green-800' :
                          player.value_rating === 'Overvalued' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {player.value_rating}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPlayers.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No players found matching your criteria</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or search terms</p>
            </div>
          )}
        </div>

        {/* Data Source Footer */}
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Data Sources & Methodology</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Sources</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>ESPN:</strong> Player rankings and projections</li>
                <li>• <strong>Yahoo:</strong> ADP data and market analysis</li>
                <li>• <strong>Draft Sharks:</strong> Half-PPR ADP optimization</li>
                <li>• <strong>ffanalytics:</strong> Statistical projections</li>
                <li>• <strong>NumberFire:</strong> Advanced analytics and projections</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">Scoring Format</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>Half-PPR:</strong> 0.5 points per reception</li>
                <li>• <strong>Consensus Rankings:</strong> Weighted average from all sources</li>
                <li>• <strong>Value Rating:</strong> Rankings vs ADP analysis</li>
                <li>• <strong>Updates:</strong> Data refreshed every hour</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Players;
