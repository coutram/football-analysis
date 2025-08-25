import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, Trophy, AlertTriangle } from 'lucide-react';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    playerStats: null,
    topPlayers: null,
    recentInjuries: null,
    draftInsights: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5501';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch player statistics summary
      const statsResponse = await fetch(`${API_BASE_URL}/api/players/stats/summary`);
      const statsData = await statsResponse.json();

      // Fetch top players by position
      const topPlayersResponse = await fetch(`${API_BASE_URL}/api/rankings/top?limit=5`);
      const topPlayersData = await topPlayersResponse.json();

      // Fetch recent injuries
      const injuriesResponse = await fetch(`${API_BASE_URL}/api/injuries?limit=5`);
      const injuriesData = await injuriesResponse.json();

      // Fetch draft insights
      const draftResponse = await fetch(`${API_BASE_URL}/api/draft/recommendations?limit=5`);
      const draftData = await draftResponse.json();

      setDashboardData({
        playerStats: statsData.success ? statsData.summary : null,
        topPlayers: topPlayersData.success ? topPlayersData.data : null,
        recentInjuries: injuriesData.success ? injuriesData.data : null,
        draftInsights: draftData.success ? draftData.recommendations : null
      });

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Fantasy Football Dashboard</h1>
          <p className="text-gray-600">Multi-source data analysis for Half-PPR scoring leagues</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Players</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.playerStats?.total_players || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Data Sources</p>
                <p className="text-2xl font-bold text-gray-900">4</p>
                <p className="text-xs text-gray-500">ESPN, Yahoo, Draft Sharks, ffanalytics</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Trophy className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Scoring Format</p>
                <p className="text-2xl font-bold text-gray-900">Half-PPR</p>
                <p className="text-xs text-gray-500">0.5 points per reception</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Injuries</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.recentInjuries?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Players Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Players by Position</h2>
            {dashboardData.playerStats?.positions ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={Object.entries(dashboardData.playerStats.positions).map(([pos, data]) => ({
                  position: pos,
                  count: data.count,
                  topPlayer: data.top_players?.[0]?.player_name || 'N/A'
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="position" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#3B82F6" name="Player Count" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-8">No player data available</div>
            )}
          </div>

          {/* Position Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Position Distribution</h2>
            {dashboardData.playerStats?.positions ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.entries(dashboardData.playerStats.positions).map(([pos, data]) => ({
                      name: pos,
                      value: data.count
                    }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(dashboardData.playerStats.positions).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-8">No position data available</div>
            )}
          </div>
        </div>

        {/* Top Players Table */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Top 5 Players</h2>
          {dashboardData.topPlayers ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Player</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Rank</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dashboardData.topPlayers.map((player, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {player.consensus_rank || index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {player.player_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {player.position}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {player.team}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {player.avg_rank ? player.avg_rank.toFixed(1) : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No top players data available</div>
          )}
        </div>

        {/* Recent Injuries */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Injuries</h2>
          {dashboardData.recentInjuries && dashboardData.recentInjuries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardData.recentInjuries.map((injury, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{injury.player_name}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      injury.injury === 'Out' ? 'bg-red-100 text-red-800' :
                      injury.injury === 'Questionable' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {injury.injury}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{injury.position} - {injury.team}</p>
                  <p className="text-sm text-gray-500">{injury.status}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No recent injuries to report</div>
          )}
        </div>

        {/* Draft Insights */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Draft Insights</h2>
          {dashboardData.draftInsights && dashboardData.draftInsights.recommendations ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardData.draftInsights.recommendations.slice(0, 6).map((rec, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{rec.player_name}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      rec.value_rating === 'Undervalued' ? 'bg-green-100 text-green-800' :
                      rec.value_rating === 'Overvalued' ? 'bg-red-100 text-red-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {rec.value_rating}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{rec.position} - {rec.team}</p>
                  <p className="text-sm text-gray-500 mt-2">{rec.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No draft insights available</div>
          )}
        </div>

        {/* Data Source Info */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Data Sources</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-blue-600 font-semibold">ESPN</div>
              <div className="text-sm text-blue-500">Player Rankings</div>
            </div>
            <div className="text-center">
              <div className="text-blue-600 font-semibold">Yahoo</div>
              <div className="text-sm text-blue-500">ADP Data</div>
            </div>
            <div className="text-center">
              <div className="text-blue-600 font-semibold">Draft Sharks</div>
              <div className="text-sm text-blue-500">Half-PPR ADP</div>
            </div>
            <div className="text-center">
              <div className="text-blue-600 font-semibold">ffanalytics</div>
              <div className="text-sm text-blue-500">Projections</div>
            </div>
          </div>
          <p className="text-sm text-blue-600 mt-4 text-center">
            Data updated every hour • Half-PPR scoring optimized
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
