import React, {useState, useRef} from 'react'

function Main() {
  const [currentExercise, setCurrentExercise] = useState(null);
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState('Select an exercise to begin');

  const repStateRef = useRef('up'); // Track rep state for counting

   const exercises = [
    { id: 'pushup', name: 'Push-ups', icon: '💪' },
    { id: 'squat', name: 'Squats', icon: '🦵' },
    { id: 'plank', name: 'Plank Hold', icon: '🧘' },
    { id: 'jumpingjack', name: 'Jumping Jacks', icon: '🤸' }
  ];

   const handleExerciseSelect = (exercise) => {
    setCurrentExercise(exercise);
    setRepCount(0);
    repStateRef.current = 'up';
    setFeedback(`${exercise.name} selected. Press Start to begin!`);
    // if (isWorkoutActive) {
    //   handleStopWorkout();
    // }
  };

  return (
      <div className="grid lg:grid-cols-3 w-[200%]">
          {/* Left Column - Exercise Selection */}
          <div className="lg:col-span-1 space-y-6">
            {/* Exercise List */}
            <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
              <h2 className="text-xl font-bold text-emerald-400 mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                Select Exercise
              </h2>
              <div className="space-y-3">
                {exercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() => handleExerciseSelect(exercise)}
                    // disabled={isWorkoutActive}
                    className={`w-full p-4 rounded-xl font-bold text-left transition-all ${
                      currentExercise?.id === exercise.id
                        ? 'bg-linear-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-emerald-400'
                    } `}
                  >
                    <span className="text-2xl mr-3">{exercise.icon}</span>
                    {exercise.name}
                  </button>
                ))}
              </div>
            </div>
            </div>
    </div>
  )
}

export default Main

// ${isWorkoutActive ? 'opacity-50 cursor-not-allowed' : ''}