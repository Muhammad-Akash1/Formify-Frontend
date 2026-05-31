function getAngle(a, b, c) {
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };

  const dot = ab.x * cb.x + ab.y * cb.y;
  const magAB = Math.sqrt(ab.x ** 2 + ab.y ** 2);
  const magCB = Math.sqrt(cb.x ** 2 + cb.y ** 2);

  let angle = Math.acos(dot / (magAB * magCB));
  return (angle * 180) / Math.PI;
}

export function checkPushup(keypoints, state) {
  const shoulder = keypoints[5];
  const elbow = keypoints[7];
  const wrist = keypoints[9];
  const hip = keypoints[11];
  const knee = keypoints[13];
  const ankle = keypoints[15];

  let feedback = state.feedback || "";
  let count = state.count || 0;
  let lastRepTime = state.lastRepTime || 0;
  let position = state.position || "up";

  let pushupStarted = state.pushupStarted || false;
  let pushupStartTime = state.pushupStartTime || 0;

  const now = Date.now();

  // ---------------- ANGLES ----------------
  const elbowAngle = getAngle(shoulder, elbow, wrist);
  const backAngle = getAngle(shoulder, hip, knee);
  const legAngle = getAngle(hip, knee, ankle);

  // ---------------- BODY ORIENTATION ----------------
  const torsoAngle = Math.abs(
    Math.atan2(hip.y - shoulder.y, hip.x - shoulder.x) * (180 / Math.PI),
  );

  const isHorizontal = torsoAngle < 30 || torsoAngle > 150;

  // Wrist must stay under elbow
  const wristBelowElbow = wrist.y > elbow.y + 10;

  // Time between reps
  const MIN_REP_INTERVAL = 700;

  // =====================================================
  // RESET IF USER STANDS UP / LEAVES PUSHUP POSITION
  // =====================================================
  if (!isHorizontal) {
    pushupStarted = false;
    pushupStartTime = 0;
    position = "up";

    feedback = "⚠ Please get into pushup position";

    state.pushupStarted = pushupStarted;
    state.pushupStartTime = pushupStartTime;
    state.position = position;
    state.feedback = feedback;

    return { count, feedback };
  }

  // =====================================================
  // WAIT 1 SECOND BEFORE STARTING
  // =====================================================
  if (!pushupStarted) {
    if (pushupStartTime === 0) {
      pushupStartTime = now;
    }

    if (now - pushupStartTime > 1000) {
      pushupStarted = true;
      feedback = "✅ Pushup position detected. Start now!";
    } else {
      feedback = "⌛ Hold position to start pushups...";
    }

    state.pushupStarted = pushupStarted;
    state.pushupStartTime = pushupStartTime;
    state.feedback = feedback;

    return { count, feedback };
  }

  // =====================================================
  // FORM CHECKS
  // =====================================================
  if (backAngle < 150) {
    feedback = "⚠ Keep your back straight!";
  } else if (legAngle < 160) {
    feedback = "⚠ Straighten your legs!";
  } else if (elbowAngle > 100 && elbowAngle < 140 && position !== "down") {
    feedback = "⚠ Bend elbows more!";
  }

  // =====================================================
  // PUSHUP DOWN POSITION
  // =====================================================
  if (elbowAngle < 90 && wristBelowElbow && position !== "down") {
    position = "down";
    feedback = "⬇ Lower your body";
  }

  // =====================================================
  // COUNT REP WHEN COMING BACK UP
  // =====================================================
  if (
    elbowAngle > 160 &&
    wristBelowElbow &&
    position === "down" &&
    now - lastRepTime > MIN_REP_INTERVAL
  ) {
    position = "up";
    count++;
    lastRepTime = now;

    feedback = `✅ Pushup Rep Count: ${count}`;
  }

  // =====================================================
  // SAVE STATE
  // =====================================================
  state.count = count;
  state.feedback = feedback;
  state.position = position;
  state.lastRepTime = lastRepTime;
  state.pushupStarted = pushupStarted;
  state.pushupStartTime = pushupStartTime;

  return { count, feedback };
}

