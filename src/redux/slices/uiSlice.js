import { createSlice } from "@reduxjs/toolkit";

// Chrome that can be opened from anywhere (a product card, the nav, checkout)
// lives here rather than in local state, so no component needs to own it.
const uiSlice = createSlice({
  name: "ui",
  initialState: {
    cartOpen: false,
    menuOpen: false,
    searchOpen: false,
  },
  reducers: {
    openCart: (state) => {
      state.cartOpen = true;
      state.menuOpen = false;
      state.searchOpen = false;
    },
    closeCart: (state) => {
      state.cartOpen = false;
    },
    toggleMenu: (state) => {
      state.menuOpen = !state.menuOpen;
      state.cartOpen = false;
    },
    closeMenu: (state) => {
      state.menuOpen = false;
    },
    openSearch: (state) => {
      state.searchOpen = true;
      state.menuOpen = false;
      state.cartOpen = false;
    },
    closeSearch: (state) => {
      state.searchOpen = false;
    },
    closeAll: (state) => {
      state.cartOpen = false;
      state.menuOpen = false;
      state.searchOpen = false;
    },
  },
});

export const {
  openCart,
  closeCart,
  toggleMenu,
  closeMenu,
  openSearch,
  closeSearch,
  closeAll,
} = uiSlice.actions;

export default uiSlice.reducer;
