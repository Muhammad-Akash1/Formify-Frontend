import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import * as posedetection from "@tensorflow-models/pose-detection";
import {
  checkPushup,
  checkSquat,
  checkPlank,
  checkJumpingJack,
} from "../utils/ExerciseLogic.jsx";

import { useSelector, useDispatch } from "react-redux";
import { setFeedback } from "../store/feedback.js";
import { setRepCount } from "../store/repCounter.js";

function WebcamFeed() {
  const selectedExercise = useSelector((state) => state.exercise.status);

  const dispatch = useDispatch();

  const [camPermission, setCamPermission] = useState(false);

  const [repsCount, setRepsCount] = useState(0);

  const [feedback, setLocalFeedback] = useState(
    "Loading camera and AI model...",
  );

  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);

  const state = useRef({
    position: "up",
  });

  const resetExerciseState = () => {
    state.current = {
      position: "up",
      count: 0,
      feedback: "",
      lastRepTime: 0,
      pushupStarted: false,
      squatStarted: false,
      jumpingStarted: false,
      plankStarted: false,
      pushupStartTime: 0,
      squatStartTime: 0,
      jumpingStartTime: 0,
      plankStartTime: 0,
      reachedBottom: false,
      downFrames: 0,
      upFrames: 0,
      holdTime: 0,
      formScore: 100,
    };
  };

  useEffect(() => {
    const init = async () => {
      try {
        await tf.setBackend("webgl");
        await tf.ready();
        const detector = await posedetection.createDetector(
          posedetection.SupportedModels.MoveNet,
          {
            modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
          },
        );
        detectorRef.current = detector;
        dispatch(setFeedback("Select an exercise and start workout!"));
      } catch (err) {
        console.error(err);
        dispatch(setFeedback("Failed to load AI model."));
      }
    };

    init();
  }, [dispatch]);

  useEffect(() => {
    resetExerciseState();
    setRepsCount(0);
    dispatch(setRepCount(0));
    dispatch(setFeedback("Exercise changed. Ready!"));
  }, [selectedExercise]);

  useEffect(() => {
    if (!camPermission) return;
    const interval = setInterval(() => {
      detectPose();
    }, 100);
    return () => clearInterval(interval);
  }, [selectedExercise, camPermission]);

  const detectPose = async () => {
    if (
      webcamRef.current &&
      webcamRef.current.video.readyState === 4 &&
      detectorRef.current
    ) {
      const video = webcamRef.current.video;
      const poses = await detectorRef.current.estimatePoses(video);

      if (poses.length > 0) {
        const keypoints = poses[0].keypoints;
        drawCanvas(keypoints, video);
        let result;

        if (selectedExercise === "Push-ups") {
          result = checkPushup(keypoints, state.current);
        } else if (selectedExercise === "Squats") {
          result = checkSquat(keypoints, state.current);
        } else if (selectedExercise === "Plank Hold") {
          result = checkPlank(keypoints, state.current);
          dispatch(setRepCount(result.holdTime || 0));
          setRepsCount(result.holdTime || 0);
        } else if (selectedExercise === "Jumping Jacks") {
          result = checkJumpingJack(keypoints, state.current);
        }

        if (result) {
          setLocalFeedback(result.feedback);
          dispatch(setFeedback(result.feedback));
          if (selectedExercise !== "Plank Hold") {
            dispatch(setRepCount(result.count || 0));
            setRepsCount(result.count || 0);
          }
        }
      }
    }
  };
  const drawCanvas = (keypoints, video) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const displayWidth = video.clientWidth;
    const displayHeight = video.clientHeight;
    canvasRef.current.width = displayWidth;
    canvasRef.current.height = displayHeight;
    ctx.clearRect(0, 0, displayWidth, displayHeight);
    const scaleX = displayWidth / video.videoWidth;
    const scaleY = displayHeight / video.videoHeight;
    keypoints.forEach((p) => {
      if (p && p.score > 0.4) {
        const x = p.x * scaleX;
        const y = p.y * scaleY;
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = "#10b981";
        ctx.fill();
      }
    });
  };
  const handleOnClick = async () => {
    setCamPermission(true);
    dispatch(setFeedback("✅ Workout started!"));
  };

  const handleStopClick = () => {
    setCamPermission(false);
    resetExerciseState();
    setRepsCount(0);
    setLocalFeedback("Workout Session Terminated.");
    dispatch(setRepCount(0));
    dispatch(setFeedback("Workout Session Terminated."));
  };

  return (
    <div className="w-full bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-4 sm:p-6 transition-all duration-300 shadow-xl">
      <div className="relative aspect-video w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
        {camPermission ? (
          <div className="absolute inset-0 w-full h-full">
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
              className="absolute inset-0 w-full h-full object-cover transform -scale-x-100 pointer-events-none z-10"
            />
          </div>
        ) : (
          <div className="text-center p-6 space-y-2">
            <div className="text-4xl animate-pulse">📷</div>

            <p className="text-slate-400 text-sm font-medium">
              Camera feed deactivated.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-4 sm:mt-6">
        <button
          onClick={handleOnClick}
          disabled={camPermission}
          className="flex-1 py-3.5 sm:py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black text-base sm:text-lg rounded-xl transition-all shadow-md shadow-emerald-500/10 disabled:shadow-none uppercase tracking-wider"
        >
          {camPermission ? "Camera Active" : "Start Workout"}
        </button>

        <button
          onClick={handleStopClick}
          disabled={!camPermission}
          className="flex-1 py-3.5 sm:py-4 bg-red-500/10 hover:bg-red-500/20 disabled:bg-slate-800/40 text-red-400 disabled:text-slate-600 border border-red-500/20 disabled:border-transparent font-black text-base sm:text-lg rounded-xl transition-all uppercase tracking-wider"
        >
          Stop Workout
        </button>
      </div>
    </div>
  );
}

export default WebcamFeed;