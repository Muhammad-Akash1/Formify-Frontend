import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const EditPlanPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // 1. Form States
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [calories, setCalories] = useState(200);
  const [exercises, setExercises] = useState([]);
  
  // 2. UI Status States
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  // 3. Fetch/Hydrate Data
  useEffect(() => {
    const fetchPlanData = async () => {
      // Scenario A: Data passed via Link state (Instant load)
      if (location.state) {
        const { name, description, duration, calories, exercises } = location.state;
        setName(name || '');
        setDescription(description || '');
        setDuration(duration || 30);
        setCalories(calories || 200);
        setExercises(exercises ? [...exercises] : []);
        setIsLoading(false);
      } 
      // Scenario B: User refreshed the page (Fetch from API)
      else {
        try {
          const response = await axios.get(`http://localhost:8000/api/v1/users/all-plans`, { withCredentials: true });
          const allPlans = response.data.data;
          const currentPlan = allPlans.find(p => (p._id || p.id) === id);

          if (currentPlan) {
            setName(currentPlan.planName || currentPlan.name || '');
            setDescription(currentPlan.description || '');
            setDuration(currentPlan.duration || 30);
            setCalories(currentPlan.calories || 200);
            setExercises(currentPlan.exercises || []);
          } else {
            setStatusMessage({ type: 'error', text: 'Workout plan not found in your records.' });
          }
        } catch (error) {
          setStatusMessage({ type: 'error', text: 'Failed to sync with server logs.' });
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchPlanData();
  }, [id, location.state]);

  // ✅ SYSTEM CALCULATION ENGINE: Fires anytime the exercise array shifts or updates internally
  useEffect(() => {
    if (!exercises || exercises.length === 0) {
      setDuration(0);
      setCalories(0);
      return;
    }

    let totalDurationMinutes = 0;
    let totalCaloriesBurned = 0;

    exercises.forEach(ex => {
      const sets = Number(ex.sets) || 0;
      const reps = Number(ex.reps) || 0;
      const restSeconds = Number(ex.rest) || 0;

      // ⏱️ Dynamic Duration Rule: Assume 4 seconds per rep + set rest periods
      const repTimeSeconds = reps * 4;
      const totalSetTimeSeconds = repTimeSeconds + restSeconds;
      const totalExerciseSeconds = totalSetTimeSeconds * sets;
      
      totalDurationMinutes += totalExerciseSeconds / 60;

      // 🔥 Dynamic Calorie Rule: Estimate roughly 0.15 calories per executed movement rep
      totalCaloriesBurned += (sets * reps) * 0.15;
    });

    // Ensure realistic baseline ceilings and clean absolute integer output formatting
    setDuration(Math.max(5, Math.round(totalDurationMinutes)));
    setCalories(Math.max(35, Math.round(totalCaloriesBurned)));
  }, [exercises]);

  // 4. Input Handlers
  const handleExerciseChange = (index, field, value) => {
    setExercises(prev => {
      const updated = [...prev];
      updated[index] = { 
        ...updated[index], 
        [field]: field === 'name' ? value : Math.max(1, parseInt(value) || 0) 
      };
      return updated;
    });
  };

  const handleAddExercise = () => {
    setExercises(prev => [...prev, { name: 'Push-ups', sets: 3, reps: 10, rest: 60 }]);
  };

  const handleRemoveExercise = (index) => {
    if (exercises.length <= 1) {
      alert("At least one exercise is required for a valid blueprint.");
      return;
    }
    setExercises(prev => prev.filter((_, i) => i !== index));
  };

  // 5. Submit to Backend API
  const handleSavePlan = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const payload = {
        name,
        description,
        duration: Number(duration),
        calories: Number(calories),
        exercises
      };

      console.log("Here I am");
      console.log(id);

      const response = await axios.put(
        `http://localhost:8000/api/v1/plans/update-plan/${id}`,
        payload,
        { withCredentials: true }
      );

      console.log("Here 2");

      if (response.status === 200) {
        setStatusMessage({ type: 'success', text: 'Plan updated successfully! Redirecting...' });
        setTimeout(() => navigate('/plans'), 1500);
      }
    } catch (error) {
      const errorText = error.response?.data?.message || "Failed to update plan.";
      setStatusMessage({ type: 'error', text: errorText });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 text-white py-12 px-4">
      <div className="max-w-3xl mx-auto">
        
        <button 
          onClick={() => navigate('/plans')}
          className="mb-6 text-slate-400 hover:text-emerald-400 font-bold text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-colors"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-black mb-8 uppercase tracking-tight">Edit Custom Plan</h1>

        {statusMessage.text && (
          <div className={`mb-6 p-4 rounded-xl border ${
            statusMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {statusMessage.text}
          </div>
        )}

        <form onSubmit={handleSavePlan} className="space-y-6">
          
          {/* Section 1: Header Info */}
          <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-emerald-900/30 space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1.5">Plan Title</label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 focus:border-emerald-500 outline-hidden transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1.5">Description</label>
              <textarea 
                value={description} 
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 focus:border-emerald-500 outline-hidden transition-all resize-none"
                rows="3"
                required
              />
            </div>
            
            {/* Displaying System Generated Automatic Stats inside Non-editable Status Indicators */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1.5">Duration (Auto Calc)</label>
                <div className="w-full bg-slate-950/50 text-slate-300 font-bold border border-slate-800/80 rounded-xl p-3 flex items-center justify-between">
                  <span>{duration} Min</span>
                  <span className="text-xs text-slate-600">⏱️</span>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1.5">Est. Calories (Auto Calc)</label>
                <div className="w-full bg-slate-950/50 text-slate-300 font-bold border border-slate-800/80 rounded-xl p-3 flex items-center justify-between">
                  <span>{calories} Kcal</span>
                  <span className="text-xs text-slate-600">🔥</span>
                </div>
              </div>
            </div> 
          </div>

          {/* Section 2: Exercises Matrix */}
          <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-emerald-900/30">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-emerald-400 font-black text-sm tracking-widest uppercase">Exercise Sequence</h2>
              <button 
                type="button" 
                onClick={handleAddExercise}
                className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-500/20 transition-all cursor-pointer"
              >
                + ADD ROW
              </button>
            </div>

            <div className="space-y-4">
              {exercises.map((ex, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-3 items-end bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                  <div className="col-span-12 md:col-span-5">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">Exercise Name</label>
                    <input 
                      type="text" 
                      value={ex.name} 
                      onChange={e => handleExerciseChange(idx, 'name', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">Sets</label>
                    <input type="number" value={ex.sets} onChange={e => handleExerciseChange(idx, 'sets', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm text-center" />
                  </div>
                  <div className="col-span-3 md:col-span-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">Reps</label>
                    <input type="number" value={ex.reps} onChange={e => handleExerciseChange(idx, 'reps', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm text-center" />
                  </div>
                  <div className="col-span-4 md:col-span-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase">Rest (s)</label>
                    <input type="number" value={ex.rest} onChange={e => handleExerciseChange(idx, 'rest', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-sm text-center" />
                  </div>
                  <div className="col-span-2 md:col-span-1 flex justify-end">
                    <button type="button" onClick={() => handleRemoveExercise(idx)} className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex gap-4">
            <button 
              type="button" 
              onClick={() => navigate('/plans')}
              className="flex-1 bg-slate-900 border border-slate-800 p-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSaving}
              className="flex-1 bg-linear-to-r from-emerald-500 to-teal-500 text-slate-950 p-4 rounded-xl font-black text-sm uppercase tracking-widest hover:opacity-90 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Syncing..." : "Commit Changes"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditPlanPage;