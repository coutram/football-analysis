import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Target, TrendingUp, AlertTriangle, Users, Trophy } from 'lucide-react';

const Draft = () => {
  const [draftData, setDraftData] = useState({
    recommendations: null,
    adpData: null,
    strategy: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState('All');
  const [selectedRound, setSelectedRound] = useState('All');

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5501';

  const positions = ['All', 'QB', 'RB', 'WR', 'TE'];
  const rounds = ['All', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

  useEffect(() => {
    fetchDraftData();
  }, [selectedPosition, selectedRound]);

  const fetchDraftData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch draft recommendations
      const recParams = new URLSearchParams();
      if (selectedPosition !== 'All') recParams.append('position', selectedPosition);
      if (selectedRound !== 'All') recParams.append('round', selectedRound);

      const recommendationsResponse = await fetch(
        `${API_BASE_URL}/api/draft/recommendations?${recParams.toString()}`
      );
      const recommendationsData = await recommendationsResponse.json();

      // Fetch ADP data
      const adpParams = new URLSearchParams();
      if (selectedPosition !== 'All') adpParams.append('position', selectedPosition);

      const adpResponse = await fetch(
        `${API_BASE_URL}/api/draft/adp?${adpParams.toString()}`
      );
      const adpData = await adpResponse.json();

      // Fetch draft strategy
      const strategyParams = new URLSearchParams();
      if (selectedPosition !== 'All') strategyParams.append('position', selectedPosition);
      if (selectedRound !== 'All') strategyParams.append('round', selectedRound);

      const strategyResponse = await fetch(
        `${API_BASE_URL}/api/draft/strategy?${strategyParams.toString()}`
      );
      const strategyData = await strategyResponse.json();

      setDraftData({
        recommendations: recommendationsData.success ? recommendationsData.recommendations : null,
        adpData: adpData.success ? adpData.data : null,
        strategy: strategyData.success ? strategyData.strategy : null
      });

    } catch (err) {
      console.error('Error fetching draft data:', err);
      setError('Failed to load draft data. Please try again.');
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
          <p className="mt-4 text-gray-600">Loading draft analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Draft Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDraftData}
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Draft Analysis & Strategy</h1>
          <p className="text-gray-600">
            Expert insights for Half-PPR scoring leagues • Multi-source data analysis
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-gray-400" />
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
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-gray-400" />
              <select
                value={selectedRound}
                onChange={(e) => setSelectedRound(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {rounds.map(round => (
                  <option key={round} value={round}>
                    {round === 'All' ? 'All Rounds' : `Round ${round}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Strategy Overview */}
        {draftData.strategy && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Draft Strategy</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-medium text-gray-800 mb-2">Position Focus</h3>
                <p className="text-gray-600">{draftData.strategy.position_focus}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-medium text-gray-800 mb-2">Round Strategy</h3>
                <p className="text-gray-600">{draftData.strategy.round_strategy}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-medium text-gray-800 mb-2">Risk Assessment</h3>
                <p className="text-gray-600">{draftData.strategy.risk_assessment}</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-medium text-gray-800 mb-2">Scoring Format</h3>
                <p className="text-gray-600">Half-PPR (0.5 per reception)</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Value Picks Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Value Picks Analysis</h2>
            {draftData.strategy?.value_picks && draftData.strategy.value_picks.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={draftData.strategy.value_picks}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="player_name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value_difference" fill="#10B981" name="Value Difference" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-8">No value picks data available</div>
            )}
          </div>

          {/* Position Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Position Distribution</h2>
            {draftData.recommendations?.recommendations ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.entries(
                      draftData.recommendations.recommendations.reduce((acc, rec) => {
                        acc[rec.position] = (acc[rec.position] || 0) + 1;
                        return acc;
                      }, {})
                    ).map(([pos, count]) => ({ name: pos, value: count }))}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(
                      draftData.recommendations.recommendations.reduce((acc, rec) => {
                        acc[rec.position] = (acc[rec.position] || 0) + 1;
                        return acc;
                      }, {})
                    ).map((entry, index) => (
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

        {/* Top Recommendations */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Draft Recommendations</h2>
          {draftData.recommendations?.recommendations ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {draftData.recommendations.recommendations.slice(0, 9).map((rec, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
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
                  <p className="text-sm text-gray-600 mb-2">{rec.position} - {rec.team}</p>
                  <p className="text-sm text-gray-500 mb-2">
                    Rank: {rec.consensus_rank} | ADP: {rec.adp || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-700">{rec.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No draft recommendations available</div>
          )}
        </div>

        {/* ADP vs Rankings Analysis */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">ADP vs Rankings Analysis</h2>
          {draftData.adpData && draftData.adpData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={draftData.adpData.slice(0, 20)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="player_name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="adp" fill="#3B82F6" name="ADP" />
                <Bar dataKey="consensus_rank" fill="#10B981" name="Consensus Rank" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-gray-500 py-8">No ADP comparison data available</div>
          )}
        </div>

        {/* Strategy Tips */}
        {draftData.strategy?.general_advice && (
          <div className="bg-green-50 rounded-lg p-6 mt-8">
            <h2 className="text-xl font-semibold text-green-900 mb-4">Strategy Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draftData.strategy.general_advice.map((tip, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <TrendingUp className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <p className="text-green-800">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sleepers and Reaches */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Sleepers */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Sleepers</h2>
            {draftData.strategy?.sleepers && draftData.strategy.sleepers.length > 0 ? (
              <div className="space-y-3">
                {draftData.strategy.sleepers.map((sleeper, index) => (
                  <div key={index} className="border border-green-200 rounded-lg p-3 bg-green-50">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{sleeper.player_name}</h3>
                      <span className="text-green-600 text-sm font-medium">High Upside</span>
                    </div>
                    <p className="text-sm text-gray-600">{sleeper.position} - {sleeper.team}</p>
                    <p className="text-sm text-gray-500">
                      Rank: {sleeper.consensus_rank} | ADP: {sleeper.adp || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-700 mt-2">{sleeper.reason}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">No sleeper data available</div>
            )}
          </div>

          {/* Reaches */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Potential Reaches</h2>
            {draftData.strategy?.reaches && draftData.strategy.reaches.length > 0 ? (
              <div className="space-y-3">
                {draftData.strategy.reaches.map((reach, index) => (
                  <div key={index} className="border border-red-200 rounded-lg p-3 bg-red-50">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{reach.player_name}</h3>
                      <span className="text-red-600 text-sm font-medium">Overvalued</span>
                    </div>
                    <p className="text-sm text-gray-600">{reach.position} - {reach.team}</p>
                    <p className="text-sm text-gray-500">
                      Rank: {reach.consensus_rank} | ADP: {reach.adp || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-700 mt-2">{reach.reason}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">No reach data available</div>
            )}
          </div>
        </div>

        {/* Data Source Info */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-3">Draft Analysis Sources</h2>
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
            Half-PPR scoring optimized • Consensus rankings • Value analysis
          </p>
        </div>
      </div>
    </div>
  );
};

export default Draft;
