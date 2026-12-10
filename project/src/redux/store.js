
import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "./productsSlice.js";

import cartReducer from "./cartSlice.js";
import wishlistReducer from "./wishlistSlice.js";
import usersReducer from "./usersSlice.js";
import ordersReducer from "./ordersSlice.js";

const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productsReducer,
    users: usersReducer,
    orders: ordersReducer,
  },
});

export default store;
