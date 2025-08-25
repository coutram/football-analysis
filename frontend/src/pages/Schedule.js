import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, TrendingUp, TrendingDown } from 'lucide-react';

const Schedule = () => {
  const [schedule, setSchedule] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState('ALL');
  const [selectedTeam, setSelectedTeam] = useState('ALL');
  const [strengthOfSchedule, setStrengthOfSchedule] = useState([]);

  const weeks = ['ALL', ...Array.from({length: 18}, (_, i) => i + 1)];
  const teams = ['ALL', 'KC', 'BUF', 'SF', 'MIA', 'LAR', 'BAL', 'GB', 'CHI', 'NYJ', 'DET', 'LV', 'LAC', 'NE', 'ARI', 'SEA'];

  useEffect(() => {
    // Mock data - would be replaced with actual API calls
    const mockSchedule = [
      {
        week: 1,
        home_team: 'KC',
        away_team: 'DET',
        date: '2024-09-05',
        time: '8:20 PM',
        network: 'NBC',
        home_team_record: '0-0',
        away_team_record: '0-0'
      },
      {
        week: 1,
        home_team: 'GB',
        away_team: 'CHI',
        date: '2024-09-08',
        time: '1:00 PM',
        network: 'FOX',
        home_team_record: '0-0',
        away_team_record: '0-0'
      },
      {
        week: 1,
        home_team: 'BUF',
        away_team: 'NYJ',
        date: '2024-09-08',
        time: '1:00 PM',
        network: 'CBS',
        home_team_record: '0-0',
        away_team_record: '0-0'
      }
    ];
    
    setSchedule(mockSchedule);

    const mockStrengthOfSchedule = [
      {
        team: 'KC',
        position: 'QB',
        difficulty: 'Easy',
        rank: 1,
        opponents: ['DET', 'CHI', 'BUF'],
        average_defense_rank: 25.3
      },
      {
        team: 'BUF',
        position: 'RB',
        difficulty: 'Hard',
        rank: 32,
        opponents: ['NYJ', 'MIA', 'NE'],
        average_defense_rank: 8.7
      },
      {
        team: 'SF',
        position: 'WR',
        difficulty: 'Medium',
        rank: 16,
        opponents: ['LAR', 'SEA', 'ARI'],
        average_defense_rank: 15.2
      }
    ];
    
    setStrengthOfSchedule(mockStrengthOfSchedule);
  }, []);

  const filteredSchedule = schedule.filter(game => {
    if (selectedWeek !== 'ALL' && game.week !== parseInt(selectedWeek)) return false;
    if (selectedTeam !== 'ALL' && game.home_team !== selectedTeam && game.away_team !== selectedTeam) return false;
    return true;
  });

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Easy': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Hard': 'bg-red-100 text-red-800'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">NFL Schedule</h1>
        <p className="text-gray-600">View schedule and strength of schedule analysis</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-shrink-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">Week</label>
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {weeks.map(week => (
                <option key={week} value={week}>
                  {week === 'ALL' ? 'All Weeks' : `Week ${week}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-shrink-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">Team</label>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {teams.map(team => (
                <option key={team} value={team}>
                  {team === 'ALL' ? 'All Teams' : team}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Schedule Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Week</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matchup</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Network</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Records</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSchedule.map((game, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Week {game.week}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900">{game.away_team}</span>
                      <span className="mx-2 text-gray-400">@</span>
                      <span className="text-sm font-medium text-gray-900">{game.home_team}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{game.date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-900">{game.time}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{game.network}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {game.away_team} {game.away_team_record} | {game.home_team} {game.home_team_record}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strength of Schedule */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-blue-500" />
          Strength of Schedule Analysis
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difficulty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opponents</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Defense Rank</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {strengthOfSchedule.map((sos, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sos.team}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {sos.position}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(sos.difficulty)}`}>
                      {sos.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#{sos.rank}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sos.opponents.join(', ')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{sos.average_defense_rank}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{filteredSchedule.length}</span> games
            {selectedWeek !== 'ALL' && ` for Week ${selectedWeek}`}
            {selectedTeam !== 'ALL' && ` involving ${selectedTeam}`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Schedule;
