import React, { useState, useRef, useEffect } from 'react';
import * as poseDetection from '@tensorflow-models/pose-detection';

const ExerciseTracker = ({ 
  exercise, 
  onExerciseComplete, 
  onRepComplete,
  currentSet,
  totalSets,
  model
}) => {
  const [repCount, setRepCount] = useState(0);
  const [feedback, setFeedback] = useState('Get ready to start!');
  const [isTracking, setIsTracking] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const repStateRef = useRef('up');
  const restTimerRef = useRef(null);

  // Calculate angle between three points
  const calculateAngle = (p1, p2, p3) => {
    const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - 
                    Math.atan2(p1.y - p2.y, p1.x - p2.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) angle = 360 - angle;
    return angle;
  };

  // Draw skeleton on canvas
  const drawKeypoints = (keypoints, canvas) => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    const connections = [
      [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
      [5, 11], [6, 12], [11, 12],
      [11, 13], [13, 15], [12, 14], [14, 16]
    ];

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;

    connections.forEach(([i, j]) => {
      const kp1 = keypoints[i];
      const kp2 = keypoints[j];
      if (kp1.score > 0.3 && kp2.score > 0.3) {
        ctx.beginPath();
        ctx.moveTo(kp1.x, kp1.y);
        ctx.lineTo(kp2.x, kp2.y);
        ctx.stroke();
      }
    });

    // Draw keypoints
    keypoints.forEach(keypoint => {
      if (keypoint.score > 0.3) {
        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 6, 0, 2 * Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#001a0f';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  };

  // Analyze pose for current exercise
  const analyzePose = (keypoints) => {
    const kp = keypoints;
    const exerciseName = exercise.name.toLowerCase();

    if (exerciseName.includes('push') || exerciseName === 'push-ups') {
      analyzePushups(kp);
    } else if (exerciseName.includes('squat')) {
      analyzeSquats(kp);
    } else if (exerciseName.includes('plank')) {
      analyzePlank(kp);
    } else if (exerciseName.includes('jack')) {
      analyzeJumpingJacks(kp);
    }
  };

  const analyzePushups = (kp) => {
    const leftShoulder = kp[5];
    const leftElbow = kp[7];
    const leftWrist = kp[9];
    const rightShoulder = kp[6];
    const rightElbow = kp[8];
    const rightWrist = kp[10];

    if (leftElbow.score > 0.3 && rightElbow.score > 0.3) {
      const leftAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
      const rightAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
      const avgAngle = (leftAngle + rightAngle) / 2;

      if (avgAngle < 90 && repStateRef.current === 'up') {
        repStateRef.current = 'down';
        setFeedback('✓ Good! Push back up');
      } else if (avgAngle > 160 && repStateRef.current === 'down') {
        repStateRef.current = 'up';
        const newCount = repCount + 1;
        setRepCount(newCount);
        onRepComplete(newCount);
        setFeedback(`💪 Rep ${newCount}! ${exercise.reps - newCount} to go`);
        
        if (newCount >= exercise.reps) {
          completeSet();
        }
      } else if (repStateRef.current === 'up' && avgAngle < 160 && avgAngle > 90) {
        setFeedback('⬇️ Lower your body');
      }

      if (avgAngle < 70) {
        setFeedback('⚠️ Too low - maintain control');
      }
    }
  };

  const analyzeSquats = (kp) => {
    const leftHip = kp[11];
    const leftKnee = kp[13];
    const leftAnkle = kp[15];
    const rightHip = kp[12];
    const rightKnee = kp[14];
    const rightAnkle = kp[16];

    if (leftKnee.score > 0.3 && rightKnee.score > 0.3) {
      const leftAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
      const rightAngle = calculateAngle(rightHip, rightKnee, rightAnkle);
      const avgAngle = (leftAngle + rightAngle) / 2;

      if (avgAngle < 100 && repStateRef.current === 'up') {
        repStateRef.current = 'down';
        setFeedback('✓ Good depth! Stand up');
      } else if (avgAngle > 160 && repStateRef.current === 'down') {
        repStateRef.current = 'up';
        const newCount = repCount + 1;
        setRepCount(newCount);
        onRepComplete(newCount);
        setFeedback(`💪 Rep ${newCount}! ${exercise.reps - newCount} to go`);
        
        if (newCount >= exercise.reps) {
          completeSet();
        }
      } else if (repStateRef.current === 'up' && avgAngle < 160 && avgAngle > 100) {
        setFeedback('⬇️ Squat deeper');
      }

      if (avgAngle < 80) {
        setFeedback('⚠️ Very deep - watch your knees');
      }
    }
  };

  const analyzePlank = (kp) => {
    const leftShoulder = kp[5];
    const leftHip = kp[11];
    const leftAnkle = kp[15];

    if (leftShoulder.score > 0.3 && leftHip.score > 0.3 && leftAnkle.score > 0.3) {
      const bodyAngle = calculateAngle(leftShoulder, leftHip, leftAnkle);
      
      if (bodyAngle > 160 && bodyAngle < 200) {
        setFeedback('✓ Perfect form! Hold steady');
      } else if (bodyAngle < 160) {
        setFeedback('⚠️ Hips sagging - engage core!');
      } else {
        setFeedback('⚠️ Hips too high - lower slightly');
      }
    }
  };

  const analyzeJumpingJacks = (kp) => {
    const leftWrist = kp[9];
    const leftShoulder = kp[5];
    const leftAnkle = kp[15];
    const rightAnkle = kp[16];

    if (leftWrist.score > 0.3 && leftShoulder.score > 0.3) {
      const armHeight = leftShoulder.y - leftWrist.y;
      const feetDistance = Math.abs(leftAnkle.x - rightAnkle.x);

      if (armHeight > 100 && feetDistance > 100 && repStateRef.current === 'down') {
        repStateRef.current = 'up';
        setFeedback('✓ Arms up, legs apart!');
      } else if (armHeight < 50 && feetDistance < 50 && repStateRef.current === 'up') {
        repStateRef.current = 'down';
        const newCount = repCount + 1;
        setRepCount(newCount);
        onRepComplete(newCount);
        setFeedback(`💪 Rep ${newCount}! ${exercise.reps - newCount} to go`);
        
        if (newCount >= exercise.reps) {
          completeSet();
        }
      }
    }
  };

  const completeSet = () => {
    setIsTracking(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    if (currentSet < totalSets) {
      // Start rest timer
      setTimeRemaining(exercise.rest || 60);
      setFeedback(`Set ${currentSet} complete! Rest for ${exercise.rest || 60} seconds`);
    } else {
      // Exercise complete
      setFeedback('🎉 Exercise Complete!');
      setTimeout(() => {
        onExerciseComplete();
      }, 2000);
    }
  };

  // Rest timer countdown
  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0 && !isPaused) {
      restTimerRef.current = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setTimeRemaining(null);
      setFeedback('Rest complete! Get ready for next set');
    }

    return () => {
      if (restTimerRef.current) {
        clearTimeout(restTimerRef.current);
      }
    };
  }, [timeRemaining, isPaused]);

  // Detection loop
  const detectPose = async () => {
    if (!model || !videoRef.current || !canvasRef.current || !isTracking) return;

    try {
      const poses = await model.estimatePoses(videoRef.current);
      if (poses.length > 0) {
        const keypoints = poses[0].keypoints;
        drawKeypoints(keypoints, canvasRef.current);
        analyzePose(keypoints);
      }
    } catch (error) {
      console.error('Detection error:', error);
    }

    animationRef.current = requestAnimationFrame(detectPose);
  };

  useEffect(() => {
    if (isTracking) {
      detectPose();
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isTracking, model]);

  const handleStartSet = () => {
    setRepCount(0);
    repStateRef.current = 'up';
    setIsTracking(true);
    setFeedback('Start your exercise!');
  };

  const handlePauseResume = () => {
    setIsPaused(!isPaused);
  };

  const handleSkipRest = () => {
    setTimeRemaining(null);
    setFeedback('Rest skipped! Get ready for next set');
  };

  return (
    <div className="space-y-4">
      {/* Video Feed */}
      <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-emerald-900/30">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          onLoadedMetadata={() => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
          }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover"
        />
        
        {/* Overlay Stats */}
        <div className="absolute top-4 left-4 right-4">
          <div className="flex justify-between items-start">
            <div className="bg-slate-950/80 backdrop-blur-sm px-4 py-3 rounded-xl border border-emerald-500/30">
              <p className="text-emerald-400 font-bold text-xs mb-1">REP COUNT</p>
              <p className="text-white font-black text-4xl">{repCount}/{exercise.reps}</p>
            </div>
            
            <div className="bg-slate-950/80 backdrop-blur-sm px-4 py-3 rounded-xl border border-emerald-500/30">
              <p className="text-emerald-400 font-bold text-xs mb-1">SET</p>
              <p className="text-white font-black text-4xl">{currentSet}/{totalSets}</p>
            </div>
          </div>
        </div>

        {/* Rest Timer */}
        {timeRemaining !== null && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center">
              <p className="text-white text-2xl font-bold mb-4">Rest Time</p>
              <div className="relative w-32 h-32 mb-6">
                <svg className="transform -rotate-90 w-32 h-32">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-slate-700"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 56}
                    strokeDashoffset={2 * Math.PI * 56 * (1 - timeRemaining / (exercise.rest || 60))}
                    className="text-emerald-400 transition-all duration-1000"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-5xl font-black text-white">{timeRemaining}</span>
                </div>
              </div>
              <button
                onClick={handleSkipRest}
                className="px-6 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg font-bold transition-all border border-emerald-500/30"
              >
                Skip Rest
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Feedback */}
      <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
        <p className="text-white font-semibold text-lg text-center">{feedback}</p>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!isTracking && timeRemaining === null && repCount < exercise.reps && (
          <button
            onClick={handleStartSet}
            className="flex-1 py-3 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/30"
          >
            Start Set {currentSet}
          </button>
        )}
        
        {isTracking && (
          <button
            onClick={handlePauseResume}
            className="flex-1 py-3 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 font-bold rounded-xl transition-all border border-yellow-500/30"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ExerciseTracker;
