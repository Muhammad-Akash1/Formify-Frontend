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
  const navigate = useNavigate();
  const location = useLocation();
  const { planId, planName, exercises } = location.state || {};
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const speechRef = useRef(null);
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
  const currentExercise = exercises?.[exerciseIndex];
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

  useEffect(() => {
    if (!exercises || exercises.length === 0) {
      navigate("/plans");
    }
  }, []);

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

  useEffect(() => {
    resetExerciseState();
  }, [exerciseIndex, currentSet]);

  const speakFeedback = (message) => {
    if (!message) return;
    if (speechRef.current === message) return;
    speechRef.current = message;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1;
    speechSynthesis.speak(utterance);
  };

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

  useEffect(() => {
    if (!cameraStarted || isResting) return;
    const interval = setInterval(() => {
      detectPose();
    }, 120);
    return () => clearInterval(interval);
  }, [cameraStarted, exerciseIndex, currentSet, isResting]);

  const exerciseHandlers = {
    "push-ups": checkPushup,
    pushups: checkPushup,
    squats: checkSquat,
    plank: checkPlank,
  };

  const detectPose = async () => {
    if (!webcamRef.current || !detectorRef.current) return;
    const video = webcamRef.current.video;
    if (video.readyState !== 4) return;
    const poses = await detectorRef.current.estimatePoses(video);
    if (poses.length === 0) return;
    const keypoints = poses[0].keypoints;
    const visiblePoints = keypoints.filter((p) => p.score > 0.45);
    if (visiblePoints.length < 10) {
      setFeedback("⚠ Move Fully Into Camera");
      return;
    }
    drawCanvas(keypoints, video);
    const normalizedName = currentExercise.name.toLowerCase();
    const exerciseFunction = exerciseHandlers[normalizedName];
    if (!exerciseFunction) return;
    const result = exerciseFunction(keypoints, exerciseState.current);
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
      if (result.count >= currentExercise.reps) {
        completeSet();
      }
    }
  };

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

    if (currentSet < currentExercise.sets) {
      setCurrentSet((prev) => prev + 1);
      setIsResting(true);
      setRestTimeLeft(currentExercise.rest || 30);
      setFeedback(`😌 Rest For ${currentExercise.rest || 30} Seconds`);
      return;
    }

    if (exerciseIndex < exercises.length - 1) {
      const nextExercise = exercises[exerciseIndex + 1];
      setExerciseIndex((prev) => prev + 1);
      setCurrentSet(1);
      setIsResting(true);
      setRestTimeLeft(nextExercise.rest || 30);
      setFeedback(`🔥 Next Exercise: ${nextExercise.name}`);
      return;
    }
    finishWorkout();
  };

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

  const startWorkout = () => {
    setCameraStarted(true);
    setFeedback(`🔥 Start ${currentExercise.name}`);
    speakFeedback("Workout Started");
  };

  const stopWorkout = () => {
    finishWorkout();
  };

  const drawCanvas = (keypoints, video) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    keypoints.forEach((point) => {
      if (point.score > 0.45) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = "#10b981";
        ctx.fill();
      }
    });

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

  const totalWorkoutReps =
    exercises?.reduce((sum, ex) => sum + ex.reps * ex.sets, 0) || 0;

  const completedWorkoutReps =
    completedExercises.reduce((sum, ex) => sum + ex.completedReps, 0) +
    repCount;

  const progress = Math.min(
    100,
    Math.round((completedWorkoutReps / totalWorkoutReps) * 100),
  );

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

  if (!currentExercise) return null;

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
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

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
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

          <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-emerald-500/20 p-6">
            <p className="text-xl font-semibold text-emerald-400">{feedback}</p>
          </div>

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