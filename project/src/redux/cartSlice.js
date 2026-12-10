
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch logged-in user's cart from JSON Server and merge any duplicate records
export const fetchUserCart = createAsyncThunk(
  "cart/fetchUserCart",
  async (userId) => {
    const [cartResponse, productsResponse] = await Promise.all([
      fetch("http://localhost:5000/carts"),
      fetch("http://localhost:5000/products"),
    ]);

    if (!cartResponse.ok) {
      throw new Error("Unable to fetch cart");
    }

    if (!productsResponse.ok) {
      throw new Error("Unable to fetch products");
    }

    const [allCarts, allProducts] = await Promise.all([
      cartResponse.json(),
      productsResponse.json(),
    ]);

    const userCarts = allCarts.filter(
      (item) => String(item.userId) === String(userId)
    );

    const groupedCart = {};
    userCarts.forEach((item) => {
      const productId = String(item.productId);
      if (!groupedCart[productId]) {
        groupedCart[productId] = [];
      }
      groupedCart[productId].push(item);
    });

    const cartProducts = [];

    for (const productId of Object.keys(groupedCart)) {
      const records = groupedCart[productId];
      const mainRecord = records[0];

      const quantity = records.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      );

      if (records.length > 1) {
        const updateResponse = await fetch(
          `http://localhost:5000/carts/${mainRecord.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ quantity }),
          }
        );

        if (!updateResponse.ok) {
          throw new Error("Unable to update cart");
        }

        for (let i = 1; i < records.length; i++) {
          const deleteResponse = await fetch(
            `http://localhost:5000/carts/${records[i].id}`,
            {
              method: "DELETE",
            }
          );

          if (!deleteResponse.ok) {
            throw new Error("Unable to remove duplicate cart record");
          }
        }
      }

      const product = allProducts.find(
        (p) => String(p.id) === String(productId)
      );

      if (!product) continue;

      cartProducts.push({
        ...product,
        cartId: mainRecord.id,
        userId,
        quantity,
      });
    }

    return cartProducts;
  }
);

// Add product to cart in JSON Server and return synchronized cart item
export const addItemToCart = createAsyncThunk(
  "cart/addItemToCart",
  async ({ userId, product, quantity = 1 }) => {
    const addQty = Number(quantity) || 1;

    if (!Number.isInteger(addQty) || addQty <= 0) {
      throw new Error("Quantity must be a positive whole number");
    }

    const [productResponse, response] = await Promise.all([
      fetch(`http://localhost:5000/products/${product.id}`),
      fetch("http://localhost:5000/carts"),
    ]);

    if (!productResponse.ok) {
      throw new Error("Unable to check product stock");
    }

    if (!response.ok) {
      throw new Error("Unable to check cart");
    }

    const [currentProduct, allCarts] = await Promise.all([
      productResponse.json(),
      response.json(),
    ]);
    const existingItems = allCarts.filter(
      (cartItem) =>
        String(cartItem.userId) === String(userId) &&
        String(cartItem.productId) === String(product.id)
    );

    const totalQuantity = existingItems.reduce(
      (total, cartItem) => total + Number(cartItem.quantity || 0),
      0
    );
    const stock = Number(currentProduct.stock);

    if (!Number.isFinite(stock) || stock <= 0) {
      throw new Error("This product is out of stock");
    }

    if (!Number.isFinite(totalQuantity)) {
      throw new Error("Unable to verify cart quantity");
    }

    if (totalQuantity + addQty > stock) {
      throw new Error(`Only ${Math.max(stock - totalQuantity, 0)} available`);
    }

    let cartId;
    let finalQuantity;

    if (existingItems.length > 0) {
      const mainRecord = existingItems[0];
      cartId = mainRecord.id;
      finalQuantity = totalQuantity + addQty;

      const updateResponse = await fetch(
        `http://localhost:5000/carts/${cartId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ quantity: finalQuantity }),
        }
      );

      if (!updateResponse.ok) {
        throw new Error("Unable to update cart");
      }

      for (let i = 1; i < existingItems.length; i++) {
        const deleteResponse = await fetch(
          `http://localhost:5000/carts/${existingItems[i].id}`,
          {
            method: "DELETE",
          }
        );

        if (!deleteResponse.ok) {
          throw new Error("Unable to merge duplicate cart records");
        }
      }
    } else {
      finalQuantity = addQty;

      const addResponse = await fetch("http://localhost:5000/carts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          productId: String(product.id),
          quantity: finalQuantity,
        }),
      });

      if (!addResponse.ok) {
        throw new Error("Unable to add product");
      }

      const newCartItem = await addResponse.json();
      cartId = newCartItem.id;
    }

    return {
      ...currentProduct,
      cartId,
      userId,
      quantity: Number(finalQuantity),
    };
  }
);

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {
    addTocart: (state, action) => {
      const existing = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      const quantity = Number(action.payload.quantity) || 1;

      if (existing) {
        existing.quantity = quantity;

        if (action.payload.cartId) {
          existing.cartId = action.payload.cartId;
        }
      } else {
        state.items.push({
          ...action.payload,
          quantity,
        });
      }
    },

    increaseQuantity: (state, action) => {
      const item = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (item) {
        item.quantity = Number(action.payload.quantity);
      }
    },

    decreaseQuantity: (state, action) => {
      const item = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (item) {
        item.quantity = Number(action.payload.quantity);
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    setCartItems: (state, action) => {
      state.items = (action.payload || []).map((item) => ({
        ...item,
        quantity: Number(item.quantity) || 1,
      }));
    },

    clearCart: (state) => {
      state.items = [];
      state.loading = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchUserCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUserCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addItemToCart.fulfilled, (state, action) => {
        const existing = state.items.find(
          (item) => String(item.id) === String(action.payload.id)
        );

        if (existing) {
          existing.quantity = Number(action.payload.quantity);
          existing.cartId = action.payload.cartId;
          existing.userId = action.payload.userId;
        } else {
          state.items.push(action.payload);
        }
      });
  },
});

export const selectCartCount = (state) =>
  state.cart.items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

export const {
  addTocart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  setCartItems,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