export function checkSquat(keypoints, state) {
  // ============================================
  // LEFT SIDE KEYPOINTS
  // ============================================
  const shoulder = keypoints[5];

  const hip = keypoints[11];
  const knee = keypoints[13];
  const ankle = keypoints[15];

  // ============================================
  // CONFIDENCE CHECK
  // ============================================
  const minConfidence = 0.4;

  const requiredPoints = [shoulder, hip, knee, ankle];

  const lowConfidence = requiredPoints.some(
    (p) => !p || p.score < minConfidence,
  );

  if (lowConfidence) {
    return {
      count: state.count || 0,
      feedback: "⚠ Full body not detected properly",
    };
  }

  // ============================================
  // STATE VARIABLES
  // ============================================
  let feedback = state.feedback || "";
  let count = state.count || 0;

  let position = state.position || "up";

  let squatStarted = state.squatStarted || false;
  let squatStartTime = state.squatStartTime || 0;

  let lastRepTime = state.lastRepTime || 0;

  let reachedBottom = state.reachedBottom || false;

  let downFrames = state.downFrames || 0;
  let upFrames = state.upFrames || 0;

  let prevKneeAngle = state.prevKneeAngle || 180;

  let formScore = 100;

  const now = Date.now();

  // ============================================
  // ANGLES
  // ============================================
  const kneeAngle = getAngle(hip, knee, ankle);

  const backAngle = getAngle(shoulder, hip, knee);

  // ============================================
  // BODY POSITION CHECK
  // ============================================

  // Standing posture check
  const standingStraight = kneeAngle > 160;

  // Ensure body visible vertically
  const bodyVisible = ankle.y > knee.y && knee.y > hip.y;

  // ============================================
  // RESET IF USER LEAVES FRAME
  // ============================================
  if (!bodyVisible) {
    squatStarted = false;
    squatStartTime = 0;
    position = "up";

    feedback = "⚠ Full body not visible";

    state.squatStarted = squatStarted;
    state.squatStartTime = squatStartTime;
    state.position = position;
    state.feedback = feedback;

    return { count, feedback };
  }

  // ============================================
  // WAIT BEFORE STARTING
  // ============================================
  if (!squatStarted) {
    if (standingStraight) {
      if (squatStartTime === 0) {
        squatStartTime = now;
      }

      if (now - squatStartTime > 1000) {
        squatStarted = true;

        feedback = "✅ Squat position detected. Start now!";
      } else {
        feedback = "⌛ Hold standing position...";
      }
    } else {
      squatStartTime = 0;

      feedback = "⚠ Stand straight to begin";
    }

    state.squatStarted = squatStarted;
    state.squatStartTime = squatStartTime;
    state.feedback = feedback;

    return { count, feedback };
  }

  // ============================================
  // FORM CHECKS
  // ============================================

  // Back posture
  if (backAngle < 140) {
    feedback = "⚠ Keep your chest up!";
    formScore -= 20;
  }

  // Not going low enough
  else if (kneeAngle > 100 && kneeAngle < 140 && position !== "down") {
    feedback = "⚠ Go lower!";
    formScore -= 15;
  }

  // Squatting too deep
  else if (kneeAngle < 60) {
    feedback = "⚠ Too low! Protect your knees";
    formScore -= 10;
  }

  // Knee collapsing inward
  const kneeForward = knee.x - ankle.x;

  if (Math.abs(kneeForward) > 80) {
    feedback = "⚠ Keep knees aligned with feet!";
    formScore -= 15;
  }

  // ============================================
  // MOVEMENT STABILITY
  // ============================================
  const angleDiff = Math.abs(kneeAngle - prevKneeAngle);

  if (angleDiff > 50) {
    feedback = "⚠ Unstable movement!";
    formScore -= 10;
  }

  // ============================================
  // SQUAT DOWN DETECTION
  // ============================================
  if (kneeAngle < 90) {
    downFrames++;
  } else {
    downFrames = 0;
  }

  if (downFrames > 3) {
    position = "down";

    reachedBottom = true;

    feedback = "⬇ Squat position detected";
  }

  // ============================================
  // SQUAT UP DETECTION
  // ============================================
  if (kneeAngle > 165) {
    upFrames++;
  } else {
    upFrames = 0;
  }

  // ============================================
  // REP COUNTING
  // ============================================
  const MIN_REP_INTERVAL = 800;

  if (
    upFrames > 3 &&
    position === "down" &&
    reachedBottom &&
    now - lastRepTime > MIN_REP_INTERVAL
  ) {
    position = "up";

    count++;

    reachedBottom = false;

    // Speed analysis
    const repDuration = now - lastRepTime;

    lastRepTime = now;

    if (repDuration < 600) {
      feedback = "⚠ Too fast!";
    } else if (repDuration > 5000) {
      feedback = "⚠ Move with control!";
    } else {
      feedback = `✅ Squat Rep Count: ${count}`;
    }

    // Optional voice feedback
    // speechSynthesis.speak(
    //   new SpeechSynthesisUtterance(
    //     `Squat ${count}`
    //   )
    // );
  }

  // ============================================
  // CALORIES
  // ============================================
  const calories = (count * 0.32).toFixed(1);

  // ============================================
  // SAVE STATE
  // ============================================
  state.feedback = feedback;
  state.count = count;

  state.position = position;

  state.squatStarted = squatStarted;
  state.squatStartTime = squatStartTime;

  state.lastRepTime = lastRepTime;

  state.reachedBottom = reachedBottom;

  state.downFrames = downFrames;
  state.upFrames = upFrames;

  state.prevKneeAngle = kneeAngle;

  state.formScore = formScore;

  // ============================================
  // RETURN
  // ============================================
  return {
    count,
    feedback,
  };
}

