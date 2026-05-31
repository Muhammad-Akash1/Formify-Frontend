import React from 'react'

function Footer() {
  return (
    <footer className="border-t border-emerald-900/30 bg-slate-950/80 backdrop-blur-md">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center text-slate-400">
            <p className="font-semibold">© Formify - Your AI-powered Workout Buddy</p>
            <p className="text-sm mt-2">Powered by TensorFlow.js MoveNet</p>
          </div>
        </div>
      </footer>
  )
}

export default Footer
