import React from 'react'
import Input from './Input'

function Login() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-emerald-400 to-teal-500 rounded-2xl mb-4">
            <span className="text-4xl">💪</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black bg-linear-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent mb-2">
            FORMIFY
          </h1>
          <p className="text-slate-400 text-lg">Welcome back! Ready to train?</p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 md:p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Sign In</h2>

          

          {/* Login Form */}
          <form className="space-y-5">
            {/* Email Field */}
            <div>
              <Input label={"Email Address"} type={"email"} id={"email"} name={"email"} placeholder={"your.email@gmail.com"} />
            </div>

            {/* Password Field */}
            <div>
              <Input label={"Password"} type={"password"} id={"password"} name={"password"} placeholder={"Create a strong password"} />
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              {/* <Link
                to="/forgot-password"
                className="text-sm text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                Forgot Password?
              </Link> */}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
          
              className="w-full py-3.5 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none flex items-center justify-center"
            >
              (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </>
              ) 
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-slate-900/60 text-slate-400 font-semibold">OR</span>
            </div>
          </div>

          {/* Demo Login Button */}
          <button
            type="button"
          
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold rounded-xl transition-all border border-slate-700"
          >
            Try Demo Login
          </button>

          {/* Sign Up Link */}
          <p className="mt-6 text-center text-slate-400">
            Don't have an account?{' '}
            {/* <Link
              to="/signup"
              className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
            >
              Sign Up
            </Link> */}
          </p>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          {/* <Link
            to="/"
            className="inline-flex items-center text-slate-400 hover:text-emerald-400 font-semibold transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link> */}
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-slate-500 text-sm">
          © 2024 Formify. Your AI-powered Workout Buddy
        </p>
      </div>
    </div>
  )
}

export default Login
