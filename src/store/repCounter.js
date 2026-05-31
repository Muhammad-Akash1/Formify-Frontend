import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    status: null,
    counter: 0,
};

const repSlice = createSlice({
    name: "counter",
    initialState,
    reducers: {
        setRepCount: (state, action) => {
            state.counter = action.payload;
        },
    }
});

export const {setRepCount} = repSlice.actions;

export default repSlice.reducer