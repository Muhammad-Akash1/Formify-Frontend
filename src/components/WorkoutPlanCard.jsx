import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function WorkoutPlanCard({ 
  id,
  _id, // MongoDB unique identifier string
  name, 
  planName,
  description, 
  difficulty, 
  duration, 
  exercises = [], 
  benefits, 
  targetAreas,
  calories,
  image,
  isActive,
  onActivate
}) {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Self-contained visibility state: Removes custom cards from view after dynamic DB drops
  const [isVisible, setIsVisible] = useState(true);

  // Normalize ID targeting since backend MongoDB uses _id and local config uses id
  const planId = _id || id;
  // Dynamic header text evaluation
  const structuralName = name || planName;
  // If the plan has no pre-seeded benefits array, treat it as a user-made Custom Plan
  const isCustomPlan = !benefits || benefits.length === 0;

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
    return icons[exerciseName?.toLowerCase()] || '🏋️';
  };

  const handleActivate = () => {
    if (onActivate) {
      onActivate(planId);
    }
  };

  const handleStartWorkout = () => {
    navigate('/workout-session', { 
      state: { planId: planId, planName: structuralName, exercises: exercises } 
    });
  };

  // Triggered for Custom Plans only
  const handleEditPlan = () => {
    navigate(`/edit-plan/${planId}`, { 
      state: { id: planId, name: structuralName, description, duration, exercises, calories, targetAreas } 
    });
  };

  // Integration of real Backend Axios DELETE configuration strictly for Custom Plans
  const handleDeletePlanPipeline = async () => {
    if (!window.confirm(`Are you completely sure you want to remove "${structuralName}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await axios.delete(
        `http://localhost:8000/api/v1/plans/delete-plan/${planId}`, 
        { withCredentials: true }
      );

      if (response.status === 200) {
        alert("Workout blueprint successfully purged from database.");
        setIsVisible(false); 
      }
    } catch (error) {
      console.error("Error purging document:", error);
      const errorMessage = error.response?.data?.message || "Could not complete deletion request.";
      alert(`Operation Failed: ${errorMessage}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Short-circuit return: If a custom plan was deleted, remove it from rendering logic
  if (!isVisible) {
    return null;
  }

  return (
    <div className={`bg-slate-900/60 backdrop-blur-sm rounded-2xl border transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/10 ${
      isActive 
        ? 'border-emerald-500 shadow-lg shadow-emerald-500/20' 
        : 'border-emerald-900/30'
    }`}>
      {/* Card Body */}
      <div className="p-6">
        
        {/* Header Badging */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <h3 className="text-2xl font-black text-white">{structuralName}</h3>
              
              {isActive && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/30 tracking-wider">
                  ACTIVE
                </span>
              )}

              {isCustomPlan ? (
                <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-bold rounded-full border border-blue-500/20 tracking-wider flex items-center gap-1">
                  <span>🛠️</span> CUSTOM PLAN
                </span>
              ) : (
                <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-xs font-bold rounded-full border border-purple-500/20 tracking-wider flex items-center gap-1">
                  <span>✨</span> STANDARD
                </span>
              )}
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
          </div>
        </div>

        {/* Core Stats Matrix Display */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <div className="px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700">
            <p className="text-xs font-semibold text-slate-400 mb-0.5">Duration</p>
            <p className="font-bold text-white">{duration} min</p>
          </div>

          <div className="px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700">
            <p className="text-xs font-semibold text-slate-400 mb-0.5">Exercises</p>
            <p className="font-bold text-white">{exercises?.length || 0}</p>
          </div>

          <div className="px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 col-span-2 md:col-span-1">
            <p className="text-xs font-semibold text-slate-400 mb-0.5">Est. Calories</p>
            <p className="font-bold text-white">{calories}</p>
          </div>
        </div>

        {/* Expandable Module Lists */}
        <div className="space-y-3">
          {isExpanded && (
            <div className="space-y-3 animate-fadeIn">
              
              {/* Exercises Dropdown layout */}
              {exercises && exercises.length > 0 && (
                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                  <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center">
                    <span className="mr-2">🏋️</span>
                    EXERCISES ({exercises.length})
                  </h4>
                  <div className="space-y-2">
                    {exercises.map((exercise, index) => (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800 hover:border-emerald-500/30 transition-colors"
                      >
                        <div className="flex items-center flex-1">
                          <span className="text-2xl mr-3">{getExerciseIcon(exercise.name)}</span>
                          <div>
                            <p className="font-semibold text-white">{exercise.name}</p>
                            <p className="text-xs text-slate-400">
                              {exercise.sets} sets × {exercise.reps} reps
                              {exercise.rest && <span className="ml-2">• Rest: {exercise.rest}s</span>}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-emerald-400">{exercise.sets * exercise.reps}</p>
                          <p className="text-xs text-slate-500">total</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Benefits Section */}
              {benefits && benefits.length > 0 && (
                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                  <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center">
                    <span className="mr-2">✨</span> BENEFITS
                  </h4>
                  <ul className="space-y-2">
                    {benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start text-sm text-slate-300">
                        <span className="text-emerald-400 mr-2 mt-0.5">✓</span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Primary Interactive Interface Layout Button controls */}
        <div className="flex flex-col gap-3 mt-4">
          
          {/* Row 1: Shared Core Operational Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700 text-sm cursor-pointer"
            >
              {isExpanded ? 'Show Less' : 'View Details'}
            </button>

            {!isActive && (
              <button
                onClick={handleActivate}
                className="flex-1 px-4 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold rounded-xl transition-all border border-emerald-500/20 text-sm cursor-pointer"
              >
                Set as Active
              </button>
            )}

            <button
              onClick={handleStartWorkout}
              className="flex-1 px-4 py-3 bg-linear-to-r from-emerald-500 to-teal-500 text-slate-950 font-black rounded-xl text-sm uppercase tracking-wider cursor-pointer"
            >
              Start Workout
            </button>
          </div>

          {/* ✅ Row 2: Administration Modification Section (Exclusively available on Custom Plans) */}
          {isCustomPlan && (
            <div className="flex gap-3 border-t border-slate-800/80 pt-3 mt-1 animate-fadeIn">
              <button
                onClick={handleEditPlan}
                className="flex-1 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider cursor-pointer"
              >
                ✏️ Edit Details
              </button>
              
              <button
                onClick={handleDeletePlanPipeline}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-400/80 hover:text-red-400 disabled:text-slate-600 font-bold text-xs rounded-xl border border-red-500/10 hover:border-red-500/20 transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider cursor-pointer"
              >
                {isDeleting ? "Processing..." : "🗑️ Delete Plan"}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default WorkoutPlanCard;