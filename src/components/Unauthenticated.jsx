import React from 'react';
import { useNavigate } from 'react-router-dom';

// ✅ FIXED: Wrapped arguments in {} to destructure them from the React props object
const UnauthenticatedWorkoutPlans = ({
  heading,
  description,
  cardHeading1 = "AI Guidance",
  cardHeading2 = "Time Metrics",
  cardHeading3 = "Session Logs",
  cardDescription1 = "Real-time rep checks",
  cardDescription2 = "Track routine intervals",
  cardDescription3 = "Track comprehensive history",
  icon = "🏋️‍♂️"
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-slate-900/60 backdrop-blur-md rounded-2xl border border-emerald-900/30 p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
        
        {/* Visual Header Icon */}
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto text-3xl mb-6">
          {icon}
        </div>

        {/* Dynamic Main Text Content */}
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide mb-4 uppercase">
          {heading}
        </h2>
        <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-md mx-auto mb-8">
          {description}
        </p>

        {/* Dynamic 3-Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto mb-10 text-left">
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
            <h4 className="text-sm font-bold text-white mb-0.5">{cardHeading1}</h4>
            <p className="text-xs text-slate-500 leading-snug">{cardDescription1}</p>
          </div>
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
            <h4 className="text-sm font-bold text-white mb-0.5">{cardHeading2}</h4>
            <p className="text-xs text-slate-500 leading-snug">{cardDescription2}</p>
          </div>
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
            <h4 className="text-sm font-bold text-white mb-0.5">{cardHeading3}</h4>
            <p className="text-xs text-slate-500 leading-snug">{cardDescription3}</p>
          </div>
        </div>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto items-center justify-center">
          <button onClick={() => navigate('/login')} className="w-full sm:flex-1 py-4 bg-linear-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-base rounded-xl uppercase tracking-wider cursor-pointer">
            Sign In Now
          </button>
          <button onClick={() => navigate('/signup')} className="w-full sm:flex-1 py-4 bg-slate-950 border border-slate-800 text-slate-300 font-bold text-base rounded-xl uppercase tracking-wider cursor-pointer">
            Create Account
          </button>
        </div>

      </div>
    </div>
  );
};

export default UnauthenticatedWorkoutPlans;