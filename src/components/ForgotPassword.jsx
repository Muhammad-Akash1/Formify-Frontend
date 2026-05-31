// Rewrite this component according to new changes:  import axios from 'axios';

// import React, { useState } from 'react';

// import { useNavigate } from 'react-router-dom';



// const ForgotPassword = () => {

//   const navigate = useNavigate();

//   const [email, setEmail] = useState('');

//   const [newPassword, setNewPassword] = useState('');

//   const [step, setStep] = useState(1); // 1 = Enter/Verify Email, 2 = Update New Password

//   const [resetToken, setResetToken] = useState(''); // Stores token returned by API Step 1

//   const [isLoading, setIsLoading] = useState(false);

//   const [errorMessage, setErrorMessage] = useState('');

//   const [successMessage, setSuccessMessage] = useState('');



//   // STEP 1: Verify Email

//   const handleEmailSubmit = async (e) => {

//     e.preventDefault();

//     setErrorMessage('');

    

//     // Basic Input Email Validation

//     if (!email) {

//       setErrorMessage('Please enter your account email address.');

//       return;

//     }

    

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!emailRegex.test(email)) {

//       setErrorMessage('Please provide a valid email format.');

//       return;

//     }



//     setIsLoading(true);



//     try {

//       console.log("Sending Verification");

//       const response = await axios.post('http://localhost:8000/api/v1/users/forgot-password', {

//         email

//       });

      

//       // Extract the generated token from your standard backend response shape

//       const token = response.data?.data?.token;

//       setResetToken(token);

      

//       // Toggle to password update state screen

//       setStep(2);

//     } catch (error) {

//       setErrorMessage(error.response?.data?.message || "Something went wrong tracking this email.");

//     } finally {

//       setIsLoading(false);

//     }

//   };



//   // STEP 2: Save New Password

//   const handlePasswordSubmit = async (e) => {

//     e.preventDefault();

//     setErrorMessage('');



//     if (!newPassword || newPassword.length < 6) {

//       setErrorMessage('Password must be at least 6 characters long.');

//       return;

//     }



//     setIsLoading(true);



//     try {

//       console.log("Saving new credentials");

//       await axios.post('http://localhost:8000/api/v1/users/reset-password', {

//         token: resetToken,

//         newPassword

//       });



//       setSuccessMessage("Password modified successfully! Redirecting...");

//       setTimeout(() => {

//         navigate('/login');

//       }, 2000);

//     } catch (error) {

//       setErrorMessage(error.response?.data?.message || "Failed to update profile parameters.");

//     } finally {

//       setIsLoading(false);

//     }

//   };



//   return (

//     <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 flex flex-col items-center justify-center p-4">

      

//       {/* Central Interactive Module Box */}

//       <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md rounded-2xl border border-emerald-900/30 p-8 shadow-2xl transition-all duration-300">

        

//         {/* Visual Brand Icon Header Section */}

//         <div className="text-center mb-8">

//           <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-inner mb-4">

//             🔑

//           </div>

//           <h2 className="text-3xl font-black text-white tracking-wide">

//             {step === 1 ? "Reset Password" : "New Password"}

//           </h2>

//           <p className="text-slate-400 text-sm mt-2">

//             {successMessage 

//               ? successMessage

//               : step === 1 

//                 ? "Enter your email and we'll send you recovery credentials."

//                 : "Account confirmed. Please configure your new profile password parameters."}

//           </p>

//         </div>



//         {/* Global Dynamic Error Notification Block */}

//         {errorMessage && (

//           <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 mb-6 animate-fadeIn">

//             <span>⚠️</span>

//             <p>{errorMessage}</p>

//           </div>

//         )}



//         {/* Dynamic Step Flow System Rendering */}

//         {step === 1 ? (

//           /* FORM STEP 1: VERIFY EMAIL */

//           <form onSubmit={handleEmailSubmit} className="space-y-6" noValidate>

//             <div className="space-y-2">

//               <label 

//                 htmlFor="email" 

//                 className="text-xs font-bold text-slate-400 tracking-wide uppercase block"

//               >

//                 Email Address

//               </label>

//               <input

//                 id="email"

//                 type="email"

//                 placeholder="name@example.com"

//                 value={email}

//                 onChange={(e) => setEmail(e.target.value)}

//                 disabled={isLoading}

//                 className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-white rounded-xl py-3.5 px-4 outline-hidden text-sm transition-all duration-200 placeholder-slate-600 focus:ring-1 focus:ring-emerald-500/30"

//               />

//             </div>



//             <button

//               type="submit"

//               disabled={isLoading}

//               className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black text-base rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:shadow-none uppercase tracking-wider flex items-center justify-center min-h-14 cursor-pointer"

//             >

//               {isLoading ? (

//                 <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">

//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />

//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />

//                 </svg>

//               ) : (

//                 "Confirm"

//               )}

//             </button>

//           </form>

//         ) : (

//           /* FORM STEP 2: COLLECT NEW PASSWORD IN DB */

//           <form onSubmit={handlePasswordSubmit} className="space-y-6" noValidate>

//             <div className="space-y-2">

//               <label 

//                 htmlFor="newPassword" 

//                 className="text-xs font-bold text-slate-400 tracking-wide uppercase block"

//               >

//                 Secure New Password

//               </label>

//               <input

//                 id="newPassword"

//                 type="password"

//                 placeholder="••••••••"

//                 value={newPassword}

//                 onChange={(e) => setNewPassword(e.target.value)}

//                 disabled={isLoading || !!successMessage}

//                 className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-white rounded-xl py-3.5 px-4 outline-hidden text-sm transition-all duration-200 placeholder-slate-600 focus:ring-1 focus:ring-emerald-500/30"

//               />

//             </div>



//             <button

//               type="submit"

//               disabled={isLoading || !!successMessage}

//               className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black text-base rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:shadow-none uppercase tracking-wider flex items-center justify-center min-h-14 cursor-pointer"

//             >

//               {isLoading ? (

//                 <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">

//                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />

//                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />

//                 </svg>

//               ) : (

//                 "Save New Password"

//               )}

//             </button>

//           </form>

//         )}



//         {/* Global Structural Back To Authenticate Footer Link */}

//         <div className="mt-8 border-t border-slate-800/60 pt-5 text-center">

//           <button

//             onClick={() => navigate('/login')}

//             className="text-slate-400 hover:text-emerald-400 text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer"

//           >

//             <span>←</span> Back to Sign In

//           </button>

//         </div>



//       </div>

//     </div>

//   );

// };



// export default ForgotPassword;


import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = Enter/Verify Email, 2 = Update New Password
  const [resetToken, setResetToken] = useState(''); // Stores token returned by API Step 1
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // STEP 1: Verify Email
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    // Basic Input Email Validation
    if (!email) {
      setErrorMessage('Please enter your account email address.');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMessage('Please provide a valid email format.');
      return;
    }

    setIsLoading(true);

    try {
      console.log("Sending Verification");
      const response = await axios.post('http://localhost:8000/api/v1/users/forgot-password', {
        email
      });
      
      // Extract the generated token from your standard backend response shape
      const token = response.data?.data?.token;
      setResetToken(token);
      
      // Toggle to password update state screen
      setStep(2);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Something went wrong tracking this email.");
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Save New Password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      console.log("Saving new credentials");
      await axios.post('http://localhost:8000/api/v1/users/reset-password', {
        token: resetToken,
        newPassword
      });

      setSuccessMessage("Password modified successfully! Redirecting...");
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Failed to update profile parameters.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 flex flex-col items-center justify-center p-4">
      
      {/* Central Interactive Module Box */}
      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md rounded-2xl border border-emerald-900/30 p-8 shadow-2xl transition-all duration-300">
        
        {/* Visual Brand Icon Header Section */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-inner mb-4">
            🔑
          </div>
          <h2 className="text-3xl font-black text-white tracking-wide">
            {step === 1 ? "Reset Password" : "New Password"}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {successMessage 
              ? successMessage
              : step === 1 
                ? "Enter your email and we'll send you recovery credentials."
                : "Account confirmed. Please configure your new profile password parameters."}
          </p>
        </div>

        {/* Global Dynamic Error Notification Block */}
        {errorMessage && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-sm font-semibold flex items-center gap-2.5 mb-6 animate-fadeIn">
            <span>⚠️</span>
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Dynamic Step Flow System Rendering */}
        {step === 1 ? (
          /* FORM STEP 1: VERIFY EMAIL */
          <form onSubmit={handleEmailSubmit} className="space-y-6" noValidate>
            <div className="space-y-2">
              <label 
                htmlFor="email" 
                className="text-xs font-bold text-slate-400 tracking-wide uppercase block"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-white rounded-xl py-3.5 px-4 outline-hidden text-sm transition-all duration-200 placeholder-slate-600 focus:ring-1 focus:ring-emerald-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black text-base rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:shadow-none uppercase tracking-wider flex items-center justify-center min-h-14 cursor-pointer"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                "Confirm"
              )}
            </button>
          </form>
        ) : (
          /* FORM STEP 2: COLLECT NEW PASSWORD IN DB */
          <form onSubmit={handlePasswordSubmit} className="space-y-6" noValidate>
            <div className="space-y-2">
              <label 
                htmlFor="newPassword" 
                className="text-xs font-bold text-slate-400 tracking-wide uppercase block"
              >
                Secure New Password
              </label>
              <input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isLoading || !!successMessage}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-white rounded-xl py-3.5 px-4 outline-hidden text-sm transition-all duration-200 placeholder-slate-600 focus:ring-1 focus:ring-emerald-500/30"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !!successMessage}
              className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black text-base rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:shadow-none uppercase tracking-wider flex items-center justify-center min-h-14 cursor-pointer"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                "Save New Password"
              )}
            </button>
          </form>
        )}

        {/* Global Structural Back To Authenticate Footer Link */}
        <div className="mt-8 border-t border-slate-800/60 pt-5 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-slate-400 hover:text-emerald-400 text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>←</span> Back to Sign In
          </button>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;