import { configureStore } from "@reduxjs/toolkit";
import { openTabs } from "./features";
import dashboardFiltersReducer from "./features/dashboardFiltersSlice";

import {
  commonMast,
  UsersApi,
  RoleApi,
  timeAndActionApi,
} from "./service";
import { setupListeners } from "@reduxjs/toolkit/query";

export const store = configureStore({
  reducer: {
    openTabs,
    dashboardFilters: dashboardFiltersReducer,

    [commonMast.reducerPath]: commonMast.reducer,
    [UsersApi.reducerPath]: UsersApi.reducer,
    [RoleApi.reducerPath]: RoleApi.reducer,
    [timeAndActionApi.reducerPath]: timeAndActionApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat([
      commonMast.middleware,
      UsersApi.middleware,
      RoleApi.middleware,
      timeAndActionApi.middleware,
    ]),
});

setupListeners(store.dispatch);
