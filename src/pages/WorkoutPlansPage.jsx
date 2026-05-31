import React from "react";
import WorkoutPlans from "../components/WorkoutPlans.jsx";
import { useSelector } from "react-redux";
import UnauthenticatedWorkoutPlans from "../components/Unauthenticated.jsx";

function WorkoutPlansPage() {
  const authStatus = useSelector((state) => state.auth.status);

  return authStatus ? (
    <WorkoutPlans />
  ) : (
    <UnauthenticatedWorkoutPlans
      icon="🏋️‍♂️"
      heading="Unlock Various Training Plans"
      description="Gain access to customized calorie burn estimators, targeted anatomy splits, and live computer vision AI pose tracking metrics."
      cardHeading2="Custom Plan Creation"
      cardDescription2="Design your own custom workouts"
    />
  );
}

export default WorkoutPlansPage;
