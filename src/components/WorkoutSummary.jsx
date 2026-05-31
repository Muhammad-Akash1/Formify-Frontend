import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

function WorkoutSummary() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const state = location.state || {};

  const {
    planId,
    planName,
    completedExercises = [],
    duration = 0,
    totalReps = 0,
    completionRate = 0,
    caloriesBurned = 0,
  } = state;

  const safeExercises = Array.isArray(completedExercises)
    ? completedExercises
    : [];

  const handleSaveAndViewHistory = async () => {
    try {
      setLoading(true);

      const cleanedExercises = safeExercises.map((exercise) => ({
        name: exercise.name || "Exercise",

        targetSets: Number(exercise.targetSets || 1),

        targetReps: Number(exercise.targetReps || 0),

        completedSets: Number(exercise.completedSets || 0),

        completedReps: Number(exercise.completedReps || 0),

        restTime: Number(exercise.restTime || 0),
      }));

      await axios.post(
        "http://localhost:8000/api/v1/history/save-history",
        {
          planId: planId || "custom",

          planName: planName || "Custom Workout",

          exercises: cleanedExercises,

          duration,

          totalReps,

          completionRate,

          caloriesBurned,
        },
        {
          withCredentials: true,
        },
      );

      navigate("/history");
    } catch (error) {
      console.log(error.response?.data || error);

      alert("Failed to save history");
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (name) => {
    const icons = {
      pushups: "💪",
      squats: "🦵",
      plank: "🧘",
      burpees: "🔥",
      lunges: "🏃",
    };

    return icons[name?.toLowerCase()?.replace(/\s/g, "")] || "🏋️";
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-8xl mb-4">🎉</div>

          <h1 className="text-5xl font-black">Workout Complete</h1>

          <p className="text-emerald-400 text-2xl mt-3">Great Work!</p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard title="Duration" value={duration} sub="minutes" />

          <StatCard title="Total Reps" value={totalReps} />

          <StatCard title="Calories" value={caloriesBurned} />

          <StatCard title="Completion" value={`${completionRate}%`} />
        </div>

        {/* EXERCISE BREAKDOWN */}
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 mb-8">
          <h2 className="text-3xl font-black mb-6">Exercise Breakdown</h2>

          <div className="space-y-4">
            {/* ✅ REPAIRED CONDITION BLOCK */}
            {safeExercises.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-8 text-center">
                <p className="text-slate-400 font-medium">
                  No exercises were performed during this workout session.
                </p>
              </div>
            ) : (
              safeExercises.map((exercise, index) => (
                <div
                  key={index}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-5"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl">{getIcon(exercise.name)}</div>

                      <div>
                        <h3 className="text-xl font-bold">{exercise.name}</h3>

                        <p className="text-slate-400 text-sm">
                          {exercise.completedSets}/{exercise.targetSets} sets
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <h2 className="text-3xl font-black text-emerald-400">
                        {exercise.completedReps}
                      </h2>

                      <p className="text-slate-400 text-sm">reps</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* BUTTONS */}
        <div className="space-y-4">
          <button
            onClick={handleSaveAndViewHistory}
            disabled={loading}
            className="w-full py-5 rounded-3xl bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xl cursor-pointer disabled:opacity-50 transition-colors"
          >
            {loading ? "Saving..." : "Save & View History"}
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() =>
                navigate("/workout-session", {
                  state,
                })
              }
              className="py-4 rounded-3xl bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Do It Again
            </button>

            <button
              onClick={() => navigate("/plans")}
              className="py-4 rounded-3xl bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Browse Plans
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ title, value, sub }) => (
  <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 text-center">
    <p className="text-slate-400 text-sm mb-2">{title}</p>

    <h2 className="text-4xl font-black">{value}</h2>

    <p className="text-slate-500 text-sm">{sub}</p>
  </div>
);

export default WorkoutSummary;









// import React, { useState } from "react";

// import axios from "axios";

// import { useLocation, useNavigate } from "react-router-dom";

// function WorkoutSummary() {
//   const navigate = useNavigate();

//   const location = useLocation();

//   const [loading, setLoading] = useState(false);

//   const state = location.state || {};

//   const {
//     planId,
//     planName,
//     completedExercises = [],
//     duration = 0,
//     totalReps = 0,
//     completionRate = 0,
//     caloriesBurned = 0,
//   } = state;

//   const safeExercises = Array.isArray(completedExercises)
//     ? completedExercises
//     : [];

//   const handleSaveAndViewHistory = async () => {
//     try {
//       setLoading(true);

//       const cleanedExercises = safeExercises.map((exercise) => ({
//         name: exercise.name || "Exercise",

//         targetSets: Number(exercise.targetSets || 1),

//         targetReps: Number(exercise.targetReps || 0),

//         completedSets: Number(exercise.completedSets || 0),

//         completedReps: Number(exercise.completedReps || 0),

//         restTime: Number(exercise.restTime || 0),
//       }));

//       await axios.post(
//         "http://localhost:8000/api/v1/history/save-history",
//         {
//           planId: planId || "custom",

//           planName: planName || "Custom Workout",

//           exercises: cleanedExercises,

//           duration,

//           totalReps,

//           completionRate,

//           caloriesBurned,
//         },
//         {
//           withCredentials: true,
//         },
//       );

//       navigate("/history");
//     } catch (error) {
//       console.log(error.response?.data || error);

//       alert("Failed to save history");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getIcon = (name) => {
//     const icons = {
//       pushups: "💪",
//       squats: "🦵",
//       plank: "🧘",
//       burpees: "🔥",
//       lunges: "🏃",
//     };

//     return icons[name?.toLowerCase()?.replace(/\s/g, "")] || "🏋️";
//   };

//   return (
//     <div className="min-h-screen bg-slate-950 text-white p-6">
//       <div className="max-w-5xl mx-auto">
//         <div className="text-center mb-10">
//           <div className="text-8xl mb-4">🎉</div>

//           <h1 className="text-5xl font-black">Workout Complete</h1>

//           <p className="text-emerald-400 text-2xl mt-3">Great Work!</p>
//         </div>

//         {/* STATS */}

//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
//           <StatCard title="Duration" value={duration} sub="minutes" />

//           <StatCard title="Total Reps" value={totalReps} />

//           <StatCard title="Calories" value={caloriesBurned} />

//           <StatCard title="Completion" value={`${completionRate}%`} />
//         </div>

//         {/* EXERCISE BREAKDOWN */}

//         <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 mb-8">
//           <h2 className="text-3xl font-black mb-6">Exercise Breakdown</h2>

//           <div className="space-y-4">
//             {safeExercises.map((exercise, index) => (
//               <div
//                 key={index}
//                 className="bg-slate-950 border border-slate-800 rounded-2xl p-5"
//               >
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-4">
//                     <div className="text-4xl">{getIcon(exercise.name)}</div>

//                     <div>
//                       <h3 className="text-xl font-bold">{exercise.name}</h3>

//                       <p className="text-slate-400 text-sm">
//                         {exercise.completedSets}/{exercise.targetSets} sets
//                       </p>
//                     </div>
//                   </div>

//                   <div className="text-right">
//                     <h2 className="text-3xl font-black text-emerald-400">
//                       {exercise.completedReps}
//                     </h2>

//                     <p className="text-slate-400 text-sm">reps</p>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* BUTTONS */}

//         <div className="space-y-4">
//           <button
//             onClick={handleSaveAndViewHistory}
//             disabled={loading}
//             className="w-full py-5 rounded-3xl bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xl"
//           >
//             {loading ? "Saving..." : "Save & View History"}
//           </button>

//           <div className="grid grid-cols-2 gap-4">
//             <button
//               onClick={() =>
//                 navigate("/workout-session", {
//                   state,
//                 })
//               }
//               className="py-4 rounded-3xl bg-slate-800"
//             >
//               Do It Again
//             </button>

//             <button
//               onClick={() => navigate("/plans")}
//               className="py-4 rounded-3xl bg-slate-800"
//             >
//               Browse Plans
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// const StatCard = ({ title, value, sub }) => (
//   <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 text-center">
//     <p className="text-slate-400 text-sm mb-2">{title}</p>

//     <h2 className="text-4xl font-black">{value}</h2>

//     <p className="text-slate-500 text-sm">{sub}</p>
//   </div>
// );

// export default WorkoutSummary;
