import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./queries/apiSlice";

import authSliceReducer from "./slices/authSlice";
import cartSliceReducer from "./slices/cartSlice";
import uiSliceReducer from "./slices/uiSlice";

const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authSliceReducer,
    cart: cartSliceReducer,
    ui: uiSliceReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
  devTools: true,
});

export default store;
