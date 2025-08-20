import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface DateState {
  startDate: string | null;
  endDate: string | null;
  currentDate: string | null;
}

const initialState: DateState = {
  startDate: null,
  endDate: null,
  currentDate: new Date().toISOString().split("T")[0],
};

const dateSlice = createSlice({
  name: "date",
  initialState,
  reducers: {
    setStartDate: (state, action: PayloadAction<string | null>) => {
      state.startDate = action.payload;
    },
    setEndDate: (state, action: PayloadAction<string | null>) => {
      state.endDate = action.payload;
    },
    setCurrentDate: (state, action: PayloadAction<string | null>) => {
      state.currentDate = action.payload;
    },
  },
});

export const { setStartDate, setEndDate, setCurrentDate } = dateSlice.actions;
export default dateSlice.reducer;
