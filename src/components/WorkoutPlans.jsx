import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom';
import WorkoutPlanCard from './WorkoutPlanCard';
import axios from "axios";

function WorkoutPlans() {
  const navigate = useNavigate();
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [filteredPlans, setFilteredPlans] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const authStatus = useSelector((state) => state.auth.status);

  useEffect(() => {
    // Check for logged in user
    // const storedUser = localStorage.getItem('formify_user');
    // if (storedUser) {
    //   try {
    //     setUser(JSON.parse(storedUser));
    //   } catch (error) {
    //     console.error('Error parsing user data:', error);
    //   }
    // }

    // Load workout plans
    loadWorkoutPlans();
  },[]);

  useEffect(() => {
    // Apply filters whenever plans or filters change
    applyFilters();
  }, [workoutPlans, selectedDifficulty, selectedDuration, searchQuery]);


  const loadWorkoutPlans = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/v1/plans/get-all-plans', {
        withCredentials: true
      });
      // console.log(response);
      setWorkoutPlans(response.data.data); // We are using this bcz axios responds using object and within that object, our API response is an object. In out API response object, there is array(named data) we needed.
      
      // For now, use predefined plans
      // setWorkoutPlans(standardPlans);
      
      // Load active plan from localStorage
      // const storedActivePlan = localStorage.getItem('formify_active_plan');
      // if (storedActivePlan) {
      //   setActivePlanId(storedActivePlan);
      // }
    } catch (error) {
      console.error('Error loading workout plans:', error);
      // Fallback to standard plans
      // setWorkoutPlans(standardPlans);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...workoutPlans];

    // Filter by difficulty
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(plan => 
        plan.difficulty.toLowerCase() === selectedDifficulty.toLowerCase()
      );
    }

    // Filter by duration
    if (selectedDuration !== 'all') {
      if (selectedDuration === 'short') {
        filtered = filtered.filter(plan => plan.duration <= 20);
      } else if (selectedDuration === 'medium') {
        filtered = filtered.filter(plan => plan.duration > 20 && plan.duration <= 30);
      } else if (selectedDuration === 'long') {
        filtered = filtered.filter(plan => plan.duration > 30);
      }
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(plan =>
        plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        plan.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        plan.targetAreas.some(area => area.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredPlans(filtered);
  };

  const handleActivatePlan = (planId) => {
    setActivePlanId(planId);
    localStorage.setItem('formify_active_plan', planId);
    
    // Show success message (you can replace with a toast notification)
    alert('Workout plan activated successfully!');
  };

  const handleLogout = () => {
    localStorage.removeItem('formify_token');
    localStorage.removeItem('formify_user');
    navigate('/login');
  };

  
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950">
      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-3">
            Workout Plans
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl">
            Choose from our expertly designed workout plans tailored to your fitness level. 
            Each plan includes detailed exercises, sets, reps, and benefits to help you reach your goals.
          </p>
        </div>

        {/* Filters Section */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-emerald-400 mb-2">
                Search Plans
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, description, or target area..."
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-sm font-semibold text-emerald-400 mb-2">
                Difficulty Level
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {/* Duration Filter */}
            <div>
              <label className="block text-sm font-semibold text-emerald-400 mb-2">
                Duration
              </label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all cursor-pointer"
              >
                <option value="all">All Durations</option>
                <option value="short">Short (≤20 min)</option>
                <option value="medium">Medium (21-30 min)</option>
                <option value="long">Long (&gt;30 min)</option>
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(selectedDifficulty !== 'all' || selectedDuration !== 'all' || searchQuery) && (
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-800">
              <span className="text-sm text-slate-400">Active filters:</span>
              {selectedDifficulty !== 'all' && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
                  {selectedDifficulty}
                </span>
              )}
              {selectedDuration !== 'all' && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
                  {selectedDuration === 'short' ? '≤20 min' : selectedDuration === 'medium' ? '21-30 min' : '>30 min'}
                </span>
              )}
              {searchQuery && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
                  "{searchQuery}"
                </span>
              )}
              <button
                onClick={() => {
                  setSelectedDifficulty('all');
                  setSelectedDuration('all');
                  setSearchQuery('');
                }}
                className="ml-auto text-sm text-slate-400 hover:text-emerald-400 font-semibold transition-colors"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-slate-400">
            Showing <span className="text-emerald-400 font-bold">{filteredPlans.length}</span> of{' '}
            <span className="text-white font-bold">{workoutPlans.length}</span> workout plans
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-400 font-semibold">Loading workout plans...</p>
            </div>
          </div>
        )}

        {/* Workout Plans Grid */}
        {!isLoading && filteredPlans.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPlans.map((plan) => (
              <WorkoutPlanCard
                key={plan.id}
                {...plan}
                isActive={plan.id === activePlanId}
                onActivate={handleActivatePlan}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredPlans.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-800 rounded-full mb-4">
              <span className="text-4xl">🔍</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No plans found</h3>
            <p className="text-slate-400 mb-6">
              Try adjusting your filters or search query
            </p>
            <button
              onClick={() => {
                setSelectedDifficulty('all');
                setSelectedDuration('all');
                setSearchQuery('');
              }}
              className="px-6 py-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold rounded-xl transition-all border border-emerald-500/30"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Create Custom Plan CTA */}
        <div className="mt-12 bg-linear-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-2">
            Want a Custom Plan?
          </h3>
          <p className="text-slate-400 mb-6">
            Create your own personalized workout plan tailored to your specific goals and preferences.
          </p>
          <button
            onClick={() => navigate('/custom-plan')}
            className="px-8 py-3 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30"
          >
            Create Custom Plan
          </button>
        </div>
      </main>
    </div>
  );

  
}

