import { apiSlice } from "./apiSlice";

export const maintenanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStoreStatus: builder.query({
      // Mounted as app.use("/api/store", storeRoutes) in the backend.
      query: () => ({
        url: "/api/store",
      }),
    }),
  }),
});

export const { useGetStoreStatusQuery } = maintenanceApi;
