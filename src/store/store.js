import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./authSlice";
import exerSlice from "./exerciseSelect"
import feedbackSlice from "./feedback"
import repCounterSlice from "./repCounter"

const store = configureStore({
    reducer: {
        auth: authSlice,
        exercise: exerSlice,
        feedback: feedbackSlice,
        repCounter: repCounterSlice
    }
});

export default store;