export default WorkoutPlans








  // Predefined standard workout plans
  // const standardPlans = [
  //   {
  //     id: 'beginner-full-body',
  //     name: 'Beginner Full Body',
  //     description: 'Perfect for those starting their fitness journey. Build foundational strength with basic bodyweight exercises.',
  //     difficulty: 'beginner',
  //     duration: 20,
  //     calories: 150,
  //     targetAreas: ['Full Body', 'Core', 'Cardio'],
  //     exercises: [
  //       { name: 'Push-ups', sets: 3, reps: 10, rest: 60 },
  //       { name: 'Squats', sets: 3, reps: 15, rest: 60 },
  //       { name: 'Plank', sets: 3, reps: 30, rest: 60 },
  //       { name: 'Jumping Jacks', sets: 2, reps: 20, rest: 45 }
  //     ],
  //     benefits: [
  //       'Build foundational strength',
  //       'Improve cardiovascular endurance',
  //       'Enhance core stability',
  //       'Perfect for beginners with no equipment needed'
  //     ]
  //   },
  //   {
  //     id: 'intermediate-strength',
  //     name: 'Intermediate Strength Builder',
  //     description: 'Take your strength to the next level with increased intensity and volume. Designed for those with basic fitness experience.',
  //     difficulty: 'intermediate',
  //     duration: 30,
  //     calories: 250,
  //     targetAreas: ['Upper Body', 'Lower Body', 'Core'],
  //     exercises: [
  //       { name: 'Push-ups', sets: 4, reps: 15, rest: 45 },
  //       { name: 'Squats', sets: 4, reps: 20, rest: 45 },
  //       { name: 'Plank', sets: 4, reps: 45, rest: 45 },
  //       { name: 'Jumping Jacks', sets: 3, reps: 30, rest: 30 },
  //       { name: 'Push-ups', sets: 3, reps: 12, rest: 45 }
  //     ],
  //     benefits: [
  //       'Increase muscular strength and endurance',
  //       'Improve body composition',
  //       'Boost metabolism',
  //       'Enhanced athletic performance'
  //     ]
  //   },
  //   {
  //     id: 'advanced-hiit',
  //     name: 'Advanced HIIT Challenge',
  //     description: 'High-intensity interval training for experienced athletes. Push your limits with maximum effort exercises.',
  //     difficulty: 'advanced',
  //     duration: 25,
  //     calories: 350,
  //     targetAreas: ['Full Body', 'Cardio', 'Power'],
  //     exercises: [
  //       { name: 'Push-ups', sets: 5, reps: 20, rest: 30 },
  //       { name: 'Squats', sets: 5, reps: 25, rest: 30 },
  //       { name: 'Jumping Jacks', sets: 5, reps: 40, rest: 20 },
  //       { name: 'Plank', sets: 4, reps: 60, rest: 30 },
  //       { name: 'Push-ups', sets: 4, reps: 15, rest: 30 }
  //     ],
  //     benefits: [
  //       'Maximum calorie burn in minimal time',
  //       'Improve cardiovascular fitness rapidly',
  //       'Build explosive power and speed',
  //       'Enhance mental toughness'
  //     ]
  //   },
  //   {
  //     id: 'core-focus',
  //     name: 'Core Strength Focus',
  //     description: 'Strengthen your core with targeted exercises. Essential for overall fitness and injury prevention.',
  //     difficulty: 'intermediate',
  //     duration: 20,
  //     calories: 180,
  //     targetAreas: ['Core', 'Abs', 'Stability'],
  //     exercises: [
  //       { name: 'Plank', sets: 4, reps: 60, rest: 45 },
  //       { name: 'Push-ups', sets: 3, reps: 12, rest: 45 },
  //       { name: 'Plank', sets: 3, reps: 45, rest: 45 },
  //       { name: 'Squats', sets: 3, reps: 15, rest: 60 }
  //     ],
  //     benefits: [
  //       'Develop strong, stable core muscles',
  //       'Improve posture and balance',
  //       'Reduce lower back pain',
  //       'Enhance overall athletic performance'
  //     ]
  //   },
  //   {
  //     id: 'cardio-blast',
  //     name: 'Cardio Blast',
  //     description: 'Get your heart pumping with this cardio-focused workout. Perfect for burning calories and improving endurance.',
  //     difficulty: 'intermediate',
  //     duration: 25,
  //     calories: 280,
  //     targetAreas: ['Cardio', 'Full Body', 'Endurance'],
  //     exercises: [
  //       { name: 'Jumping Jacks', sets: 5, reps: 30, rest: 30 },
  //       { name: 'Squats', sets: 4, reps: 20, rest: 30 },
  //       { name: 'Jumping Jacks', sets: 4, reps: 25, rest: 30 },
  //       { name: 'Push-ups', sets: 3, reps: 15, rest: 45 }
  //     ],
  //     benefits: [
  //       'Improve cardiovascular health',
  //       'Burn maximum calories',
  //       'Increase stamina and endurance',
  //       'Boost energy levels throughout the day'
  //     ]
  //   },
  //   {
  //     id: 'upper-body-power',
  //     name: 'Upper Body Power',
  //     description: 'Build upper body strength and muscle definition. Focus on chest, shoulders, and triceps.',
  //     difficulty: 'intermediate',
  //     duration: 25,
  //     calories: 200,
  //     targetAreas: ['Chest', 'Shoulders', 'Arms'],
  //     exercises: [
  //       { name: 'Push-ups', sets: 5, reps: 15, rest: 45 },
  //       { name: 'Push-ups', sets: 4, reps: 12, rest: 45 },
  //       { name: 'Plank', sets: 3, reps: 45, rest: 60 },
  //       { name: 'Push-ups', sets: 3, reps: 10, rest: 60 }
  //     ],
  //     benefits: [
  //       'Build chest and shoulder strength',
  //       'Improve upper body muscle definition',
  //       'Enhance pushing power',
  //       'Strengthen core stability'
  //     ]
  //   },
  //   {
  //     id: 'lower-body-blast',
  //     name: 'Lower Body Blast',
  //     description: 'Sculpt strong, powerful legs with this lower body focused workout. Build strength from the ground up.',
  //     difficulty: 'intermediate',
  //     duration: 25,
  //     calories: 220,
  //     targetAreas: ['Legs', 'Glutes', 'Lower Body'],
  //     exercises: [
  //       { name: 'Squats', sets: 5, reps: 20, rest: 45 },
  //       { name: 'Squats', sets: 4, reps: 25, rest: 45 },
  //       { name: 'Jumping Jacks', sets: 3, reps: 20, rest: 30 },
  //       { name: 'Squats', sets: 3, reps: 15, rest: 60 }
  //     ],
  //     benefits: [
  //       'Build powerful leg muscles',
  //       'Strengthen glutes and hamstrings',
  //       'Improve lower body endurance',
  //       'Enhance overall athletic performance'
  //     ]
  //   },
  //   {
  //     id: 'quick-morning',
  //     name: 'Quick Morning Energizer',
  //     description: 'Start your day right with this quick, energizing routine. Perfect for busy mornings.',
  //     difficulty: 'beginner',
  //     duration: 15,
  //     calories: 120,
  //     targetAreas: ['Full Body', 'Energy', 'Mobility'],
  //     exercises: [
  //       { name: 'Jumping Jacks', sets: 3, reps: 20, rest: 30 },
  //       { name: 'Squats', sets: 3, reps: 15, rest: 30 },
  //       { name: 'Push-ups', sets: 2, reps: 10, rest: 45 },
  //       { name: 'Plank', sets: 2, reps: 30, rest: 45 }
  //     ],
  //     benefits: [
  //       'Boost morning energy levels',
  //       'Wake up your metabolism',
  //       'Improve mental clarity',
  //       'Takes less than 15 minutes'
  //     ]
  //   }
  // ];