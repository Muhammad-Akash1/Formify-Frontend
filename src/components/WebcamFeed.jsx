import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import * as posedetection from "@tensorflow-models/pose-detection";
import { checkPushup, checkSquat, checkPlank } from "../utils/ExerciseLogic.jsx";
import { useSelector } from "react-redux";

function WebcamFeed() {
  const selectedExercise = useSelector((state) => state.exercise.status);
  const [camPermission, setCamPermission] = useState(false);
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState("Loading camera and AI model...");
  const detectorRef = useRef(null);
  const state = useRef({ position: "up" });

  // useEffect(() => {
  //   const init = async () => {
  //     await tf.setBackend("webgl");
  //     await tf.ready();

  //     const detector = await posedetection.createDetector(
  //       posedetection.SupportedModels.MoveNet,
  //       { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
  //     );

  //     detectorRef.current = detector;
  //     setFeedback("✅ Model loaded, start exercising!");
  //   };
  //   init();
  // }, []);

  useEffect(() => {
    // handleOnClick();
    const interval = setInterval(() => {
      detectPose();
    }, 100);
    return () => clearInterval(interval);
  }, [selectedExercise]);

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

        if (exercise === "pushup") {
          const result = checkPushup(keypoints, state.current);
          setFeedback(result.feedback);
          setRepCount(result.count);
        } else if (exercise === "squat") {
          const result = checkSquat(keypoints, state.current);
          setFeedback(result.feedback);
          setRepCount(result.count);
        } else if (exercise === "plank") {
          const result = checkPlank(keypoints);
          setFeedback(result.feedback);
        }
      }
    }
  };

  const drawCanvas = (keypoints, video) => {
    const ctx = canvasRef.current.getContext("2d");
    canvasRef.current.width = video.videoWidth;
    canvasRef.current.height = video.videoHeight;
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Scale keypoints to video size
    const scaleX = canvasRef.current.width / video.videoWidth;
    const scaleY = canvasRef.current.height / video.videoHeight;

    keypoints.forEach((p) => {
      if (p && p.score > 0.4) {
        const x = p.x * scaleX;
        const y = p.y * scaleY;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = "red";
        ctx.fill();
      }
    });
  };

  const handleOnClick = () => {
    setCamPermission(true);
    const init = async () => {
      await tf.setBackend("webgl");
      await tf.ready();

      const detector = await posedetection.createDetector(
        posedetection.SupportedModels.MoveNet,
        { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING },
      );

      detectorRef.current = detector;
      setFeedback("✅ Model loaded, start exercising!");
    };
    init();
  };

  const handleStopClick = () => {
    setCamPermission(false);
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 w-2xl absolute left-2/5">
      <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden">
        {camPermission && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Webcam
              ref={webcamRef}
              width={640}
              height={480}
              videoConstraints={{ facingMode: "user" }}
              style={{ position: "absolute", top: 0, right: 0 }}
            />
            <canvas
              ref={canvasRef}
              style={{ position: "absolute", top: 0, right: 0 }}
            />
          </div>
        )}
      </div>
      <div className="flex gap-4 mt-6">
        <button
          onClick={handleOnClick}
          className="flex-1 py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none"
        >
          START WORKOUT
        </button>
        <button
         onClick={handleStopClick}
         className="flex-1 py-4 bg-red-500 hover:bg-red-600 disabled:bg-slate-700 text-white disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-red-500/30 disabled:shadow-none">
          STOP WORKOUT
        </button>
      </div>
    </div>
  );
}

export default WebcamFeed;
