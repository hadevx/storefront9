import { apiSlice } from "./apiSlice";

export const orderApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createOrder: builder.mutation({
      query: (order) => ({
        url: "/api/orders",
        method: "POST",
        body: { ...order },
      }),
      invalidatesTags: ["Order", "Product"],
    }),
    getOrder: builder.query({
      query: (orderId) => ({
        url: `/api/orders/${orderId}`,
      }),
      providesTags: ["Order"],
      keepUnusedDataFor: 5,
    }),
    getMyOrders: builder.query({
      query: () => ({
        url: "/api/orders/mine",
      }),
      providesTags: ["Order"],
      keepUnusedDataFor: 5,
    }),
    // The backend reads id/status/update_time off the body root and the buyer
    // email off `body.payer.email_address` — send exactly that shape.
    payOrder: builder.mutation({
      query: ({ orderId, paymentResult }) => ({
        url: `/api/orders/${orderId}/pay`,
        method: "PUT",
        body: paymentResult,
      }),
      invalidatesTags: ["Order"],
    }),
    getPayPalClientId: builder.query({
      query: () => ({
        url: "/api/config/paypal",
      }),
      keepUnusedDataFor: 5,
    }),
    // Takes the array of { productId, variantId, size, qty } the backend expects.
    checkStock: builder.mutation({
      query: (payload) => ({
        url: "/api/orders/check-stock",
        method: "POST",
        body: payload,
      }),
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetOrderQuery,
  useGetMyOrdersQuery,
  usePayOrderMutation,
  useGetPayPalClientIdQuery,
  useCheckStockMutation,
} = orderApi;
