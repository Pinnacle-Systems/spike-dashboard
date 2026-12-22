import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { BASE_URL, TIME_AND_ACTION } from "../../constants/apiUrl";

const timeAndActionApi = createApi({
  reducerPath: "timeAndAction",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
  }),
  tagTypes: ["TimeAndAction"],
  endpoints: (builder) => ({
    getTimeAndActionFilters: builder.query({
      query: () => ({
        url: `${TIME_AND_ACTION}/filters`,
        method: "GET",
      }),
      providesTags: ["TimeAndAction"],
    }),
    getTimeAndAction: builder.query({
      query: ({ compCode, buyer }) => ({
        url: TIME_AND_ACTION,
        method: "GET",
        params: { compCode, buyer },
      }),
      providesTags: ["TimeAndAction"],
    }),
    refreshTimeAndAction: builder.mutation({
      query: () => ({
        url: `${TIME_AND_ACTION}/refresh`,
        method: "POST",
      }),
      invalidatesTags: ["TimeAndAction"],
    }),
  }),
});

export const {
  useGetTimeAndActionFiltersQuery,
  useGetTimeAndActionQuery,
  useRefreshTimeAndActionMutation,
} = timeAndActionApi;

export default timeAndActionApi;
