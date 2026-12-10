
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch logged-in user's wishlist and deduplicate any duplicate DB records
export const fetchUserWishlist = createAsyncThunk(
  "wishlist/fetchUserWishlist",
  async (userId) => {
    const [wishlistResponse, productsResponse] = await Promise.all([
      fetch("http://localhost:5000/wishlists"),
      fetch("http://localhost:5000/products"),
    ]);

    if (!wishlistResponse.ok) {
      throw new Error("Unable to fetch wishlist");
    }

    if (!productsResponse.ok) {
      throw new Error("Unable to fetch products");
    }

    const [allWishlists, allProducts] = await Promise.all([
      wishlistResponse.json(),
      productsResponse.json(),
    ]);

    const userWishlists = allWishlists.filter(
      (item) => String(item.userId) === String(userId)
    );

    const groupedByProduct = {};
    userWishlists.forEach((item) => {
      const productId = String(item.productId);
      if (!groupedByProduct[productId]) {
        groupedByProduct[productId] = [];
      }
      groupedByProduct[productId].push(item);
    });

    const wishlistProducts = [];

    for (const productId of Object.keys(groupedByProduct)) {
      const records = groupedByProduct[productId];
      const mainRecord = records[0];

      // Clean up duplicate wishlist records in JSON Server
      if (records.length > 1) {
        await Promise.all(
          records.slice(1).map((dup) =>
            fetch(`http://localhost:5000/wishlists/${dup.id}`, {
              method: "DELETE",
            })
          )
        );
      }

      const product = allProducts.find(
        (p) => String(p.id) === String(productId)
      );

      if (!product) continue;

      wishlistProducts.push({
        ...product,
        wishlistId: mainRecord.id,
      });
    }

    return wishlistProducts;
  }
);

// Toggle a product in the user's wishlist (add if absent, remove all matching if present)
export const toggleWishlistItem = createAsyncThunk(
  "wishlist/toggleWishlistItem",
  async ({ userId, product }) => {
    const response = await fetch("http://localhost:5000/wishlists");

    if (!response.ok) {
      throw new Error("Unable to check wishlist");
    }

    const allWishlists = await response.json();
    const existingItems = allWishlists.filter(
      (item) =>
        String(item.userId) === String(userId) &&
        String(item.productId) === String(product.id)
    );

    if (existingItems.length > 0) {
      const deleteResponses = await Promise.all(
        existingItems.map((existing) =>
          fetch(`http://localhost:5000/wishlists/${existing.id}`, {
            method: "DELETE",
          })
        )
      );

      if (deleteResponses.some((res) => !res.ok)) {
        throw new Error("Unable to remove from wishlist");
      }

      return {
        action: "removed",
        productId: product.id,
      };
    }

    const addResponse = await fetch("http://localhost:5000/wishlists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        productId: String(product.id),
      }),
    });

    if (!addResponse.ok) {
      throw new Error("Unable to add to wishlist");
    }

    const newWishlistItem = await addResponse.json();

    return {
      action: "added",
      item: {
        ...product,
        wishlistId: newWishlistItem.id,
      },
    };
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState: {
    items: [],
  },

  reducers: {
    addToWishlist: (state, action) => {
      const existing = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (!existing) {
        state.items.push(action.payload);
      }
    },

    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    setWishlistItems: (state, action) => {
      const seen = new Set();
      state.items = (action.payload || []).filter((item) => {
        const key = String(item.id);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    },

    clearWishlist: (state) => {
      state.items = [];
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchUserWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        if (action.payload.action === "removed") {
          state.items = state.items.filter(
            (item) => String(item.id) !== String(action.payload.productId)
          );
        } else if (action.payload.action === "added") {
          const exists = state.items.some(
            (item) => String(item.id) === String(action.payload.item.id)
          );
          if (!exists) {
            state.items.push(action.payload.item);
          }
        }
      });
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  setWishlistItems,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
