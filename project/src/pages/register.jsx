
import { toast } from "react-toastify";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      toast.warning("Please fill all fields");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      toast.warning("Please enter a valid email address");
      return;
    }

    try {
      // Get existing users
     const response = await fetch("http://localhost:5000/users");

      if (!response.ok) {
        throw new Error("Unable to fetch users");
      }

      const users = await response.json();

      // Check duplicate email
      const existingUser = users.find(
        (user) =>
          user.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (existingUser) {
        toast.error("Email already registered!");
        return;
      }

      // Create new user
      const user = {
        name: name,
        email: email.trim(),
        password: password,
        role: "user",
        isBlocked: false
      };

      // Save user
      const registerResponse = await fetch(
  "http://localhost:5000/users",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json" 
    },
    body: JSON.stringify(user)
  }
);
      if (registerResponse.ok) {
        toast.success("Registration successful!");
        navigate("/login");
      } else {
        toast.error("Registration failed!");
      }

    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF3F8] flex items-center justify-center p-6">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg overflow-hidden grid md:grid-cols-2">

        {/* Left Side */}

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
            Create beautiful moments with us.
          </p>

        </div>

        {/* Right Side */}

        <div className="p-10 md:p-14 flex flex-col justify-center">

          <h2 className="text-3xl font-semibold text-[#526344]">
            Create Account
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Join our GLOW BERRY family
          </p>

          {/* Name */}

          <label className="text-gray-700 font-medium mb-2">
            Full Name
          </label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-3 mb-5 outline-none focus:border-[#526344]"
          />

          {/* Email */}

          <label className="text-gray-700 font-medium mb-2">
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-3 mb-5 outline-none focus:border-[#526344]"
          />

          {/* Password */}

          <label className="text-gray-700 font-medium mb-2">
            Password
          </label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            autoComplete="new-password"
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-3 mb-6 outline-none focus:border-[#526344]"
          />

          {/* Sign Up Button */}

          <button
            onClick={handleRegister}
            className="w-full bg-[#526344] text-white py-3 rounded-xl hover:bg-[#405036] transition"
          >
            Sign Up
          </button>

          <p className="text-center text-gray-500 mt-6">
            Already have an account?

            <span
              onClick={() => navigate("/login")}
              className="text-[#526344] font-semibold ml-1 cursor-pointer"
            >
              Login
            </span>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;
