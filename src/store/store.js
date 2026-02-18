import { configureStore } from "@reduxjs/toolkit";
import authSlice from "./authSlice";
import exerSlice from "./exerciseSelect"

const store = configureStore({
    reducer: {
        auth: authSlice,
        exercise: exerSlice,
    }
});

export default store;