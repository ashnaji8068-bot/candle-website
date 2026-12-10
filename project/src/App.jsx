
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import Checkout from "./Checkout.jsx";
import Cart from "./pages/cart.jsx";
import Wishlist from "./pages/wishlist.jsx";
import Login from "./pages/login.jsx";
import Navbar from "./components/navbar.jsx";
import Register from "./pages/register.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import ProductDetails from "./pages/productdetails.jsx";
import Profile from "./pages/profile.jsx";

import {
  fetchUserCart,
  clearCart
} from "./redux/cartSlice.js";

import {
  fetchUserWishlist,
  clearWishlist
} from "./redux/wishlistSlice.js";

import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminProtectedRoute from "./components/AdminProtectedRoute.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminLayout from "./components/AdminLayout.jsx";

import MyOrders from "./MyOrders";

function App() {
  const location = useLocation();
  const dispatch = useDispatch();

  const isAdminRoute = location.pathname.startsWith("/admin-");

  const [cartLoading, setCartLoading] = useState(true);

  const loggedUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  useEffect(() => {
    let cancelled = false;

    const fetchUserData = async () => {
      setCartLoading(true);

      const loggedUser = localStorage.getItem("currentUser");

      if (!loggedUser) {
        dispatch(clearCart());
        dispatch(clearWishlist());

        if (!cancelled) {
          setCartLoading(false);
        }

        return;
      }

      try {
        const currentUser = JSON.parse(loggedUser);

        if (
          !currentUser?.id ||
          !["user", "admin"].includes(currentUser.role)
        ) {
          dispatch(clearCart());
          dispatch(clearWishlist());

          if (!cancelled) {
            setCartLoading(false);
          }

          return;
        }

        await Promise.all([
          dispatch(fetchUserCart(currentUser.id)).unwrap(),
          dispatch(fetchUserWishlist(currentUser.id)).unwrap()
        ]);

      } catch (error) {
        console.log("User data fetching error:", error);

      } finally {
        if (!cancelled) {
          setCartLoading(false);
        }
      }
    };

    fetchUserData();

    return () => {
      cancelled = true;
    };

  }, [dispatch, location.pathname]);

  return (
    <>
      {!isAdminRoute && <Navbar />}

      <Routes>

        {/* Home Page */}
        <Route
          path="/"
          element={
            loggedUser?.role === "admin" ? (
              <Navigate to="/admin-dashboard" replace />
            ) : (
              <Home />
            )
          }
        />

        {/* Login Page */}
        <Route
          path="/login"
          element={
            loggedUser?.role === "admin" ? (
              <Navigate to="/admin-dashboard" replace />
            ) : loggedUser?.role === "user" ? (
              <Navigate to="/" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* Products */}
        <Route
          path="/products"
          element={<Products />}
        />

        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />

        {/* Checkout */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute allowedRole={["user", "admin"]}>
              <Checkout />
            </ProtectedRoute>
          }
        />

        {/* Cart */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRole={["user", "admin"]}>
              {cartLoading ? (
                <p className="text-center mt-10">
                  Loading cart...
                </p>
              ) : (
                <Cart />
              )}
            </ProtectedRoute>
          }
        />

        {/* Wishlist */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute allowedRole={["user", "admin"]}>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        {/* My Orders */}
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute allowedRole={["user"]}>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        {/* Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRole={["user"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Admin Products */}
        <Route
          path="/admin-products"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminProducts />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Admin Users */}
        <Route
          path="/admin-users"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminUsers />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

        {/* Admin Orders */}
        <Route
          path="/admin-orders"
          element={
            <AdminProtectedRoute>
              <AdminLayout>
                <AdminOrders />
              </AdminLayout>
            </AdminProtectedRoute>
          }
        />

      </Routes>
    </>
  );
}

export default App;
