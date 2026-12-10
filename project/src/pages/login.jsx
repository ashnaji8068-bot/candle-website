
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";

import { clearCart, fetchUserCart } from "../redux/cartSlice.js";
import { clearWishlist, fetchUserWishlist } from "../redux/wishlistSlice.js";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/users");

      if (!response.ok) {
        throw new Error("Unable to fetch users");
      }

      const users = await response.json();

      const user = users.find(
        (item) =>
          item.email.toLowerCase() === email.trim().toLowerCase() &&
          item.password === password
      );

      if (!user) {
        toast.error("Invalid email or password");
        return;
      }

      if(user.isBlocked){
        toast.error("blocked")
        return;
      }


      if (user.role !== "admin" && user.role !== "user") {
        toast.error("Invalid user role");
        return;
      }

      // Save logged-in user

      console.log("Logged in role:", user.role);
      localStorage.setItem(
        "currentUser",
        JSON.stringify(user)
      );

      // Clear previous user's data
      dispatch(clearCart());
      dispatch(clearWishlist());

      // Load cart and wishlist only for normal users
      if (user.role === "user") {
        await Promise.all([
          dispatch(fetchUserCart(user.id)).unwrap(),
          dispatch(fetchUserWishlist(user.id)).unwrap(),
        ]);
      }

      toast.success("Login successful!");

      // Role-based navigation
      if (user.role === "admin") {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF3F8] flex items-center justify-center p-6">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg overflow-hidden grid md:grid-cols-2">

        <div className="bg-[#EAF3F8] p-10 flex flex-col justify-center items-center">

          <h1 className="text-3xl font-bold text-[#526344]">
            GLOW BERRY
          </h1>

          <p className="text-gray-600 mt-3 text-center">
            Light up your moments
          </p>

          <img
            src="/images/products/vanilla-dream.png"
            alt="Vanilla Dream Candle"
            className="w-64 h-64 object-contain mt-8"
          />

          <p className="text-[#526344] text-center mt-4">
            Welcome back to GLOW BERRY.
          </p>

        </div>

        <div className="p-10 md:p-14 flex flex-col justify-center">

          <h2 className="text-3xl font-semibold text-[#526344]">
            Welcome Back
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Login to your account
          </p>

          <label className="text-gray-700 font-medium mb-2">
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-3 mb-5 outline-none focus:border-[#526344]"
          />

          <label className="text-gray-700 font-medium mb-2">
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-3 mb-6 outline-none focus:border-[#526344]"
          />

          <button
            onClick={handleLogin}
            className="w-full bg-[#526344] text-white py-3 rounded-xl hover:bg-[#405036] transition"
          >
            Login
          </button>

          <p className="text-center text-gray-500 mt-6">
            Don't have an account?

            <span
              onClick={() => navigate("/register")}
              className="text-[#526344] font-semibold ml-1 cursor-pointer"
            >
              Sign Up
            </span>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
