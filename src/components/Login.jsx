import React, { useState } from 'react'
import Input from './Input'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import axios from "axios";
import { login } from '../store/authSlice';

// j12345@gmail.com
// 12345678

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {register, handleSubmit} = useForm();

  const loginFunc = async (data) => {
    try {
      const response = await axios.post('http://localhost:8000/api/v1/users/login', {
          email: data.email,
          password: data.password,
        }, {
        withCredentials: true, 
      });
      dispatch(login(response.data.data));
      console.log("LoggedIn");
        navigate("/");
    } catch (error) {
      console.log(error.response.data.message);
      setError(error.response.data.message);
    }
      
  }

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
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Login</h2>

          {error && <p className="text-red-600 mt-8 text-center">Email or password is not correct.</p>}

          {/* Login Form */}
          <form className="space-y-5" onSubmit={handleSubmit(loginFunc)} >
            {/* Email Field */}
            <div>
              <Input label={"Email Address"} type={"email"} id={"email"} name={"email"} placeholder={"your.email@gmail.com"} {...register("email", {required: true})} />
            </div>

            {/* Password Field */}
            <div>
              <Input label={"Password"} type={"password"} id={"password"} name={"password"} placeholder={"Create a strong password"} {...register("password", {required: true})} />
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
          
              className="w-full py-3.5 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none flex items-center justify-center"
            >
              Login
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

          

          {/* Sign Up Link */}
          <p className="mt-6 text-center text-slate-400">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
            >
              Sign Up
            </Link>
          </p>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-slate-400 hover:text-emerald-400 font-semibold transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>

        {/* Footer */}
        {/* <p className="mt-8 text-center text-slate-500 text-sm">
          © 2024 Formify. Your AI-powered Workout Buddy
        </p> */}
      </div>
    </div>
  )
}

export default Login
