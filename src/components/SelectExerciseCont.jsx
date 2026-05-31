import React from 'react'
import { useDispatch } from 'react-redux';
import { selectedExercise } from '../store/exerciseSelect';
import { setFeedback } from '../store/feedback';

function SelectExerciseCont() {
  const dispatch = useDispatch();

  const handleExerciseSelect = (exercise) => {
    // console.log("Exercise: ", exercise);
    dispatch(setFeedback(`✅ ${exercise} selected, start exercising!`));
    dispatch(selectedExercise(exercise));
  }

    const exercises = [
    { id: 'pushup', name: 'Push-ups', icon: '💪' },
    { id: 'squat', name: 'Squats', icon: '🦵' },
    { id: 'plank', name: 'Plank Hold', icon: '🧘' },
    { id: 'jumpingjack', name: 'Jumping Jacks', icon: '🤸' }
  ];

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 w-96">
              <h2 className="text-xl font-bold text-emerald-400 mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                Select Exercise
              </h2>
              <div className="space-y-3">
                {exercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() => handleExerciseSelect(exercise.name)}
                    // disabled={isWorkoutActive}
                    className={`w-full p-4 rounded-xl font-bold text-left transition-all bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-emerald-400 `}
                  >
                    <span className="text-2xl mr-3">{exercise.icon}</span>
                    {exercise.name}
                  </button>
                ))}
              </div>
            </div>
  )
}

export default SelectExerciseCont
