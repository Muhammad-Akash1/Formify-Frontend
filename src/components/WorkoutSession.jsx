import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Webcam from "react-webcam";

import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";

import * as posedetection from "@tensorflow-models/pose-detection";

import {
  checkPushup,
  checkSquat,
  checkPlank,
} from "../utils/ExerciseLogic.jsx";

import WorkoutSummary from "../components/WorkoutSummary.jsx";

function WorkoutSession() {
  // =====================================================
  // ROUTER
  // =====================================================

  const navigate = useNavigate();

  const location = useLocation();

  const { planId, planName, exercises } = location.state || {};

  // =====================================================
  // REFS
  // =====================================================

  const webcamRef = useRef(null);

  const canvasRef = useRef(null);

  const detectorRef = useRef(null);

  const speechRef = useRef(null);

  // =====================================================
  // STATES
  // =====================================================

  const [cameraStarted, setCameraStarted] = useState(false);

  const [feedback, setFeedback] = useState("Loading AI Model...");

  const [repCount, setRepCount] = useState(0);

  const [exerciseIndex, setExerciseIndex] = useState(0);

  const [currentSet, setCurrentSet] = useState(1);

  const [isResting, setIsResting] = useState(false);

  const [restTimeLeft, setRestTimeLeft] = useState(0);

  const [showSummary, setShowSummary] = useState(false);

  const [summaryData, setSummaryData] = useState(null);

  const [formScore, setFormScore] = useState(100);

  const [completedExercises, setCompletedExercises] = useState([]);

  const [workoutStartTime] = useState(Date.now());

  // =====================================================
  // CURRENT EXERCISE
  // =====================================================

  const currentExercise = exercises?.[exerciseIndex];

  // =====================================================
  // EXERCISE STATE
  // =====================================================

  const exerciseState = useRef({
    position: "up",
    count: 0,
    feedback: "",
    lastRepTime: 0,
    pushupStarted: false,
    pushupStartTime: 0,
    downFrames: 0,
    upFrames: 0,
    mistakes: 0,
  });

  // =====================================================
  // SAFETY
  // =====================================================

  useEffect(() => {
    if (!exercises || exercises.length === 0) {
      navigate("/plans");
    }
  }, []);

  // =====================================================
  // LOAD MODEL
  // =====================================================

  useEffect(() => {
    loadModel();
  }, []);

  const loadModel = async () => {
    try {
      await tf.setBackend("webgl");

      await tf.ready();

      const detector = await posedetection.createDetector(
        posedetection.SupportedModels.MoveNet,
        {
          modelType: posedetection.movenet.modelType.SINGLEPOSE_THUNDER,
        },
      );

      detectorRef.current = detector;

      setFeedback("✅ AI Trainer Ready");
    } catch (error) {
      console.error(error);

      setFeedback("❌ Failed To Load AI Model");
    }
  };

  // =====================================================
  // RESET EXERCISE STATE
  // =====================================================

  const resetExerciseState = () => {
    exerciseState.current = {
      position: "up",
      count: 0,
      feedback: "",
      lastRepTime: 0,
      pushupStarted: false,
      pushupStartTime: 0,
      downFrames: 0,
      upFrames: 0,
      mistakes: 0,
    };

    setRepCount(0);
  };

  // =====================================================
  // RESET WHEN EXERCISE CHANGES
  // =====================================================

  useEffect(() => {
    resetExerciseState();
  }, [exerciseIndex, currentSet]);

  // =====================================================
  // SPEAK FEEDBACK
  // =====================================================

  const speakFeedback = (message) => {
    if (!message) return;

    if (speechRef.current === message) return;

    speechRef.current = message;

    const utterance = new SpeechSynthesisUtterance(message);

    utterance.rate = 1;

    speechSynthesis.speak(utterance);
  };

  // =====================================================
  // REST TIMER
  // =====================================================

  useEffect(() => {
    if (!isResting) return;

    if (restTimeLeft <= 0) {
      setIsResting(false);

      return;
    }

    const timer = setTimeout(() => {
      setRestTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isResting, restTimeLeft]);

  // =====================================================
  // DETECTION LOOP
  // =====================================================

  useEffect(() => {
    if (!cameraStarted || isResting) return;

    const interval = setInterval(() => {
      detectPose();
    }, 120);

    return () => clearInterval(interval);
  }, [cameraStarted, exerciseIndex, currentSet, isResting]);

  // =====================================================
  // EXERCISE HANDLERS
  // =====================================================

  const exerciseHandlers = {
    "push-ups": checkPushup,
    pushups: checkPushup,

    squats: checkSquat,

    plank: checkPlank,
  };

  // =====================================================
  // DETECT POSE
  // =====================================================

  const detectPose = async () => {
    if (!webcamRef.current || !detectorRef.current) return;

    const video = webcamRef.current.video;

    if (video.readyState !== 4) return;

    const poses = await detectorRef.current.estimatePoses(video);

    if (poses.length === 0) return;

    const keypoints = poses[0].keypoints;

    // =====================================================
    // CONFIDENCE FILTER
    // =====================================================

    const visiblePoints = keypoints.filter((p) => p.score > 0.45);

    if (visiblePoints.length < 10) {
      setFeedback("⚠ Move Fully Into Camera");

      return;
    }

    // =====================================================
    // DRAW SKELETON
    // =====================================================

    drawCanvas(keypoints, video);

    // =====================================================
    // FIND EXERCISE HANDLER
    // =====================================================

    const normalizedName = currentExercise.name.toLowerCase();

    const exerciseFunction = exerciseHandlers[normalizedName];

    if (!exerciseFunction) return;

    // =====================================================
    // RUN EXERCISE LOGIC
    // =====================================================

    const result = exerciseFunction(keypoints, exerciseState.current);

    // =====================================================
    // UPDATE UI
    // =====================================================

    if (result.feedback) {
      setFeedback(result.feedback);

      if (result.feedback.includes("⚠")) {
        exerciseState.current.mistakes++;
      }

      const score = Math.max(60, 100 - exerciseState.current.mistakes * 2);

      setFormScore(score);
    }

    if (result.count !== undefined) {
      setRepCount(result.count);

      // =====================================================
      // COMPLETE SET
      // =====================================================

      if (result.count >= currentExercise.reps) {
        completeSet();
      }
    }
  };

  // =====================================================
  // COMPLETE SET
  // =====================================================

  const completeSet = () => {
    const updatedExercises = [...completedExercises];

    const existingExercise = updatedExercises.find(
      (ex) => ex.name === currentExercise.name,
    );

    if (existingExercise) {
      existingExercise.completedSets++;

      existingExercise.completedReps += currentExercise.reps;
    } else {
      updatedExercises.push({
        name: currentExercise.name,
        targetSets: currentExercise.sets,
        targetReps: currentExercise.reps,
        completedSets: 1,
        completedReps: currentExercise.reps,
      });
    }

    setCompletedExercises(updatedExercises);

    speakFeedback("Set Completed");

    resetExerciseState();

    // =====================================================
    // NEXT SET
    // =====================================================

    if (currentSet < currentExercise.sets) {
      setCurrentSet((prev) => prev + 1);

      setIsResting(true);

      setRestTimeLeft(currentExercise.rest || 30);

      setFeedback(`😌 Rest For ${currentExercise.rest || 30} Seconds`);

      return;
    }

    // =====================================================
    // NEXT EXERCISE
    // =====================================================

    if (exerciseIndex < exercises.length - 1) {
      const nextExercise = exercises[exerciseIndex + 1];

      setExerciseIndex((prev) => prev + 1);

      setCurrentSet(1);

      setIsResting(true);

      setRestTimeLeft(nextExercise.rest || 30);

      setFeedback(`🔥 Next Exercise: ${nextExercise.name}`);

      return;
    }

    // =====================================================
    // WORKOUT COMPLETE
    // =====================================================

    finishWorkout();
  };

  // =====================================================
  // FINISH WORKOUT
  // =====================================================

  const finishWorkout = () => {
    setCameraStarted(false);

    const duration = Math.max(
      0,
      Math.round((Date.now() - workoutStartTime) / 1000 / 60),
    );

    const totalReps = completedExercises.reduce(
      (sum, ex) => sum + ex.completedReps,
      0,
    );

    const targetReps = exercises.reduce(
      (sum, ex) => sum + ex.reps * ex.sets,
      0,
    );

    const completionRate = Math.round((totalReps / targetReps) * 100);

    const caloriesBurned = Math.round(totalReps * 2);

    navigate("/workout-summary", {
      state: {
        planId,
        planName,
        exercises,
        completedExercises,
        duration,
        totalReps,
        completionRate,
        caloriesBurned,
        date: new Date().toISOString(),
      },
    });
  };

  // =====================================================
  // START WORKOUT
  // =====================================================

  const startWorkout = () => {
    setCameraStarted(true);

    setFeedback(`🔥 Start ${currentExercise.name}`);

    speakFeedback("Workout Started");
  };

  // =====================================================
  // STOP WORKOUT
  // =====================================================

  const stopWorkout = () => {
    finishWorkout();
  };

  // =====================================================
  // DRAW CANVAS
  // =====================================================

  const drawCanvas = (keypoints, video) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;

    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // =====================================================
    // DRAW JOINTS
    // =====================================================

    keypoints.forEach((point) => {
      if (point.score > 0.45) {
        ctx.beginPath();

        ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);

        ctx.fillStyle = "#10b981";

        ctx.fill();
      }
    });

    // =====================================================
    // SKELETON LINES
    // =====================================================

    const connections = [
      [5, 7],
      [7, 9],

      [6, 8],
      [8, 10],

      [5, 6],

      [5, 11],
      [6, 12],

      [11, 12],

      [11, 13],
      [13, 15],

      [12, 14],
      [14, 16],
    ];

    ctx.strokeStyle = "#10b981";

    ctx.lineWidth = 3;

    connections.forEach(([a, b]) => {
      const p1 = keypoints[a];

      const p2 = keypoints[b];

      if (p1.score > 0.45 && p2.score > 0.45) {
        ctx.beginPath();

        ctx.moveTo(p1.x, p1.y);

        ctx.lineTo(p2.x, p2.y);

        ctx.stroke();
      }
    });
  };

  // =====================================================
  // PROGRESS
  // =====================================================

  const totalWorkoutReps =
    exercises?.reduce((sum, ex) => sum + ex.reps * ex.sets, 0) || 0;

  const completedWorkoutReps =
    completedExercises.reduce((sum, ex) => sum + ex.completedReps, 0) +
    repCount;

  const progress = Math.min(
    100,
    Math.round((completedWorkoutReps / totalWorkoutReps) * 100),
  );

  // =====================================================
  // SUMMARY SCREEN
  // =====================================================

  if (showSummary && summaryData) {
    return (
      <WorkoutSummary
        planName={summaryData.planName}
        duration={summaryData.duration}
        exercises={summaryData.exercises}
        totalReps={summaryData.totalReps}
        completionRate={summaryData.completionRate}
        caloriesBurned={summaryData.caloriesBurned}
        onSaveAndExit={() => navigate("/history")}
        onSaveAndRestart={() => window.location.reload()}
      />
    );
  }

  // =====================================================
  // LOADING
  // =====================================================

  if (!currentExercise) return null;

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black">{planName}</h1>

            <p className="text-slate-400 mt-1">
              Exercise {exerciseIndex + 1} of {exercises.length}
            </p>
          </div>

          <button
            onClick={stopWorkout}
            className="px-5 py-3 rounded-xl bg-red-500 hover:bg-red-600 transition-all font-bold"
          >
            Quit Workout
          </button>
        </div>
      </header>

      {/* =====================================================
          REST MODAL
      ===================================================== */}

      {isResting && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-emerald-500 rounded-3xl p-10 text-center max-w-md w-full">
            <h2 className="text-5xl font-black mb-5">😌 REST</h2>

            <div className="text-8xl font-black text-emerald-400 mb-6">
              {restTimeLeft}
            </div>

            <p className="text-slate-400 mb-8">Prepare For Next Set</p>

            <button
              onClick={() => {
                setIsResting(false);

                setRestTimeLeft(0);
              }}
              className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-black"
            >
              Skip Rest
            </button>
          </div>
        </div>
      )}

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* =====================================================
            LEFT PANEL
        ===================================================== */}

        <div className="lg:col-span-5 space-y-6">
          {/* CURRENT EXERCISE */}

          <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-800 p-6">
            <p className="text-emerald-400 uppercase tracking-widest text-xs font-bold mb-2">
              Current Exercise
            </p>

            <h2 className="text-5xl font-black mb-8">{currentExercise.name}</h2>

            <div className="space-y-5">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Set</span>

                <span className="text-3xl font-black">
                  {currentSet}/{currentExercise.sets}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Reps</span>

                <span className="text-3xl font-black">
                  {repCount}/{currentExercise.reps}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-400">Form Score</span>

                <span className="text-3xl font-black text-emerald-400">
                  {formScore}%
                </span>
              </div>
            </div>
          </div>

          {/* FEEDBACK */}

          <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-emerald-500/20 p-6">
            <p className="text-xl font-semibold text-emerald-400">{feedback}</p>
          </div>

          {/* PROGRESS */}

          <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-800 p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-sm">
                Workout Progress
              </span>

              <span className="text-emerald-400 font-black">{progress}%</span>
            </div>

            <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>
          </div>

          {/* EXERCISE QUEUE */}

          <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-800 p-6">
            <h3 className="text-2xl font-black mb-5">Workout Queue</h3>

            <div className="space-y-4">
              {exercises.map((exercise, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-2xl border transition-all ${
                    index === exerciseIndex
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-slate-950/30 border-slate-700"
                  }`}
                >
                  <p className="font-bold text-lg">{exercise.name}</p>

                  <p className="text-slate-400 text-sm mt-1">
                    {exercise.sets} sets × {exercise.reps} reps
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* BUTTONS */}

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={startWorkout}
              disabled={cameraStarted}
              className="py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-black font-black text-lg transition-all"
            >
              Start Workout
            </button>

            <button
              onClick={stopWorkout}
              disabled={!cameraStarted}
              className="py-4 rounded-2xl bg-red-500 hover:bg-red-600 disabled:bg-slate-700 disabled:text-slate-500 text-white font-black text-lg transition-all"
            >
              Stop Workout
            </button>
          </div>
        </div>

        {/* =====================================================
            RIGHT PANEL
        ===================================================== */}

        <div className="lg:col-span-7">
          <div className="relative aspect-video rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-black">
            {cameraStarted ? (
              <>
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  videoConstraints={{
                    facingMode: "user",
                  }}
                  className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
                />

                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full transform -scale-x-100 z-10"
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-8xl mb-5">📷</div>

                  <p className="text-2xl text-slate-400 font-semibold">
                    Camera Is Off
                  </p>
                </div>
              </div>
            )}

            {/* LIVE REPS */}

            <div className="absolute top-5 left-5 bg-black/70 backdrop-blur-md px-5 py-4 rounded-2xl border border-emerald-500/20 z-20">
              <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-1">
                Live Reps
              </p>

              <p className="text-5xl font-black text-white">{repCount}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default WorkoutSession;

// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import * as poseDetection from '@tensorflow-models/pose-detection';
// import ExerciseTracker from '../components/ExerciseTracker';
// import WorkoutSummary from '../components/WorkoutSummary';
// // import { historyAPI } from '../services/api';

// const WorkoutSession = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { planId, planName, exercises: planExercises } = location.state || {};

//   const [model, setModel] = useState(null);
//   const [isModelLoading, setIsModelLoading] = useState(true);
//   const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
//   const [currentSet, setCurrentSet] = useState(1);
//   const [workoutStartTime, setWorkoutStartTime] = useState(null);
//   const [workoutEndTime, setWorkoutEndTime] = useState(null);
//   const [showSummary, setShowSummary] = useState(false);
//   const [isPaused, setIsPaused] = useState(false);
//   const [showQuitConfirm, setShowQuitConfirm] = useState(false);

//   const videoRef = useRef(null);

//   // Track exercise progress
//   const [exerciseProgress, setExerciseProgress] = useState([]);

//   useEffect(() => {
//     // Redirect if no plan selected
//     if (!planExercises || planExercises.length === 0) {
//       navigate('/plans');
//       return;
//     }

//     // Initialize exercise progress tracking
//     const initialProgress = planExercises.map(ex => ({
//       name: ex.name,
//       targetSets: ex.sets,
//       targetReps: ex.reps,
//       completedSets: 0,
//       completedReps: 0,
//       restTime: ex.rest || 60
//     }));
//     setExerciseProgress(initialProgress);

//     // Initialize camera and model
//     initializeWorkout();

//     return () => {
//       // Cleanup
//       if (videoRef.current && videoRef.current.srcObject) {
//         videoRef.current.srcObject.getTracks().forEach(track => track.stop());
//       }
//     };
//   }, []);

//   const initializeWorkout = async () => {
//     try {
//       setIsModelLoading(true);

//       // Load MoveNet model
//       // const detectorConfig = {
//       //   modelType: poseDetection.movenet.modelType.SINGLEPOSE_THUNDER
//       // };
//       // const detector = await poseDetection.createDetector(
//       //   poseDetection.SupportedModels.MoveNet,
//       //   detectorConfig
//       // );
//       // setModel(detector);

//       const init = async () => {
//       await tf.setBackend("webgl");
//       await tf.ready();

//       const detector = await posedetection.createDetector(
//         posedetection.SupportedModels.MoveNet,
//         { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING },
//       );

//       detectorRef.current = detector;
//       // setFeedback("✅ Model loaded, start exercising!");
//     };
//     init();

//       // Setup camera
//       if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
//         const stream = await navigator.mediaDevices.getUserMedia({
//           video: { width: 640, height: 480 }
//         });
//         if (videoRef.current) {
//           videoRef.current.srcObject = stream;
//         }
//       }

//       // Start workout timer
//       setWorkoutStartTime(new Date());
//       setIsModelLoading(false);
//     } catch (error) {
//       console.error('Error initializing workout:', error);
//       alert('Failed to initialize camera or AI model. Please check permissions and try again.');
//       navigate('/plans');
//     }
//   };

//   const handleRepComplete = (repCount) => {
//     // Update exercise progress
//     setExerciseProgress(prev => {
//       const updated = [...prev];
//       updated[currentExerciseIndex].completedReps = repCount;
//       return updated;
//     });
//   };

//   const handleExerciseComplete = () => {
//     // Mark set as complete
//     setExerciseProgress(prev => {
//       const updated = [...prev];
//       updated[currentExerciseIndex].completedSets = currentSet;
//       return updated;
//     });

//     const currentExercise = planExercises[currentExerciseIndex];

//     if (currentSet < currentExercise.sets) {
//       // Move to next set
//       setCurrentSet(currentSet + 1);
//     } else {
//       // Move to next exercise or finish workout
//       if (currentExerciseIndex < planExercises.length - 1) {
//         setCurrentExerciseIndex(currentExerciseIndex + 1);
//         setCurrentSet(1);
//       } else {
//         // Workout complete
//         finishWorkout();
//       }
//     }
//   };

//   const finishWorkout = () => {
//     setWorkoutEndTime(new Date());
//     setShowSummary(true);
//   };

//   const calculateWorkoutMetrics = () => {
//     const duration = workoutStartTime && workoutEndTime
//       ? Math.round((workoutEndTime - workoutStartTime) / 1000 / 60)
//       : 0;

//     const totalReps = exerciseProgress.reduce((sum, ex) => sum + ex.completedReps, 0);

//     const targetTotalReps = exerciseProgress.reduce(
//       (sum, ex) => sum + (ex.targetSets * ex.targetReps),
//       0
//     );

//     const completionRate = targetTotalReps > 0
//       ? Math.round((totalReps / targetTotalReps) * 100)
//       : 0;

//     // Estimate calories (rough: 5 calories per minute)
//     const caloriesBurned = Math.round(duration * 5);

//     return { duration, totalReps, completionRate, caloriesBurned };
//   };

//   const saveWorkoutToHistory = async () => {
//     const metrics = calculateWorkoutMetrics();

//     const workoutSession = {
//       id: 'session-' + Date.now(),
//       planName: planName || 'Custom Workout',
//       date: new Date().toISOString(),
//       duration: metrics.duration,
//       exercises: exerciseProgress,
//       totalReps: metrics.totalReps,
//       caloriesBurned: metrics.caloriesBurned,
//       completionRate: metrics.completionRate,
//       notes: ''
//     };

//     try {
//       // Save to API
//       // await historyAPI.saveWorkoutSession(workoutSession);

//       // Save to localStorage (temporary)
//       const existingHistory = JSON.parse(localStorage.getItem('formify_workout_history') || '[]');
//       existingHistory.unshift(workoutSession);
//       localStorage.setItem('formify_workout_history', JSON.stringify(existingHistory));

//       return workoutSession;
//     } catch (error) {
//       console.error('Error saving workout:', error);
//     }
//   };

//   const handleSaveAndExit = async () => {
//     await saveWorkoutToHistory();
//     navigate('/history');
//   };

//   const handleSaveAndRestart = async () => {
//     await saveWorkoutToHistory();
//     // Reset workout
//     window.location.reload();
//   };

//   const handleQuitWorkout = () => {
//     setShowQuitConfirm(true);
//   };

//   const confirmQuit = async () => {
//     // Save partial workout
//     setWorkoutEndTime(new Date());
//     await saveWorkoutToHistory();
//     navigate('/plans');
//   };

//   const handlePauseResume = () => {
//     setIsPaused(!isPaused);
//   };

//   if (!planExercises) {
//     return null;
//   }

//   if (showSummary) {
//     const metrics = calculateWorkoutMetrics();
//     return (
//       <WorkoutSummary
//         planName={planName}
//         duration={metrics.duration}
//         exercises={exerciseProgress}
//         totalReps={metrics.totalReps}
//         completionRate={metrics.completionRate}
//         caloriesBurned={metrics.caloriesBurned}
//         onSaveAndExit={handleSaveAndExit}
//         onSaveAndRestart={handleSaveAndRestart}
//       />
//     );
//   }

//   const currentExercise = planExercises[currentExerciseIndex];

//   return (
//     <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950">
//       {/* Header */}
//       <header className="border-b border-emerald-900/30 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
//         <div className="container mx-auto px-6 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex-1">
//               <h1 className="text-2xl font-black text-white mb-1">{planName}</h1>
//               <p className="text-slate-400 text-sm">
//                 Exercise {currentExerciseIndex + 1} of {planExercises.length} • Set {currentSet} of {currentExercise.sets}
//               </p>
//             </div>

//             <div className="flex items-center gap-3">
//               <button
//                 onClick={handlePauseResume}
//                 className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-lg font-bold transition-all border border-yellow-500/30"
//               >
//                 {isPaused ? 'Resume' : 'Pause'}
//               </button>

//               <button
//                 onClick={handleQuitWorkout}
//                 className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg font-bold transition-all border border-red-500/30"
//               >
//                 Quit
//               </button>
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="container mx-auto px-6 py-8 max-w-4xl">
//         {/* Loading State */}
//         {isModelLoading && (
//           <div className="flex items-center justify-center py-20">
//             <div className="text-center">
//               <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//               <p className="text-slate-400 font-semibold">Loading AI model and camera...</p>
//             </div>
//           </div>
//         )}

//         {/* Workout Content */}
//         {!isModelLoading && (
//           <div className="space-y-6">
//             {/* Exercise Info Card */}
//             <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
//               <div className="flex items-center justify-between mb-4">
//                 <div>
//                   <h2 className="text-3xl font-black text-white mb-2">
//                     {currentExercise.name}
//                   </h2>
//                   <p className="text-slate-400">
//                     Complete {currentExercise.reps} reps for this set
//                   </p>
//                 </div>
//                 <div className="text-right">
//                   <div className="text-5xl mb-2">
//                     {currentExercise.name.toLowerCase().includes('push') ? '💪' :
//                      currentExercise.name.toLowerCase().includes('squat') ? '🦵' :
//                      currentExercise.name.toLowerCase().includes('plank') ? '🧘' :
//                      currentExercise.name.toLowerCase().includes('jack') ? '🤸' : '🏋️'}
//                   </div>
//                 </div>
//               </div>

//               {/* Progress Bar */}
//               <div className="mb-4">
//                 <div className="flex justify-between text-sm text-slate-400 mb-2">
//                   <span>Exercise Progress</span>
//                   <span>{currentExerciseIndex + 1}/{planExercises.length} exercises</span>
//                 </div>
//                 <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
//                   <div
//                     className="bg-linear-to-r from-emerald-500 to-teal-500 h-2 transition-all duration-500"
//                     style={{ width: `${((currentExerciseIndex) / planExercises.length) * 100}%` }}
//                   ></div>
//                 </div>
//               </div>

//               {/* Set Progress */}
//               <div className="flex gap-2">
//                 {Array.from({ length: currentExercise.sets }).map((_, index) => (
//                   <div
//                     key={index}
//                     className={`flex-1 h-2 rounded-full transition-all ${
//                       index < currentSet - 1
//                         ? 'bg-emerald-500'
//                         : index === currentSet - 1
//                         ? 'bg-emerald-500 animate-pulse'
//                         : 'bg-slate-700'
//                     }`}
//                   ></div>
//                 ))}
//               </div>
//             </div>

//             {/* Exercise Tracker */}
//             <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6">
//               <video ref={videoRef} style={{ display: 'none' }} autoPlay playsInline muted />

//               <ExerciseTracker
//                 exercise={currentExercise}
//                 onExerciseComplete={handleExerciseComplete}
//                 onRepComplete={handleRepComplete}
//                 currentSet={currentSet}
//                 totalSets={currentExercise.sets}
//                 model={model}
//               />
//             </div>

//             {/* Next Exercise Preview */}
//             {currentExerciseIndex < planExercises.length - 1 && (
//               <div className="bg-slate-900/40 rounded-xl p-4 border border-slate-800">
//                 <p className="text-slate-400 text-sm mb-2">Up Next:</p>
//                 <p className="text-white font-bold">
//                   {planExercises[currentExerciseIndex + 1].name} - {planExercises[currentExerciseIndex + 1].sets} sets × {planExercises[currentExerciseIndex + 1].reps} reps
//                 </p>
//               </div>
//             )}
//           </div>
//         )}
//       </main>

//       {/* Quit Confirmation Modal */}
//       {showQuitConfirm && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
//           <div className="bg-slate-900 rounded-2xl border border-red-500/30 max-w-md w-full p-6">
//             <h3 className="text-2xl font-bold text-white mb-3">Quit Workout?</h3>
//             <p className="text-slate-400 mb-6">
//               Your progress will be saved, but you won't complete the full workout. Are you sure?
//             </p>
//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowQuitConfirm(false)}
//                 className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
//               >
//                 Continue Workout
//               </button>
//               <button
//                 onClick={confirmQuit}
//                 className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all"
//               >
//                 Quit & Save
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default WorkoutSession;
