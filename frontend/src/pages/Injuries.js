import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, User, Activity } from 'lucide-react';

const Injuries = () => {
  const [injuries, setInjuries] = useState([]);
  const [filteredInjuries, setFilteredInjuries] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedPosition, setSelectedPosition] = useState('ALL');

  const statuses = ['ALL', 'Out', 'Questionable', 'Probable', 'Doubtful'];
  const positions = ['ALL', 'QB', 'RB', 'WR', 'TE', 'K', 'DEF'];

  useEffect(() => {
    // Mock data - would be replaced with actual API calls
    const mockInjuries = [
      {
        id: 1,
        player_name: 'Saquon Barkley',
        position: 'RB',
        team: 'NYG',
        injury: 'Ankle',
        status: 'Questionable',
        expected_return: 'Week 3',
        impact: 'High',
        last_updated: '2024-09-15'
      },
      {
        id: 2,
        player_name: 'Cooper Kupp',
        position: 'WR',
        team: 'LAR',
        injury: 'Hamstring',
        status: 'Out',
        expected_return: 'Week 4',
        impact: 'High',
        last_updated: '2024-09-14'
      },
      {
        id: 3,
        player_name: 'Mark Andrews',
        position: 'TE',
        team: 'BAL',
        injury: 'Knee',
        status: 'Probable',
        expected_return: 'Week 2',
        impact: 'Medium',
        last_updated: '2024-09-15'
      }
    ];
    
    setInjuries(mockInjuries);
    setFilteredInjuries(mockInjuries);
  }, []);

  useEffect(() => {
    let filtered = injuries;

    if (selectedStatus !== 'ALL') {
      filtered = filtered.filter(injury => injury.status === selectedStatus);
    }

    if (selectedPosition !== 'ALL') {
      filtered = filtered.filter(injury => injury.position === selectedPosition);
    }

    setFilteredInjuries(filtered);
  }, [injuries, selectedStatus, selectedPosition]);

  const getStatusColor = (status) => {
    const colors = {
      'Out': 'bg-red-100 text-red-800',
      'Questionable': 'bg-yellow-100 text-yellow-800',
      'Probable': 'bg-green-100 text-green-800',
      'Doubtful': 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getImpactColor = (impact) => {
    const colors = {
      'High': 'bg-red-100 text-red-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Low': 'bg-green-100 text-green-800'
    };
    return colors[impact] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Injury Updates</h1>
        <p className="text-gray-600">Monitor player injury status and impact</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-shrink-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status === 'ALL' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-shrink-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {positions.map(position => (
                <option key={position} value={position}>
                  {position === 'ALL' ? 'All Positions' : position}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Injuries Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Player
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Team
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Injury
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expected Return
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Impact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInjuries.map((injury) => (
                <tr key={injury.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary-600" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{injury.player_name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {injury.position}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{injury.team}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{injury.injury}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(injury.status)}`}>
                      {injury.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-900">{injury.expected_return}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getImpactColor(injury.impact)}`}>
                      {injury.impact} Impact
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{injury.last_updated}</td>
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
            Showing <span className="font-semibold">{filteredInjuries.length}</span> injuries
            {selectedStatus !== 'ALL' && ` with status: ${selectedStatus}`}
            {selectedPosition !== 'ALL' && ` for position: ${selectedPosition}`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Injuries;
