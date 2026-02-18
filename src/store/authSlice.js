// This slice is made to track whether user authenticated or not. We will ask the store everytime whether user is authenticated or not.
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    status: false,
    userData: null
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        login: (state, action) => {
            state.status = true;
            state.userData = action.payload.userData;
        },
        logout: (state) => {
            state.status = false,
            state.userData = null;
        },
    }
});

export const {login, logout} = authSlice.actions;

export default authSlice.reducer