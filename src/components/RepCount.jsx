import React from 'react'

function RepCount() {
  return (
    <div className="flex justify-between items-start ">
                      <div className="bg-slate-950/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-emerald-500/30 ">
                        <p className="text-emerald-400 font-bold text-sm">REP COUNT</p>
                        <p className="text-white font-black text-3xl">0</p>
                        {/* <p className="text-white font-black text-3xl">{repCount}</p> */}
                      </div>
                      {/* {isWorkoutActive && (
                        <div className="bg-red-500/20 backdrop-blur-sm px-4 py-2 rounded-lg border border-red-500/50">
                          <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                            <p className="text-red-400 font-bold text-sm">RECORDING</p>
                          </div>
                        </div>
                      )} */}
                    </div>
  )
}

export default RepCount
