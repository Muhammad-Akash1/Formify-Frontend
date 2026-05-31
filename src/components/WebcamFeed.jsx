import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import * as posedetection from "@tensorflow-models/pose-detection";
import { checkPushup, checkSquat, checkPlank, checkJumpingJack } from "../utils/ExerciseLogic.jsx";
import { useSelector, useDispatch } from "react-redux";
import { setFeedback } from "../store/feedback.js";
import { setRepCount } from "../store/repCounter.js";

function WebcamFeed() {
  const selectedExercise = useSelector((state) => state.exercise.status);
  const dispatch = useDispatch();
  
  const [camPermission, setCamPermission] = useState(false);
  const [repsCount, setRepsCount] = useState(0);
  const [feedback, setLocalFeedback] = useState("Loading camera and AI model...");
  
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectorRef = useRef(null);
  const state = useRef({ position: "up" });

  // 1. Initialize TensorFlow & Pose Model once on component mount
  useEffect(() => {
    const init = async () => {
      try {
        await tf.setBackend("webgl");
        await tf.ready();

        const detector = await posedetection.createDetector(
          posedetection.SupportedModels.MoveNet,
          { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
        );

        detectorRef.current = detector;
        dispatch(setFeedback("Select an exercise and start workout!"));
      } catch (err) {
        console.error("TensorFlow initialization failed:", err);
        dispatch(setFeedback("Failed to load AI model. Please reload."));
      }
    };
    init();
  }, [dispatch]);

  // 2. Control processing loop intervals bound to active exercise mutations
  useEffect(() => {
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

        if (selectedExercise === "Push-ups") {
          const result = checkPushup(keypoints, state.current);
          setLocalFeedback(result.feedback);
          dispatch(setRepCount(result.count));
          dispatch(setFeedback(result.feedback));
          setRepsCount(result.count);
        } else if (selectedExercise === "Squats") {
          const result = checkSquat(keypoints, state.current);
          setLocalFeedback(result.feedback);
          dispatch(setRepCount(result.count));
          dispatch(setFeedback(result.feedback));
          setRepsCount(result.count);
        } else if (selectedExercise === "Plank Hold") {
          const result = checkPlank(keypoints);
          setLocalFeedback(result.feedback);
          // dispatch(setRepCount(result.count));
          dispatch(setFeedback(result.feedback));
          // setRepsCount(result.count);
        } else if (selectedExercise === "Jumping Jacks") {
          const result = checkJumpingJack(keypoints, state.current);
          setLocalFeedback(result.feedback);
          dispatch(setRepCount(result.count));
          dispatch(setFeedback(result.feedback));
          setRepsCount(result.count);
        }
      }
    }
  };

  // 3. Mirror canvas rendering with responsive scale factor calculations
  const drawCanvas = (keypoints, video) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    
    // Grab rendering dimensions of client viewport display element
    const displayWidth = video.clientWidth;
    const displayHeight = video.clientHeight;

    // Match coordinate matrix sizing exactly to live responsive element bounds
    canvasRef.current.width = displayWidth;
    canvasRef.current.height = displayHeight;
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    // Calculate dynamic coordinates mapping from internal buffer to visual sizing
    const scaleX = displayWidth / video.videoWidth;
    const scaleY = displayHeight / video.videoHeight;

    keypoints.forEach((p) => {
      if (p && p.score > 0.4) {
        // Map native model dimensions to local fluid design scales
        const x = p.x * scaleX;
        const y = p.y * scaleY;
        
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = "#10b981"; // Emerald-500 matching theme color palette
        ctx.fill();
      }
    });
  };

  const handleOnClick = async () => {
    setCamPermission(true);
    if (!detectorRef.current) {
      await tf.setBackend("webgl");
      await tf.ready();

      const detector = await posedetection.createDetector(
        posedetection.SupportedModels.MoveNet,
        { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
      );
      detectorRef.current = detector;
      dispatch(setFeedback("✅ Model loaded, start exercising!"));
    }
  };

  const handleStopClick = () => {
    setCamPermission(false);
    dispatch(setFeedback("Workout Session Terminated."));
    dispatch(setRepCount(0));
  };

  return (
    <div className="w-full bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-4 sm:p-6 transition-all duration-300 shadow-xl">
      
      {/* Aspect Ratio Box holding the absolute layered media elements stacked on top of each other */}
      <div className="relative aspect-video w-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
        {camPermission ? (
          <div className="absolute inset-0 w-full h-full">
            <Webcam
              ref={webcamRef}
              audio={false}
              videoConstraints={{ facingMode: "user" }}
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
            <p className="text-slate-400 text-sm font-medium">Camera feed deactivated.</p>
          </div>
        )}
      </div>

      {/* Button layout containing stacked layouts on mobile and side-by-side grids on wider screens */}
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











// import React, { useRef, useState, useEffect } from "react";
// import Webcam from "react-webcam";
// import * as tf from "@tensorflow/tfjs";
// import "@tensorflow/tfjs-backend-webgl";
// import * as posedetection from "@tensorflow-models/pose-detection";
// import { checkPushup, checkSquat, checkPlank } from "../utils/ExerciseLogic.jsx";
// import { useSelector, useDispatch } from "react-redux";
// import { setFeedback } from "../store/feedback.js";
// import { setRepCount } from "../store/repCounter.js";

// function WebcamFeed() {
//   const selectedExercise = useSelector((state) => state.exercise.status);
//   const dispatch = useDispatch();
//   const [camPermission, setCamPermission] = useState(false);
//   const webcamRef = useRef(null);
//   const canvasRef = useRef(null);
//   const [repsCount, setRepsCount] = useState(0);
//   const [feedback, setfeedback] = useState("Loading camera and AI model...");
//   const detectorRef = useRef(null);
//   const state = useRef({ position: "up" });

//   // useEffect(() => {
//   //   dispatch(setFeedback(`${feedback}, ${Date.now()}`));
//   //   console.log(feedback);
//   // }, [feedback]);

//   useEffect(() => {
//     const init = async () => {
//       await tf.setBackend("webgl");
//       await tf.ready();

//       const detector = await posedetection.createDetector(
//         posedetection.SupportedModels.MoveNet,
//         { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
//       );

//       detectorRef.current = detector;
//       // setFeedback("✅ Model loaded, start exercising!");
//       dispatch(setFeedback("Select an exercise and start workout!"));
//       // dispatch(setFeedback(`${feedback}, ${Date.now()}`));
//       // console.log(feedback);
//     };
//     init();
//   }, []);

//   useEffect(() => {
//     // handleOnClick();
//     const interval = setInterval(() => {
//       detectPose();
//     }, 100);
//     return () => clearInterval(interval);
//   }, [selectedExercise]);

//   const detectPose = async () => {
//       //  console.log("Selected exercise:", selectedExercise);
//     if (
//       webcamRef.current &&
//       webcamRef.current.video.readyState === 4 &&
//       detectorRef.current
//     ) {
//       const video = webcamRef.current.video;
//       const poses = await detectorRef.current.estimatePoses(video);

//       if (poses.length > 0) {
//         const keypoints = poses[0].keypoints;
//         drawCanvas(keypoints, video);

//         if (selectedExercise === "Push-ups") {
//           const result = checkPushup(keypoints, state.current);
//           setFeedback(result.feedback);
//           console.log(result.feedback);
//           // ========================================== Working here ==================
//           dispatch(setRepCount(result.count)); // ====================================================
//           dispatch(setFeedback(result.feedback));
//           console.log(result.feedback);
//           // console.log("Caloreis" , result.calories);
//           // console.log("Form Score", result.formScore);
//           setRepsCount(result.count);
//         } else if (selectedExercise === "Squats") {
//           const result = checkSquat(keypoints, state.current);
//           // setFeedback(result.feedback);
//           dispatch(setFeedback(result.feedback));
//           setRepsCount(result.count);
//         } else if (selectedExercise === "Plank Hold") {
//           const result = checkPlank(keypoints);
//           // setFeedback(result.feedback);
//           dispatch(setFeedback(result.feedback));
//         }
//       }
//     }
//   };

//   const drawCanvas = (keypoints, video) => {
//     const ctx = canvasRef.current.getContext("2d");
//     canvasRef.current.width = video.videoWidth;
//     canvasRef.current.height = video.videoHeight;
//     ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

//     // Scale keypoints to video size
//     const scaleX = canvasRef.current.width / video.videoWidth;
//     const scaleY = canvasRef.current.height / video.videoHeight;

//     keypoints.forEach((p) => {
//       if (p && p.score > 0.4) {
//         const x = p.x * scaleX;
//         const y = p.y * scaleY;
//         ctx.beginPath();
//         ctx.arc(x, y, 6, 0, 2 * Math.PI);
//         ctx.fillStyle = "red";
//         ctx.fill();
//       }
//     });
//   };

//   const handleOnClick = () => {
//     setCamPermission(true);
//     const init = async () => {
//       await tf.setBackend("webgl");
//       await tf.ready();

//       const detector = await posedetection.createDetector(
//         posedetection.SupportedModels.MoveNet,
//         { modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING },
//       );

//       detectorRef.current = detector;
//       // setFeedback("✅ Model loaded, start exercising!");
//       dispatch(setFeedback("✅ Model loaded, start exercising!"));
//     };
//     init();
//   };

//   const handleStopClick = () => {
//     setCamPermission(false);
//     dispatch(setFeedback("Workout Session Terminated."));
//     dispatch(setRepCount(0));
//   }

//   return (
//     <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 w-2xl absolute left-2/5">
//       <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden">
//         {camPermission && (
//           <div className="absolute inset-0 flex items-center justify-center">
//             <Webcam
//               ref={webcamRef}
//               width={640}
//               height={480}
//               videoConstraints={{ facingMode: "user" }}
//               style={{ position: "absolute", top: 0, right: 0 }}
//             />
//             <canvas
//               ref={canvasRef}
//               style={{ position: "absolute", top: 0, right: 0 }}
//             />
//           </div>
//         )}
//       </div>
//       <div className="flex gap-4 mt-6">
//         <button
//           onClick={handleOnClick}
//           className="flex-1 py-4 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-slate-700 disabled:to-slate-700 text-slate-950 disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-emerald-500/30 disabled:shadow-none"
//         >
//           START WORKOUT
//         </button>
//         <button
//          onClick={handleStopClick}
//          className="flex-1 py-4 bg-red-500 hover:bg-red-600 disabled:bg-slate-700 text-white disabled:text-slate-500 font-black text-lg rounded-xl transition-all shadow-lg shadow-red-500/30 disabled:shadow-none">
//           STOP WORKOUT
//         </button>
//       </div>
//     </div>
//   );
// }

// export default WebcamFeed;