export function checkPlank(keypoints, state) {
  // ============================================
  // LEFT SIDE KEYPOINTS
  // ============================================
  const nose = keypoints[0];

  const shoulder = keypoints[5];
  const elbow = keypoints[7];
  const wrist = keypoints[9];

  const hip = keypoints[11];
  const knee = keypoints[13];
  const ankle = keypoints[15];

  // ============================================
  // CONFIDENCE CHECK
  // ============================================
  const minConfidence = 0.4;

  const requiredPoints = [shoulder, elbow, wrist, hip, knee, ankle];

  const lowConfidence = requiredPoints.some(
    (p) => !p || p.score < minConfidence,
  );

  if (lowConfidence) {
    return {
      holdTime: state.holdTime || 0,
      feedback: "⚠ Full body not detected properly",
    };
  }

  // ============================================
  // STATE VARIABLES
  // ============================================
  let feedback = state.feedback || "";

  let plankStarted = state.plankStarted || false;

  let plankStartTime = state.plankStartTime || 0;

  let holdTime = state.holdTime || 0;

  let formScore = 100;

  const now = Date.now();

  // ============================================
  // ANGLES
  // ============================================
  const backAngle = getAngle(shoulder, hip, ankle);

  const legAngle = getAngle(hip, knee, ankle);

  const elbowAngle = getAngle(shoulder, elbow, wrist);

  // ============================================
  // BODY ORIENTATION
  // ============================================
  const torsoAngle = Math.abs(
    Math.atan2(hip.y - shoulder.y, hip.x - shoulder.x) * (180 / Math.PI),
  );

  const isHorizontal = torsoAngle < 30 || torsoAngle > 150;

  // ============================================
  // RESET IF USER STANDS UP
  // ============================================
  if (!isHorizontal) {
    plankStarted = false;
    plankStartTime = 0;

    feedback = "⚠ Please get into plank position";

    state.plankStarted = plankStarted;
    state.plankStartTime = plankStartTime;
    state.feedback = feedback;

    return {
      holdTime,
      feedback,
    };
  }

  // ============================================
  // PROPER START POSITION
  // ============================================
  const properStartPose = backAngle > 160 && legAngle > 160;

  if (!plankStarted) {
    if (properStartPose) {
      if (plankStartTime === 0) {
        plankStartTime = now;
      }

      if (now - plankStartTime > 1000) {
        plankStarted = true;

        feedback = "✅ Plank position detected!";
      } else {
        feedback = "⌛ Hold still to begin plank...";
      }
    } else {
      plankStartTime = 0;

      feedback = "⚠ Get into correct plank posture";
    }

    state.plankStarted = plankStarted;
    state.plankStartTime = plankStartTime;
    state.feedback = feedback;

    return {
      holdTime,
      feedback,
    };
  }

  // ============================================
  // FORM CHECKS
  // ============================================

  // Hips too low
  if (backAngle < 160) {
    feedback = "⚠ Hips too low!";
    formScore -= 20;
  }

  // Hips too high
  else if (backAngle > 190) {
    feedback = "⚠ Hips too high!";
    formScore -= 20;
  }

  // Legs bent
  else if (legAngle < 160) {
    feedback = "⚠ Straighten your legs!";
    formScore -= 15;
  }

  // Neck posture
  else {
    const neckDiff = Math.abs(nose.y - shoulder.y);

    if (neckDiff > 80) {
      feedback = "⚠ Keep your neck neutral!";
      formScore -= 10;
    }
  }

  // Elbow alignment
  if (elbowAngle < 70) {
    feedback = "⚠ Adjust elbow position!";
    formScore -= 10;
  }

  // Hip sag detection
  if (hip.y > shoulder.y + 60) {
    feedback = "⚠ Don't drop your hips!";
    formScore -= 15;
  }

  // Hips too high
  if (hip.y < shoulder.y - 40) {
    feedback = "⚠ Lower your hips slightly!";
    formScore -= 15;
  }

  // ============================================
  // HOLD TIMER
  // ============================================
  holdTime = Math.floor((now - plankStartTime) / 1000);

  // ============================================
  // PERFORMANCE FEEDBACK
  // ============================================
  if (formScore >= 90 && holdTime > 5) {
    feedback = `🔥 Excellent plank! Hold Time: ${holdTime}s`;
  }

  // ============================================
  // CALORIES
  // ============================================
  const calories = (holdTime * 0.15).toFixed(1);

  // ============================================
  // SAVE STATE
  // ============================================
  state.feedback = feedback;

  state.plankStarted = plankStarted;

  state.plankStartTime = plankStartTime;

  state.holdTime = holdTime;

  state.formScore = formScore;

  // ============================================
  // RETURN
  // ============================================
  return {
    holdTime,
    feedback,
  };
}

