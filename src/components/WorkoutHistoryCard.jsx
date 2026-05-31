import React, { useState } from 'react';

const WorkoutHistoryCard = ({ 
  id,
  planName,
  date,
  duration,
  exercises,
  totalReps,
  caloriesBurned,
  completionRate,
  notes,
  onDelete
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    }
  };

  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Get completion color
  const getCompletionColor = (rate) => {
    if (rate >= 90) return 'text-emerald-400';
    if (rate >= 70) return 'text-yellow-400';
    return 'text-orange-400';
  };

  // Get completion status
  const getCompletionStatus = (rate) => {
    if (rate === 100) return '✓ Completed';
    if (rate >= 70) return '⚡ Good Progress';
    return '📊 In Progress';
  };

  // Exercise icon mapping
  const getExerciseIcon = (exerciseName) => {
    const icons = {
      'push-ups': '💪',
      'pushups': '💪',
      'squats': '🦵',
      'plank': '🧘',
      'jumping jacks': '🤸',
      'lunges': '🏃',
      'burpees': '🔥',
      'mountain climbers': '⛰️',
      'crunches': '💪',
      'sit-ups': '💪'
    };
    return icons[exerciseName.toLowerCase()] || '🏋️';
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this workout session?')) {
      onDelete(id);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">{planName}</h3>
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formatDate(date)}
              </span>
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {formatTime(date)}
              </span>
            </div>
          </div>
          
          {/* Completion Badge */}
          <div className={`px-3 py-1 rounded-full text-sm font-bold ${
            completionRate === 100 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : completionRate >= 70
              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
          }`}>
            {completionRate}%
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {/* Duration */}
          <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
            <p className="text-xs text-slate-400 mb-1">Duration</p>
            <p className="text-lg font-bold text-white">{duration} min</p>
          </div>

          {/* Total Reps */}
          <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
            <p className="text-xs text-slate-400 mb-1">Total Reps</p>
            <p className="text-lg font-bold text-emerald-400">{totalReps}</p>
          </div>

          {/* Calories */}
          <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
            <p className="text-xs text-slate-400 mb-1">Calories</p>
            <p className="text-lg font-bold text-white">{caloriesBurned}</p>
          </div>

          {/* Exercises */}
          <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800">
            <p className="text-xs text-slate-400 mb-1">Exercises</p>
            <p className="text-lg font-bold text-white">{exercises.length}</p>
          </div>
        </div>

        {/* Status */}
        <div className="mb-4">
          <p className={`text-sm font-semibold ${getCompletionColor(completionRate)}`}>
            {getCompletionStatus(completionRate)}
          </p>
        </div>

        {/* Expandable Section */}
        {isExpanded && (
          <div className="space-y-3 mb-4 animate-fadeIn">
            {/* Exercise Details */}
            <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
              <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center">
                <span className="mr-2">🏋️</span>
                EXERCISE BREAKDOWN
              </h4>
              <div className="space-y-2">
                {exercises.map((exercise, index) => (
                  <div 
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800"
                  >
                    <div className="flex items-center flex-1">
                      <span className="text-xl mr-3">{getExerciseIcon(exercise.name)}</span>
                      <div>
                        <p className="font-semibold text-white">{exercise.name}</p>
                        <p className="text-xs text-slate-400">
                          Target: {exercise.targetSets} sets × {exercise.targetReps} reps
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-400">
                        {exercise.completedReps}
                      </p>
                      <p className="text-xs text-slate-500">
                        {Math.round((exercise.completedReps / (exercise.targetSets * exercise.targetReps)) * 100)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {notes && (
              <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                <h4 className="text-sm font-bold text-emerald-400 mb-2 flex items-center">
                  <span className="mr-2">📝</span>
                  NOTES
                </h4>
                <p className="text-sm text-slate-300">{notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all border border-slate-700 text-sm"
          >
            {isExpanded ? 'Show Less' : 'View Details'}
          </button>

          {onDelete && (
            <button
              onClick={handleDelete}
              className="px-4 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 font-semibold rounded-xl transition-all border border-red-500/30 text-sm"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutHistoryCard;
