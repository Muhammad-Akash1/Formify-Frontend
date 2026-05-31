import React, { useEffect, useState } from "react";
import axios from "axios";

function WorkoutHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8000/api/v1/history/get-history",
        {
          withCredentials: true,
        },
      );

      setHistory(response.data.history || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const deleteHistory = async (id) => {
    try {
      await axios.delete(
        `http://localhost:8000/api/v1/history/delete-history/${id}`,
        {
          withCredentials: true,
        },
      );

      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex justify-center items-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-black mb-10">Workout History</h1>

        {/* ✅ Empty State Conditional Guard clause */}
        {history.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-950 rounded-2xl mb-6 border border-slate-800">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="text-2xl font-black mb-2 uppercase tracking-wide">
              No Training Logs Found
            </h3>
            <p className="text-slate-400 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
              You haven't logged or completed any exercise templates yet.
              Complete a routine to generate analytics tracking here.
            </p>
          </div>
        ) : (
          /* ✅ Keep layout mapping matching perfectly as it was */
          <div className="space-y-6">
            {history.map((workout) => (
              <div
                key={workout._id}
                className="bg-slate-900 rounded-3xl border border-slate-800 p-6"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-3xl font-black">{workout.planName}</h2>

                    <p className="text-slate-400 mt-2">
                      {new Date(workout.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteHistory(workout._id)}
                    className="bg-red-500 hover:bg-red-600 px-5 py-3 rounded-2xl font-bold transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <MiniStat title="Duration" value={workout.duration} />

                  <MiniStat title="Reps" value={workout.totalReps} />

                  <MiniStat title="Calories" value={workout.caloriesBurned} />

                  <MiniStat
                    title="Completion"
                    value={`${workout.completionRate}%`}
                  />
                </div>

                {/* EXERCISE BREAKDOWN */}
                <div className="space-y-4">
                  {workout.exercises?.map((exercise, index) => (
                    <div
                      key={index}
                      className="bg-slate-950 rounded-2xl p-5 border border-slate-800 flex justify-between"
                    >
                      <div>
                        <h3 className="text-xl font-bold">{exercise.name}</h3>

                        <p className="text-slate-400 text-sm mt-1">
                          {exercise.completedSets}/{exercise.targetSets} sets
                        </p>
                      </div>

                      <div className="text-right">
                        <h2 className="text-2xl font-black text-emerald-400">
                          {exercise.completedReps}
                        </h2>

                        <p className="text-slate-400 text-sm">reps</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const MiniStat = ({ title, value }) => (
  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
    <p className="text-slate-400 text-sm mb-2">{title}</p>

    <h2 className="text-2xl font-black">{value}</h2>
  </div>
);

export default WorkoutHistory;

// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import WorkoutHistoryCard from '../components/WorkoutHistoryCard';
// // import { historyAPI } from '../services/api';

// const History = () => {
//   const navigate = useNavigate();
//   const [workoutHistory, setWorkoutHistory] = useState([]);
//   const [filteredHistory, setFilteredHistory] = useState([]);
//   const [selectedTimeRange, setSelectedTimeRange] = useState('all');
//   const [searchQuery, setSearchQuery] = useState('');
//   const [statistics, setStatistics] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [user, setUser] = useState(null);

//   // Sample workout history data (replace with API call)
//   const sampleHistory = [
//     {
//       id: 'session-1',
//       planName: 'Beginner Full Body',
//       date: new Date().toISOString(),
//       duration: 20,
//       exercises: [
//         { name: 'Push-ups', targetSets: 3, targetReps: 10, completedReps: 30 },
//         { name: 'Squats', targetSets: 3, targetReps: 15, completedReps: 45 },
//         { name: 'Plank', targetSets: 3, targetReps: 30, completedReps: 90 },
//         { name: 'Jumping Jacks', targetSets: 2, targetReps: 20, completedReps: 40 }
//       ],
//       totalReps: 205,
//       caloriesBurned: 150,
//       completionRate: 100,
//       notes: 'Great session! Felt strong throughout.'
//     },
//     {
//       id: 'session-2',
//       planName: 'Cardio Blast',
//       date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
//       duration: 25,
//       exercises: [
//         { name: 'Jumping Jacks', targetSets: 5, targetReps: 30, completedReps: 120 },
//         { name: 'Squats', targetSets: 4, targetReps: 20, completedReps: 70 },
//         { name: 'Jumping Jacks', targetSets: 4, targetReps: 25, completedReps: 100 },
//         { name: 'Push-ups', targetSets: 3, targetReps: 15, completedReps: 40 }
//       ],
//       totalReps: 330,
//       caloriesBurned: 280,
//       completionRate: 92,
//       notes: 'Felt tired but pushed through!'
//     },
//     {
//       id: 'session-3',
//       planName: 'Upper Body Power',
//       date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
//       duration: 22,
//       exercises: [
//         { name: 'Push-ups', targetSets: 5, targetReps: 15, completedReps: 65 },
//         { name: 'Push-ups', targetSets: 4, targetReps: 12, completedReps: 48 },
//         { name: 'Plank', targetSets: 3, targetReps: 45, completedReps: 135 }
//       ],
//       totalReps: 248,
//       caloriesBurned: 200,
//       completionRate: 87,
//       notes: 'Upper body getting stronger!'
//     },
//     {
//       id: 'session-4',
//       planName: 'Quick Morning Energizer',
//       date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
//       duration: 15,
//       exercises: [
//         { name: 'Jumping Jacks', targetSets: 3, targetReps: 20, completedReps: 60 },
//         { name: 'Squats', targetSets: 3, targetReps: 15, completedReps: 45 },
//         { name: 'Push-ups', targetSets: 2, targetReps: 10, completedReps: 20 },
//         { name: 'Plank', targetSets: 2, targetReps: 30, completedReps: 60 }
//       ],
//       totalReps: 185,
//       caloriesBurned: 120,
//       completionRate: 100,
//       notes: 'Perfect way to start the day!'
//     },
//     {
//       id: 'session-5',
//       planName: 'Core Strength Focus',
//       date: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
//       duration: 20,
//       exercises: [
//         { name: 'Plank', targetSets: 4, targetReps: 60, completedReps: 200 },
//         { name: 'Push-ups', targetSets: 3, targetReps: 12, completedReps: 36 },
//         { name: 'Squats', targetSets: 3, targetReps: 15, completedReps: 45 }
//       ],
//       totalReps: 281,
//       caloriesBurned: 180,
//       completionRate: 83,
//       notes: 'Core exercises are challenging but rewarding.'
//     }
//   ];

//   useEffect(() => {
//     // Check for logged in user
//     const storedUser = localStorage.getItem('formify_user');
//     if (storedUser) {
//       try {
//         setUser(JSON.parse(storedUser));
//       } catch (error) {
//         console.error('Error parsing user data:', error);
//       }
//     }

//     // Load workout history
//     loadWorkoutHistory();
//   }, []);

//   useEffect(() => {
//     // Apply filters whenever history or filters change
//     applyFilters();
//   }, [workoutHistory, selectedTimeRange, searchQuery]);

//   useEffect(() => {
//     // Calculate statistics whenever filtered history changes
//     calculateStatistics();
//   }, [filteredHistory]);

//   const loadWorkoutHistory = async () => {
//     setIsLoading(true);
//     try {
//       // Try to fetch from API (will be available when backend is ready)
//       // const response = await historyAPI.getHistory();
//       // setWorkoutHistory(response.data.sessions);

//       // For now, use sample data
//       setWorkoutHistory(sampleHistory);
//     } catch (error) {
//       console.error('Error loading workout history:', error);
//       // Fallback to sample data
//       setWorkoutHistory(sampleHistory);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const applyFilters = () => {
//     let filtered = [...workoutHistory];

//     // Filter by time range
//     const now = Date.now();
//     if (selectedTimeRange !== 'all') {
//       const ranges = {
//         'today': 24 * 60 * 60 * 1000,
//         'week': 7 * 24 * 60 * 60 * 1000,
//         'month': 30 * 24 * 60 * 60 * 1000,
//         '3months': 90 * 24 * 60 * 60 * 1000
//       };

//       const rangeMs = ranges[selectedTimeRange];
//       if (rangeMs) {
//         filtered = filtered.filter(session =>
//           now - new Date(session.date).getTime() <= rangeMs
//         );
//       }
//     }

//     // Filter by search query
//     if (searchQuery) {
//       filtered = filtered.filter(session =>
//         session.planName.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         session.exercises.some(ex => ex.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
//         (session.notes && session.notes.toLowerCase().includes(searchQuery.toLowerCase()))
//       );
//     }

//     // Sort by date (newest first)
//     filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

//     setFilteredHistory(filtered);
//   };

//   const calculateStatistics = () => {
//     if (filteredHistory.length === 0) {
//       setStatistics(null);
//       return;
//     }

//     const totalWorkouts = filteredHistory.length;
//     const totalDuration = filteredHistory.reduce((sum, session) => sum + session.duration, 0);
//     const totalCalories = filteredHistory.reduce((sum, session) => sum + session.caloriesBurned, 0);
//     const totalReps = filteredHistory.reduce((sum, session) => sum + session.totalReps, 0);
//     const avgCompletion = filteredHistory.reduce((sum, session) => sum + session.completionRate, 0) / totalWorkouts;

//     // Current streak
//     let currentStreak = 0;
//     const sortedSessions = [...filteredHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     for (let i = 0; i < sortedSessions.length; i++) {
//       const sessionDate = new Date(sortedSessions[i].date);
//       sessionDate.setHours(0, 0, 0, 0);

//       const daysDiff = Math.floor((today - sessionDate) / (1000 * 60 * 60 * 24));

//       if (daysDiff === currentStreak) {
//         currentStreak++;
//       } else {
//         break;
//       }
//     }

//     setStatistics({
//       totalWorkouts,
//       totalDuration,
//       totalCalories,
//       totalReps,
//       avgCompletion: Math.round(avgCompletion),
//       currentStreak
//     });
//   };

//   const handleDeleteSession = async (sessionId) => {
//     try {
//       // API call to delete session
//       // await historyAPI.deleteWorkoutSession(sessionId);

//       // Remove from local state
//       setWorkoutHistory(prev => prev.filter(session => session.id !== sessionId));
//     } catch (error) {
//       console.error('Error deleting session:', error);
//       alert('Failed to delete workout session');
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem('formify_token');
//     localStorage.removeItem('formify_user');
//     navigate('/login');
//   };

//   return (
//     <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950">
//       {/* Main Content */}
//       <main className="container mx-auto px-6 py-8">
//         {/* Page Header */}
//         <div className="mb-8">
//           <h2 className="text-4xl md:text-5xl font-black text-white mb-3">
//             Workout History
//           </h2>
//           <p className="text-slate-400 text-lg max-w-2xl">
//             Track your progress, review past workouts, and see how far you've come on your fitness journey.
//           </p>
//         </div>

//         {/* Statistics Cards */}
//         {statistics && (
//           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
//             {/* Total Workouts */}
//             <div className="bg-linear-to-br from-emerald-500/20 to-teal-500/20 backdrop-blur-sm rounded-2xl border border-emerald-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">🏋️</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.totalWorkouts}</p>
//               <p className="text-xs text-slate-400 font-semibold">Total Workouts</p>
//             </div>

//             {/* Total Duration */}
//             <div className="bg-linear-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-2xl border border-blue-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">⏱️</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.totalDuration}</p>
//               <p className="text-xs text-slate-400 font-semibold">Total Minutes</p>
//             </div>

//             {/* Total Calories */}
//             <div className="bg-linear-to-br from-orange-500/20 to-red-500/20 backdrop-blur-sm rounded-2xl border border-orange-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">🔥</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.totalCalories}</p>
//               <p className="text-xs text-slate-400 font-semibold">Calories Burned</p>
//             </div>

//             {/* Total Reps */}
//             <div className="bg-linear-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-2xl border border-purple-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">💪</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.totalReps}</p>
//               <p className="text-xs text-slate-400 font-semibold">Total Reps</p>
//             </div>

//             {/* Avg Completion */}
//             <div className="bg-linear-to-br from-yellow-500/20 to-amber-500/20 backdrop-blur-sm rounded-2xl border border-yellow-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">📊</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.avgCompletion}%</p>
//               <p className="text-xs text-slate-400 font-semibold">Avg Completion</p>
//             </div>

//             {/* Current Streak */}
//             <div className="bg-linear-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl border border-green-500/30 p-4">
//               <div className="flex items-center justify-between mb-2">
//                 <span className="text-2xl">🔥</span>
//               </div>
//               <p className="text-2xl font-black text-white">{statistics.currentStreak}</p>
//               <p className="text-xs text-slate-400 font-semibold">Day Streak</p>
//             </div>
//           </div>
//         )}

//         {/* Filters Section */}
//         <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 mb-8">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {/* Search */}
//             <div>
//               <label className="block text-sm font-semibold text-emerald-400 mb-2">
//                 Search History
//               </label>
//               <input
//                 type="text"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 placeholder="Search by workout name or exercise..."
//                 className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
//               />
//             </div>

//             {/* Time Range Filter */}
//             <div>
//               <label className="block text-sm font-semibold text-emerald-400 mb-2">
//                 Time Range
//               </label>
//               <select
//                 value={selectedTimeRange}
//                 onChange={(e) => setSelectedTimeRange(e.target.value)}
//                 className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer"
//               >
//                 <option value="all">All Time</option>
//                 <option value="today">Today</option>
//                 <option value="week">Last 7 Days</option>
//                 <option value="month">Last 30 Days</option>
//                 <option value="3months">Last 3 Months</option>
//               </select>
//             </div>
//           </div>

//           {/* Active Filters Display */}
//           {(selectedTimeRange !== 'all' || searchQuery) && (
//             <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-800">
//               <span className="text-sm text-slate-400">Active filters:</span>
//               {selectedTimeRange !== 'all' && (
//                 <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
//                   {selectedTimeRange === 'today' ? 'Today' :
//                    selectedTimeRange === 'week' ? 'Last 7 Days' :
//                    selectedTimeRange === 'month' ? 'Last 30 Days' : 'Last 3 Months'}
//                 </span>
//               )}
//               {searchQuery && (
//                 <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
//                   "{searchQuery}"
//                 </span>
//               )}
//               <button
//                 onClick={() => {
//                   setSelectedTimeRange('all');
//                   setSearchQuery('');
//                 }}
//                 className="ml-auto text-sm text-slate-400 hover:text-emerald-400 font-semibold transition-colors"
//               >
//                 Clear All
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Results Count */}
//         <div className="mb-6">
//           <p className="text-slate-400">
//             Showing <span className="text-emerald-400 font-bold">{filteredHistory.length}</span> of{' '}
//             <span className="text-white font-bold">{workoutHistory.length}</span> workout sessions
//           </p>
//         </div>

//         {/* Loading State */}
//         {isLoading && (
//           <div className="flex items-center justify-center py-20">
//             <div className="text-center">
//               <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//               <p className="text-slate-400 font-semibold">Loading workout history...</p>
//             </div>
//           </div>
//         )}

//         {/* Workout History List */}
//         {!isLoading && filteredHistory.length > 0 && (
//           <div className="space-y-4">
//             {filteredHistory.map((session) => (
//               <WorkoutHistoryCard
//                 key={session.id}
//                 {...session}
//                 onDelete={handleDeleteSession}
//               />
//             ))}
//           </div>
//         )}

//         {/* Empty State */}
//         {!isLoading && filteredHistory.length === 0 && workoutHistory.length === 0 && (
//           <div className="text-center py-20">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800 rounded-full mb-4">
//               <span className="text-4xl">📊</span>
//             </div>
//             <h3 className="text-2xl font-bold text-white mb-2">No workout history yet</h3>
//             <p className="text-slate-400 mb-6">
//               Start your first workout to begin tracking your progress!
//             </p>
//             <button
//               onClick={() => navigate('/workout-plans')}
//               className="px-8 py-3 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30"
//             >
//               Browse Workout Plans
//             </button>
//           </div>
//         )}

//         {/* Empty Search Results */}
//         {!isLoading && filteredHistory.length === 0 && workoutHistory.length > 0 && (
//           <div className="text-center py-20">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800 rounded-full mb-4">
//               <span className="text-4xl">🔍</span>
//             </div>
//             <h3 className="text-2xl font-bold text-white mb-2">No sessions found</h3>
//             <p className="text-slate-400 mb-6">
//               Try adjusting your filters or search query
//             </p>
//             <button
//               onClick={() => {
//                 setSelectedTimeRange('all');
//                 setSearchQuery('');
//               }}
//               className="px-6 py-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold rounded-xl transition-all border border-emerald-500/30"
//             >
//               Clear Filters
//             </button>
//           </div>
//         )}
//       </main>

//       {/* Footer */}
//       <footer className="border-t border-emerald-900/30 bg-slate-950/80 backdrop-blur-md mt-12">
//         <div className="container mx-auto px-6 py-8">
//           <div className="text-center text-slate-400">
//             <p className="font-semibold">© 2024 Formify - Your AI-powered Workout Buddy</p>
//             <p className="text-sm mt-2">Powered by TensorFlow.js MoveNet</p>
//           </div>
//         </div>
//       </footer>
//     </div>
//   );
// };

// export default History;
