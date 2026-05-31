import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'

function RepCount() {
  const reps = useSelector((state) => state.repCounter.counter);
    useEffect(() => {
      console.log("Reps:", reps);
    },[reps]);
  return (
    <div className="flex items-start absolute ml-[50%] mt-[20.5%]">
                      <div className="bg-slate-950/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-emerald-500/30 ">
                        <p className="text-emerald-400 font-bold text-sm">REP COUNT</p>
                        <p className="text-white font-black text-3xl">{reps}</p>
                        {/* <p className="text-white font-black text-3xl">{repCount}</p> */}
                      </div>
                    </div>
  )
}

export default RepCount
