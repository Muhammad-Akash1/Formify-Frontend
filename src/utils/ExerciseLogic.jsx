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
  const shoulder = keypoints[5]; // left shoulder
  const elbow = keypoints[7];    // left elbow
  const wrist = keypoints[9];    // left wrist
  const hip = keypoints[11];     // left hip
  const knee = keypoints[13];    // left knee
  const ankle = keypoints[15];   // left ankle

  let feedback = state.feedback || "";
  let count = state.count || 0;
  let lastRepTime = state.lastRepTime || 0;
  let position = state.position || "up";
  let pushupStarted = state.pushupStarted || false;
  let pushupStartTime = state.pushupStartTime || 0;

  const now = Date.now();

  // --- Angles ---
  const elbowAngle = getAngle(shoulder, elbow, wrist); // arm
  const backAngle = getAngle(shoulder, hip, knee);     // torso straightness
  const legAngle = getAngle(hip, knee, ankle);         // legs straightness

  // --- Torso orientation check ---
  const torsoAngle = Math.abs(
    Math.atan2(hip.y - shoulder.y, hip.x - shoulder.x) * (180 / Math.PI)
  );
  const isHorizontal = torsoAngle < 30 || torsoAngle > 150;

  // --- Rep constraints ---
  const wristBelowElbow = wrist.y > elbow.y + 10;
  const MIN_REP_INTERVAL = 700;

  // -------------------- START CHECK --------------------
  if (!pushupStarted) {
    if (isHorizontal) {
      if (pushupStartTime === 0) pushupStartTime = now;

      if (now - pushupStartTime > 1000) {
        pushupStarted = true;
        feedback = "✅ Pushup position detected. Start now!";
      } else {
        feedback = "⌛ Hold position to start pushups...";
      }
    } else {
      pushupStartTime = 0;
      feedback = "⚠ Please get into pushup position";
    }

    state.feedback = feedback;
    state.pushupStarted = pushupStarted;
    state.pushupStartTime = pushupStartTime;
    return { count, feedback };
  }

  // -------------------- FORM FEEDBACK --------------------
  if (backAngle < 150) {
    feedback = "⚠ Keep your back straight!";
  } else if (legAngle < 160) {
    feedback = "⚠ Straighten your legs!";
  } else if (elbowAngle > 100 && elbowAngle < 140 && position !== "down") {
    feedback = "⚠ Bend elbows more!";
  }

  // -------------------- PUSHUP LOGIC --------------------
  if (elbowAngle < 90 && wristBelowElbow && position !== "down") {
    position = "down";
    feedback = "⬇ Lower your body";
  }

  if (
    elbowAngle > 160 &&
    position === "down" &&
    wristBelowElbow &&
    now - lastRepTime > MIN_REP_INTERVAL
  ) {
    position = "up";
    count++;
    feedback = "✅ Good pushup rep!";
    lastRepTime = now;
  }

  // -------------------- UPDATE STATE --------------------
  state.count = count;
  state.feedback = feedback;
  state.position = position;
  state.lastRepTime = lastRepTime;
  state.pushupStarted = pushupStarted;
  state.pushupStartTime = pushupStartTime;

  return { count, feedback };
}















export function checkSquat(keypoints, state) {
  const hip = keypoints[11];
  const knee = keypoints[13];
  const ankle = keypoints[15];

  const kneeAngle = getAngle(hip, knee, ankle);
  let feedback = state.feedback || "";
  let count = state.count || 0;

  if (kneeAngle < 100 && state.position !== "down") {
    state.position = "down";
    feedback = "⬇ Go lower!";
  }

  if (kneeAngle > 160 && state.position === "down") {
    state.position = "up";
    count++;
    feedback = "✅ Squat rep completed!";
  }

  state.count = count;
  state.feedback = feedback;
  return { count, feedback };
}

export function checkPlank(keypoints) {
  const shoulder = keypoints[5];
  const hip = keypoints[11];
  const ankle = keypoints[15];

  const backAngle = getAngle(shoulder, hip, ankle);

  if (backAngle > 165 && backAngle < 185) {
    return { feedback: "✅ Good plank position" };
  } else if (backAngle < 160) {
    return { feedback: "❌ Hips too low!" };
  } else {
    return { feedback: "❌ Hips too high!" };
  }
}
