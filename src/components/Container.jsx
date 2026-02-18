import React from 'react'

function Container({children}) {
  return (
    <div className='grid grid-cols-2 pt-7 px-7 bg border-emerald-900/30 bg-slate-950/80'>
      {children}
    </div>
  )
}

export default Container
