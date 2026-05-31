import React, { useEffect, useState } from "react";
import axios from "axios";

function WorkoutHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(
        "http://localhost:8000/api/v1/history/get-history",
        {
          withCredentials: true,
        },
      );

      setHistory(response.data.history || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const deleteHistory = async (id) => {
    try {
      await axios.delete(
        `http://localhost:8000/api/v1/history/delete-history/${id}`,
        {
          withCredentials: true,
        },
      );

      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex justify-center items-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-black mb-10">Workout History</h1>
        {history.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-950 rounded-2xl mb-6 border border-slate-800">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="text-2xl font-black mb-2 uppercase tracking-wide">
              No Training Logs Found
            </h3>
            <p className="text-slate-400 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
              You haven't logged or completed any exercise templates yet.
              Complete a routine to generate analytics tracking here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {history.map((workout) => (
              <div
                key={workout._id}
                className="bg-slate-900 rounded-3xl border border-slate-800 p-6"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-3xl font-black">{workout.planName}</h2>
                    <p className="text-slate-400 mt-2">
                      {new Date(workout.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteHistory(workout._id)}
                    className="bg-red-500 hover:bg-red-600 px-5 py-3 rounded-2xl font-bold transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <MiniStat title="Duration" value={workout.duration} />
                  <MiniStat title="Reps" value={workout.totalReps} />
                  <MiniStat title="Calories" value={workout.caloriesBurned} />
                  <MiniStat
                    title="Completion"
                    value={`${workout.completionRate}%`}
                  />
                </div>
                {/* EXERCISE BREAKDOWN */}
                <div className="space-y-4">
                  {workout.exercises?.map((exercise, index) => (
                    <div
                      key={index}
                      className="bg-slate-950 rounded-2xl p-5 border border-slate-800 flex justify-between"
                    >
                      <div>
                        <h3 className="text-xl font-bold">{exercise.name}</h3>

                        <p className="text-slate-400 text-sm mt-1">
                          {exercise.completedSets}/{exercise.targetSets} sets
                        </p>
                      </div>

                      <div className="text-right">
                        <h2 className="text-2xl font-black text-emerald-400">
                          {exercise.completedReps}
                        </h2>

                        <p className="text-slate-400 text-sm">reps</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const MiniStat = ({ title, value }) => (
  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center">
    <p className="text-slate-400 text-sm mb-2">{title}</p>

    <h2 className="text-2xl font-black">{value}</h2>
  </div>
);

export default WorkoutHistory;