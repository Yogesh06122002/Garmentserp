// store/index.ts
import { configureStore } from "@reduxjs/toolkit";
import dateReducer from "./GlobalDateSlice";

export const store = configureStore({
  reducer: {
    date: dateReducer,
  },
});

// Optional types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
