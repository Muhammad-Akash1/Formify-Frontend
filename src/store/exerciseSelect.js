import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    status: "Push-ups",
};

const exerSlice = createSlice({
    name: "exercise",
    initialState,
    reducers: {
        selectedExercise: (state, action) => {
            console.log("Reducer got:", action.payload);
            state.status = action.payload;
        },
    }
});

export const {selectedExercise} = exerSlice.actions;

export default exerSlice.reducer