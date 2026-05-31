import React, { useState } from "react";
import Input from "./Input";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [response, setResponse] = useState("");
  const { register, handleSubmit } = useForm();

  const create = async (data) => {
    setError("");
    // console.log(data);
    try {
      const response = await axios.post(
        "http://localhost:8000/api/v1/users/register",
        {
          name: data.name,
          email: data.email,
          password: data.password,
          confirmPassword: data.confirmPassword,
        },
      );
      setResponse(response.data.message);
      console.log(response);
      navigate("/login");
      // if(response) {
      //   const userData = await axios.get('http://localhost:8000/api/v1/users/get-current-user');
      //   console.log(userData);
      //   if(userData) {

      //   }
      // }
    } catch (error) {
      // catch (error) {
      //   console.log(error);
      //   setError(error.message);}
      console.log("Full Axios Error Object:", error);

      // 1. Check if the server responded with an error payload (4xx, 5xx)
      if (error.response && error.response.data) {
        /* Depending on how your standard ApiError class structures JSON payloads, 
      the message is usually located directly at error.response.data.message
    */
        const backendMessage =
          error.response.data.message || "An unexpected error occurred.";
        setError(backendMessage);
      } else if (error.request) {
        // 2. The request was made but no response was received (Server is down / CORS error)
        setError(
          "Network connection timeout. Please check if your backend server is running.",
        );
      } else {
        // 3. Something else happened setting up the request
        setError(error.message);
      }
    }
  };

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
          <p className="text-slate-400 text-lg">
            Start your fitness journey today
          </p>
        </div>

        {/* Signup Card */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 md:p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Create Account
          </h2>

          {error && <p className="text-red-600 mt-8 text-center">{error}</p>}
          {!error && response && (
            <p className="text-green-600 mt-8 text-center">{response}</p>
          )}

          {/* Signup Form */}
          <form className="space-y-5" onSubmit={handleSubmit(create)}>
            {/* Name Field */}
            <div>
              <Input
                label={"Full Name"}
                type={"text"}
                id={"name"}
                name={"name"}
                placeholder={"John Doe"}
                {...register("name", { required: true })}
              />
            </div>

            {/* Email Field */}
            <div>
              <Input
                label={"Email Address"}
                type={"email"}
                id={"email"}
                name={"email"}
                placeholder={"your.email@gmail.com"}
                {...register("email", { required: true })}
              />
            </div>

            {/* Password Field */}
            <div>
              <Input
                label={"Password"}
                type={"password"}
                id={"password"}
                name={"password"}
                placeholder={"Create a strong password"}
                {...register("password", { required: true })}
              />
            </div>

            {/* Confirm Password Field */}
            <div>
              <Input
                label={"Confirm Password"}
                type={"password"}
                id={"confirmPassword"}
                name={"confirmPassword"}
                placeholder={"Re-enter your password"}
                {...register("confirmPassword", { required: true })}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none flex items-center justify-center"
            >
              Register
            </button>
          </form>

          {/* Sign In Link */}
          <p className="mt-6 text-center text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
            >
              Sign In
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
  );
}

export default Register;
