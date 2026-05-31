import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ExerciseSelector from '../components/ExerciseSelector';
import { useSelector } from 'react-redux';
import axios from 'axios';
// import { workoutAPI } from '../services/api';

const CreateCustomPlanPage = () => {
  const authStatus = useSelector((state) => state.auth.status);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Available exercises (should match the system's supported exercises)
  const availableExercises = [
    { id: 'pushup', name: 'Push-ups', description: 'Upper body strength exercise' },
    { id: 'squat', name: 'Squats', description: 'Lower body and leg strength' },
    { id: 'plank', name: 'Plank', description: 'Core stability and endurance' },
    { id: 'jumpingjack', name: 'Jumping Jacks', description: 'Cardio and full body' }
  ];

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    difficulty: 'beginner',
    targetAreas: [],
    exercises: []
  });

  // Target area options
  const targetAreaOptions = [
    'Full Body', 'Upper Body', 'Lower Body', 'Core', 'Cardio',
    'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Abs'
  ];

  // Validation errors
  const [errors, setErrors] = useState({});

//   useEffect(() => {
//     // Check for logged in user
//     if (authStatus) {
//       try {
//         setUser(JSON.parse(storedUser));
//       } catch (error) {
//         console.error('Error parsing user data:', error);
//       }
//     }
//   }, []);

  // Calculate estimated duration and calories
  const calculateMetrics = () => {
    if (formData.exercises.length === 0) return { duration: 0, calories: 0 };

    // Calculate total time (sets * reps * 2 seconds per rep + rest time)
    let totalSeconds = 0;
    formData.exercises.forEach(exercise => {
      const exerciseTime = exercise.sets * exercise.reps * 2; // 2 seconds per rep
      const restTime = exercise.sets * exercise.rest;
      totalSeconds += exerciseTime + restTime;
    });

    const duration = Math.round(totalSeconds / 60);
    
    // Estimate calories (rough estimate: 5 calories per minute)
    const calories = Math.round(duration * 5);

    return { duration, calories };
  };

  const { duration, calories } = calculateMetrics();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleTargetAreaToggle = (area) => {
    setFormData(prev => ({
      ...prev,
      targetAreas: prev.targetAreas.includes(area)
        ? prev.targetAreas.filter(a => a !== area)
        : [...prev.targetAreas, area]
    }));
  };

  const handleExercisesChange = (exercises) => {
    setFormData(prev => ({
      ...prev,
      exercises
    }));
    
    if (errors.exercises) {
      setErrors(prev => ({ ...prev, exercises: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Plan name is required';
    } else if (formData.name.trim().length < 3 || formData.name.trim().length > 100) {
      newErrors.name = 'Plan name must be at least 3 and maximum 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10 || formData.description.trim().length > 300) {
      newErrors.description = 'Description must be at least 10 and maximum 300 characters';
    }

    if (formData.exercises.length === 0) {
      newErrors.exercises = 'Add at least one exercise to your plan';
    }

    if (formData.targetAreas.length === 0) {
      newErrors.targetAreas = 'Select at least one target area';
    }

    setErrors(newErrors);
    // console.log(errors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);

    try {
      const planData = {
        ...formData,
        duration,
        calories,
        // isCustom: true,
        // createdAt: new Date().toISOString()
      };


      // console.log(planData);

      // API call to save custom plan
      // await workoutAPI.createWorkoutPlan(planData);

      console.log("Called");
      const response = await axios.post('http://localhost:8000/api/v1/plans/create-plan', planData, {
        withCredentials: true
      });
  //  const response = await axios.post('http://localhost:8000/api/v1/plans/create-plan', planData,  {
  //   withCredentials: true,
  // });
      console.log(response);

      // For now, save to localStorage
    //   const existingPlans = JSON.parse(localStorage.getItem('formify_custom_plans') || '[]');
    //   const newPlan = {
    //     ...planData,
    //     id: 'custom-' + Date.now()
    //   };
    //   existingPlans.push(newPlan);
    //   localStorage.setItem('formify_custom_plans', JSON.stringify(existingPlans));

      // Show success message
      alert('Workout plan created successfully!');
      
      // Navigate to workout plans page
      // navigate('/plans');
    } catch (error) {
      console.error('Error saving workout plan:', error);
      alert('Failed to save workout plan. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

//   const handleLogout = () => {
//     localStorage.removeItem('formify_token');
//     localStorage.removeItem('formify_user');
//     navigate('/login');
//   };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950">
      {/* Header */}
      {/* <header className="border-b border-emerald-900/30 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Link to="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-linear-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">💪</span>
                </div>
                <h1 className="text-3xl font-black bg-linear-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent tracking-tight">
                  FORMIFY
                </h1>
              </Link>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                Home
              </Link>
              <Link to="/workout-plans" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                Workout Plans
              </Link>
              <Link to="/history" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                History
              </Link>
              {user ? (
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg font-bold transition-all"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-2 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 rounded-lg font-bold transition-all shadow-lg shadow-emerald-500/30"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        </div>
      </header> */}

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => navigate('/plans')}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h2 className="text-4xl md:text-5xl font-black text-white">
              Create Custom Plan
            </h2>
          </div>
          <p className="text-slate-400 text-lg">
            Design your perfect workout plan tailored to your fitness goals and preferences.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Basic Information</h3>
            
            <div className="space-y-4">
              {/* Plan Name */}
              <div>
                <label className="block text-sm font-semibold text-emerald-400 mb-2">
                  Plan Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., My Morning Routine"
                  className={`w-full px-4 py-3 bg-slate-950/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all ${
                    errors.name ? 'border-red-500' : 'border-slate-700'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 text-sm text-red-400">{errors.name}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-emerald-400 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your workout plan and its goals..."
                  rows={3}
                  className={`w-full px-4 py-3 bg-slate-950/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none ${
                    errors.description ? 'border-red-500' : 'border-slate-700'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1.5 text-sm text-red-400">{errors.description}</p>
                )}
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-sm font-semibold text-emerald-400 mb-2">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['beginner', 'intermediate', 'advanced'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, difficulty: level }))}
                      className={`py-3 px-4 rounded-xl font-bold capitalize transition-all border ${
                        formData.difficulty === level
                          ? level === 'beginner'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : level === 'intermediate'
                            ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                            : 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Target Areas */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Target Areas *</h3>
            
            <div className="flex flex-wrap gap-2">
              {targetAreaOptions.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => handleTargetAreaToggle(area)}
                  className={`px-4 py-2 rounded-full font-semibold text-sm transition-all border ${
                    formData.targetAreas.includes(area)
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
            
            {errors.targetAreas && (
              <p className="mt-3 text-sm text-red-400">{errors.targetAreas}</p>
            )}
          </div>

          {/* Exercises */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Exercises *</h3>
            
            <ExerciseSelector
              availableExercises={availableExercises}
              selectedExercises={formData.exercises}
              onExercisesChange={handleExercisesChange}
            />
            
            {errors.exercises && (
              <p className="mt-3 text-sm text-red-400">{errors.exercises}</p>
            )}
          </div>

          {/* Plan Summary */}
          <div className="bg-linear-to-br from-emerald-500/10 to-teal-500/10 backdrop-blur-sm rounded-2xl border border-emerald-500/30 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Plan Summary</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Exercises</p>
                <p className="text-2xl font-black text-white">{formData.exercises.length}</p>
              </div>
              
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Est. Duration</p>
                <p className="text-2xl font-black text-white">{duration} min</p>
              </div>
              
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Est. Calories</p>
                <p className="text-2xl font-black text-white">{calories}</p>
              </div>
              
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800">
                <p className="text-xs text-slate-400 mb-1">Total Reps</p>
                <p className="text-2xl font-black text-white">
                  {formData.exercises.reduce((sum, ex) => sum + (ex.sets * ex.reps), 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/plans')}
              className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none flex items-center justify-center"
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                'Create Plan'
              )}
            </button>
          </div>
        </form>
      </main>

      {/* Footer */}
      {/* <footer className="border-t border-emerald-900/30 bg-slate-950/80 backdrop-blur-md mt-12">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center text-slate-400">
            <p className="font-semibold">© 2024 Formify - Your AI-powered Workout Buddy</p>
            <p className="text-sm mt-2">Powered by TensorFlow.js MoveNet</p>
          </div>
        </div>
      </footer> */}
    </div>
  );
};

export default CreateCustomPlanPage;
