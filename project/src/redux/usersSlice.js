
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch Users
export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async () => {
    const response = await fetch("http://localhost:5000/users");

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    return await response.json();
  }
);

// Delete User
export const deleteUser = createAsyncThunk(
  "users/deleteUser",
  async (id) => {
    const response = await fetch(
      `http://localhost:5000/users/${id}`,
      { method: "DELETE" }
    );

    if (!response.ok) {
      throw new Error("Failed to delete user");
    }

    return id;
  }
);

// Update User Status
export const updateUserStatus = createAsyncThunk(
  "users/updateUserStatus",
  async (user) => {
    const response = await fetch(
      `http://localhost:5000/users/${user.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          isBlocked: !user.isBlocked
        })
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update user status");
    }

    return await response.json();
  }
);

const initialState = {
  users: [],
  loading: false,
  error: null
};

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(
          (user) => user.id !== action.payload
        );
      })

      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const index = state.users.findIndex(
          (user) => user.id === action.payload.id
        );

        if (index !== -1) {
          state.users[index] = action.payload;
        }
      });
  }
});

export default usersSlice.reducer;
