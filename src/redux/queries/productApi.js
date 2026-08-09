import { apiSlice } from "./apiSlice";

export const productApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: ({ pageNumber = 1, keyword = "" }) => ({
        url: `/api/products?pageNumber=${pageNumber}&keyword=${keyword}`,
      }),
      providesTags: ["Product"],
    }),
    getAllProducts: builder.query({
      query: () => ({
        url: "/api/products/all",
      }),
    }),
    getProductById: builder.query({
      query: (productId) => ({
        url: `/api/products/${productId}`,
      }),
    }),
    // The backend paginates this endpoint (12 per page by default), so the
    // page number has to be part of the request and of the cache key.
    getProductsByCategory: builder.query({
      query: ({ id, page = 1, limit = 12 }) => ({
        url: `/api/products/category/${id}?page=${page}&limit=${limit}`,
      }),
      providesTags: ["Product"],
    }),
    updateStock: builder.mutation({
      query: (orderItems) => ({
        url: "/api/products/update-stock",
        method: "POST",
        body: orderItems,
      }),
    }),
    // NOTE: delivery/discount are mounted at their own top-level paths in the
    // backend (server.js), not under /api/products. Calling /api/products/delivery
    // used to fall through to GET /api/products/:id and 404.
    getDeliveryStatus: builder.query({
      query: () => ({
        url: `/api/delivery`,
      }),
    }),
    getDiscountStatus: builder.query({
      query: () => ({
        url: `/api/discount`,
      }),
    }),
    getLatestProducts: builder.query({
      query: () => ({
        url: "/api/products/latest",
      }),
    }),
    getFeaturedProducts: builder.query({
      query: () => ({
        url: "/api/products/featured",
      }),
    }),
    getCategoriesTree: builder.query({
      query: () => ({
        url: "/api/category/tree",
      }),
    }),
    fetchProductsByIds: builder.mutation({
      query: (productIds) => ({
        url: "/api/products/fetch-by-ids",
        method: "POST",
        body: { productIds },
      }),
    }),
    getMainCategoriesWithCounts: builder.query({
      query: () => ({
        url: "/api/category/main-cat-count",
      }),
    }),
    // Flat list of every category, used to turn the unpopulated category
    // ObjectId on a product into a readable name.
    getAllCategories: builder.query({
      query: () => ({
        url: "/api/category/all",
      }),
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetProductsByCategoryQuery,
  useUpdateStockMutation,
  useGetDeliveryStatusQuery,
  useGetDiscountStatusQuery,
  useGetLatestProductsQuery,
  useGetCategoriesTreeQuery,
  useGetAllProductsQuery,
  useFetchProductsByIdsMutation,
  useGetMainCategoriesWithCountsQuery,
  useGetFeaturedProductsQuery,
  useGetAllCategoriesQuery,
} = productApi;
