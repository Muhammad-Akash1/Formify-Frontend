import React from "react";
import WorkoutHistory from "../components/WorkoutHistory.jsx";
import { useSelector } from "react-redux";
import UnauthenticatedWorkoutPlans from "../components/Unauthenticated.jsx";

function WorkoutHistoryPage() {
  const authStatus = useSelector((state) => state.auth.status);

  return authStatus ? (
    <WorkoutHistory />
  ) : (
    <UnauthenticatedWorkoutPlans
      icon="📈"
      heading="Track Your Fitness Progression"
      description="Review detailed analytics of your completed sessions, cumulative reps counted, and structural workout habits over time."
      cardHeading1="Performance Analytics"
      cardDescription1="Interactive metric tracking"
      cardHeading2="Time Metrics"
      cardDescription2="Track active routine intervals"
      cardHeading3="Calorie Audits"
      cardDescription3="Log cumulative energy burn"
    />
  );
}

export default WorkoutHistoryPage;