export function checkJumpingJack(keypoints, state) {
  // ============================================
  // LEFT SIDE KEYPOINTS
  // ============================================
  const nose = keypoints[0];

  const shoulder = keypoints[5];
  const elbow = keypoints[7];
  const wrist = keypoints[9];

  const hip = keypoints[11];
  const knee = keypoints[13];
  const ankle = keypoints[15];

  // ============================================
  // CONFIDENCE CHECK
  // ============================================
  const minConfidence = 0.4;

  const requiredPoints = [shoulder, elbow, wrist, hip, knee, ankle];

  const lowConfidence = requiredPoints.some(
    (p) => !p || p.score < minConfidence,
  );

  if (lowConfidence) {
    return {
      count: state.count || 0,
      feedback: "⚠ Full body not detected properly",
    };
  }

  // ============================================
  // STATE VARIABLES
  // ============================================
  let feedback = state.feedback || "";
  let count = state.count || 0;

  let position = state.position || "closed";

  let jumpingStarted = state.jumpingStarted || false;

  let jumpingStartTime = state.jumpingStartTime || 0;

  let lastRepTime = state.lastRepTime || 0;

  let openFrames = state.openFrames || 0;

  let closedFrames = state.closedFrames || 0;

  let formScore = 100;

  const now = Date.now();

  // ============================================
  // ANGLES
  // ============================================
  const elbowAngle = getAngle(shoulder, elbow, wrist);

  const legAngle = getAngle(hip, knee, ankle);

  // ============================================
  // DISTANCES
  // ============================================

  // Arm height
  const armRaised = wrist.y < shoulder.y - 40;

  // Leg spread
  const legSpread = Math.abs(ankle.x - hip.x);

  // Standing posture
  const standingStraight = legAngle > 160;

  // ============================================
  // BODY VISIBILITY
  // ============================================
  const bodyVisible = ankle.y > knee.y && knee.y > hip.y;

  if (!bodyVisible) {
    jumpingStarted = false;
    jumpingStartTime = 0;

    feedback = "⚠ Full body not visible";

    state.jumpingStarted = jumpingStarted;

    state.jumpingStartTime = jumpingStartTime;

    state.feedback = feedback;

    return {
      count,
      feedback,
    };
  }

  // ============================================
  // WAIT BEFORE STARTING
  // ============================================
  if (!jumpingStarted) {
    if (standingStraight) {
      if (jumpingStartTime === 0) {
        jumpingStartTime = now;
      }

      if (now - jumpingStartTime > 1000) {
        jumpingStarted = true;

        feedback = "✅ Ready for jumping jacks!";
      } else {
        feedback = "⌛ Stand straight to begin...";
      }
    } else {
      jumpingStartTime = 0;

      feedback = "⚠ Stand properly";
    }

    state.jumpingStarted = jumpingStarted;

    state.jumpingStartTime = jumpingStartTime;

    state.feedback = feedback;

    return {
      count,
      feedback,
    };
  }

  // ============================================
  // FORM CHECKS
  // ============================================

  // Arms not high enough
  if (wrist.y > shoulder.y && position === "open") {
    feedback = "⚠ Raise your arms higher!";
    formScore -= 15;
  }

  // Legs not spread enough
  if (legSpread < 120 && position === "open") {
    feedback = "⚠ Spread your legs more!";
    formScore -= 15;
  }

  // Bent arms
  if (elbowAngle < 150) {
    feedback = "⚠ Keep your arms straight!";
    formScore -= 10;
  }

  // Bent legs
  if (legAngle < 150) {
    feedback = "⚠ Keep your legs straight!";
    formScore -= 10;
  }

  // Neck posture
  const neckDiff = Math.abs(nose.y - shoulder.y);

  if (neckDiff > 100) {
    feedback = "⚠ Keep your head straight!";
    formScore -= 10;
  }

  // ============================================
  // OPEN POSITION DETECTION
  // ============================================
  const isOpen = armRaised && legSpread > 140;

  if (isOpen) {
    openFrames++;
  } else {
    openFrames = 0;
  }

  if (openFrames > 2) {
    position = "open";

    feedback = "⬆ Open position detected";
  }

  // ============================================
  // CLOSED POSITION DETECTION
  // ============================================
  const isClosed = wrist.y > shoulder.y && legSpread < 80;

  if (isClosed) {
    closedFrames++;
  } else {
    closedFrames = 0;
  }

  // ============================================
  // REP COUNTING
  // ============================================
  const MIN_REP_INTERVAL = 600;

  if (
    closedFrames > 2 &&
    position === "open" &&
    now - lastRepTime > MIN_REP_INTERVAL
  ) {
    position = "closed";

    count++;

    const repDuration = now - lastRepTime;

    lastRepTime = now;

    // Speed Analysis
    if (repDuration < 400) {
      feedback = "⚠ Too fast!";
    } else if (repDuration > 3000) {
      feedback = "⚠ Jump with more energy!";
    } else {
      feedback = `✅ Jumping Jack Count: ${count}`;
    }

    // Optional voice feedback
    // speechSynthesis.speak(
    //   new SpeechSynthesisUtterance(
    //     `Rep ${count}`
    //   )
    // );
  }

  // ============================================
  // CALORIES
  // ============================================
  const calories = (count * 0.2).toFixed(1);

  // ============================================
  // SAVE STATE
  // ============================================
  state.feedback = feedback;

  state.count = count;

  state.position = position;

  state.jumpingStarted = jumpingStarted;

  state.jumpingStartTime = jumpingStartTime;

  state.lastRepTime = lastRepTime;

  state.openFrames = openFrames;

  state.closedFrames = closedFrames;

  state.formScore = formScore;

  // ============================================
  // RETURN
  // ============================================
  return {
    count,
    feedback,
  };
}
