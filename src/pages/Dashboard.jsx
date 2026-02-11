import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, Clock, Users, BookOpen,
  Target, Award, BarChart,
  Plus, Search, Filter, MoreVertical
} from 'lucide-react';

const Dashboard = () => {
  const [activeRooms, setActiveRooms] = useState([]);
  const [stats] = useState({
    totalSessions: 24,
    totalHours: 48,
    completedGoals: 12,
    streak: 7
  });

  useEffect(() => {
    // Load rooms from localStorage
    const rooms = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('room_')) {
        const room = JSON.parse(localStorage.getItem(key));
        rooms.push(room);
      }
    }
    setActiveRooms(rooms);
  }, []);

  const recentSessions = [
    { id: 1, name: 'CS101 Algorithms', date: '2024-03-15', duration: '2h', participants: 4 },
    { id: 2, name: 'Math Study Group', date: '2024-03-14', duration: '1.5h', participants: 3 },
    { id: 3, name: 'Physics Lab Prep', date: '2024-03-13', duration: '3h', participants: 5 },
  ];

  const studyGoals = [
    { id: 1, title: 'Complete Calculus Chapter 5', progress: 75, due: 'Mar 20' },
    { id: 2, title: 'Finish Programming Assignment', progress: 30, due: 'Mar 18' },
    { id: 3, title: 'Prepare for Physics Midterm', progress: 50, due: 'Mar 22' },
  ];

  const upcomingSessions = [
    { id: 1, title: 'Group Project Meeting', time: 'Today, 3:00 PM', room: 'PROJECT-123' },
    { id: 2, title: 'Math Study Session', time: 'Tomorrow, 10:00 AM', room: 'MATH-456' },
    { id: 3, title: 'Programming Help', time: 'Mar 17, 2:00 PM', room: 'CODE-789' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Dashboard</h1>
          <p className="text-gray-600">Track your progress and manage study sessions</p>
        </div>
        <div className="mt-4 lg:mt-0">
          <Link
            to="/create"
            className="btn-primary inline-flex items-center"
          >
            <Plus size={18} className="mr-2" />
            New Session
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.totalSessions}</div>
              <div className="text-sm text-gray-600">Total Sessions</div>
            </div>
            <Calendar className="text-blue-500" size={24} />
          </div>
          <div className="mt-2 text-xs text-blue-600">
            +3 this week
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.totalHours}h</div>
              <div className="text-sm text-gray-600">Study Hours</div>
            </div>
            <Clock className="text-green-500" size={24} />
          </div>
          <div className="mt-2 text-xs text-green-600">
            +5h this week
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.completedGoals}</div>
              <div className="text-sm text-gray-600">Goals Completed</div>
            </div>
            <Target className="text-purple-500" size={24} />
          </div>
          <div className="mt-2 text-xs text-purple-600">
            2 remaining
          </div>
        </div>

        <div className="card bg-gradient-to-br from-orange-50 to-orange-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.streak} days</div>
              <div className="text-sm text-gray-600">Study Streak</div>
            </div>
            <Award className="text-orange-500" size={24} />
          </div>
          <div className="mt-2 text-xs text-orange-600">
            Keep it up!
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Active Rooms */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Active Study Rooms</h2>
              <div className="flex items-center space-x-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Search size={18} />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Filter size={18} />
                </button>
              </div>
            </div>

            {activeRooms.length > 0 ? (
              <div className="space-y-4">
                {activeRooms.map((room) => (
                  <div
                    key={room.roomId}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <BookOpen size={16} className="text-gray-400 mr-2" />
                          <h3 className="font-medium text-gray-800">{room.roomName}</h3>
                          <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                            room.roomType === 'public' 
                              ? 'bg-green-100 text-green-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {room.roomType}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                          <div className="flex items-center">
                            <Users size={14} className="mr-1" />
                            <span>{room.subject || 'General'}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock size={14} className="mr-1" />
                            <span>{room.duration} min</span>
                          </div>
                          <div>
                            Created: {new Date(room.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/room/${room.roomId}`}
                          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm"
                        >
                          Join
                        </Link>
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Users className="text-gray-400" size={24} />
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">No active rooms</h3>
                <p className="text-gray-500 mb-4">Create your first study room to get started</p>
                <Link
                  to="/create"
                  className="inline-flex items-center px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                >
                  <Plus size={16} className="mr-2" />
                  Create Room
                </Link>
              </div>
            )}
          </div>

          {/* Study Goals */}
          <div className="card mt-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Study Goals</h2>
            <div className="space-y-4">
              {studyGoals.map((goal) => (
                <div key={goal.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-800">{goal.title}</h3>
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      Due {goal.due}
                    </span>
                  </div>
                  <div className="mb-2">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{goal.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      Update Progress
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Upcoming Sessions */}
          <div className="card mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Upcoming Sessions</h2>
            <div className="space-y-4">
              {upcomingSessions.map((session) => (
                <div key={session.id} className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-2">{session.title}</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex items-center">
                      <Clock size={14} className="mr-2" />
                      <span>{session.time}</span>
                    </div>
                    <div className="flex items-center">
                      <BookOpen size={14} className="mr-2" />
                      <span>Room: {session.room}</span>
                    </div>
                  </div>
                  <button className="mt-3 w-full py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                    Set Reminder
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Sessions */}
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Sessions</h2>
            <div className="space-y-4">
              {recentSessions.map((session) => (
                <div key={session.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center mr-3">
                    <BookOpen size={18} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{session.name}</h3>
                    <div className="text-sm text-gray-600">
                      {session.date} • {session.duration} • {session.participants} people
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Study Analytics */}
          <div className="card mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Weekly Analytics</h2>
              <BarChart className="text-primary-600" size={20} />
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Study Hours</span>
                  <span className="font-medium">12.5h</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full w-3/4"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Sessions</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-2/3"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Productivity</span>
                  <span className="font-medium">85%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full w-4/5"></div>
                </div>
              </div>
            </div>
            <button className="mt-4 w-full py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
              View Detailed Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;