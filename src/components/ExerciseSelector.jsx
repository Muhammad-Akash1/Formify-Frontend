import React, { useState } from 'react';

const ExerciseSelector = ({ availableExercises, selectedExercises, onExercisesChange }) => {
  const [showExercisePicker, setShowExercisePicker] = useState(false);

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

  const handleAddExercise = (exercise) => {
    const newExercise = {
      id: Date.now(),
      name: exercise.name,
      sets: 3,
      reps: 10,
      rest: 60
    };
    onExercisesChange([...selectedExercises, newExercise]);
    setShowExercisePicker(false);
  };

  const handleUpdateExercise = (id, field, value) => {
    const updated = selectedExercises.map(ex =>
      ex.id === id ? { ...ex, [field]: parseInt(value) || 0 } : ex
    );
    onExercisesChange(updated);
  };

  const handleRemoveExercise = (id) => {
    onExercisesChange(selectedExercises.filter(ex => ex.id !== id));
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newExercises = [...selectedExercises];
    [newExercises[index - 1], newExercises[index]] = [newExercises[index], newExercises[index - 1]];
    onExercisesChange(newExercises);
  };

  const handleMoveDown = (index) => {
    if (index === selectedExercises.length - 1) return;
    const newExercises = [...selectedExercises];
    [newExercises[index], newExercises[index + 1]] = [newExercises[index + 1], newExercises[index]];
    onExercisesChange(newExercises);
  };

  return (
    <div className="space-y-4">
      {/* Add Exercise Button */}
      <button
        type="button"
        onClick={() => setShowExercisePicker(true)}
        className="w-full py-3 px-4 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold rounded-xl transition-all border border-emerald-500/30 flex items-center justify-center"
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Exercise
      </button>

      {/* Exercise Picker Modal */}
      {showExercisePicker && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl border border-emerald-900/30 max-w-md w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Select Exercise</h3>
                <button
                  onClick={() => setShowExercisePicker(false)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-2">
                {availableExercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    type="button"
                    onClick={() => handleAddExercise(exercise)}
                    className="w-full p-4 bg-slate-800/50 hover:bg-slate-700 rounded-xl transition-all border border-slate-700 hover:border-emerald-500/50 text-left group"
                  >
                    <div className="flex items-center">
                      <span className="text-3xl mr-3">{getExerciseIcon(exercise.name)}</span>
                      <div className="flex-1">
                        <p className="font-bold text-white group-hover:text-emerald-400 transition-colors">
                          {exercise.name}
                        </p>
                        <p className="text-sm text-slate-400">{exercise.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Exercises List */}
      {selectedExercises.length > 0 && (
        <div className="space-y-3">
          {selectedExercises.map((exercise, index) => (
            <div
              key={exercise.id}
              className="bg-slate-950/50 rounded-xl p-4 border border-slate-800"
            >
              <div className="flex items-start gap-4">
                {/* Exercise Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{getExerciseIcon(exercise.name)}</span>
                    <h4 className="font-bold text-white">{exercise.name}</h4>
                  </div>

                  {/* Exercise Configuration */}
                  <div className="grid grid-cols-3 gap-3">
                    {/* Sets */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">
                        Sets
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={exercise.sets}
                        onChange={(e) => handleUpdateExercise(exercise.id, 'sets', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Reps */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">
                        Reps
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={exercise.reps}
                        onChange={(e) => handleUpdateExercise(exercise.id, 'reps', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    {/* Rest */}
                    <div>
                      <label className="block text-xs text-slate-400 mb-1 font-semibold">
                        Rest (s)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        step="15"
                        value={exercise.rest}
                        onChange={(e) => handleUpdateExercise(exercise.id, 'rest', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Total Reps Info */}
                  <p className="text-xs text-slate-500 mt-2">
                    Total: {exercise.sets * exercise.reps} reps
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-1">
                  {/* Move Up */}
                  <button
                    type="button"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="p-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 disabled:cursor-not-allowed text-white rounded-lg transition-all"
                    title="Move up"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  </button>

                  {/* Move Down */}
                  <button
                    type="button"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === selectedExercises.length - 1}
                    className="p-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 disabled:cursor-not-allowed text-white rounded-lg transition-all"
                    title="Move down"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() => handleRemoveExercise(exercise.id)}
                    className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                    title="Remove exercise"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {selectedExercises.length === 0 && (
        <div className="bg-slate-950/50 rounded-xl p-8 border border-slate-800 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-800 rounded-full mb-4">
            <span className="text-3xl">🏋️</span>
          </div>
          <p className="text-slate-400 font-semibold">
            No exercises added yet. Click "Add Exercise" to get started!
          </p>
        </div>
      )}
    </div>
  );
};

export default ExerciseSelector;
