
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { clearCart, selectCartCount } from "../redux/cartSlice.js";
import { clearWishlist } from "../redux/wishlistSlice.js";
import { toast } from "react-toastify";

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const loggedUser = localStorage.getItem("currentUser");

  const cartCount = useSelector(selectCartCount);

  const wishlistItems = useSelector(
    (state) => state.wishlist?.items || []
  );

  const wishlistCount = wishlistItems.length;

  const handleLogout = () => {
    localStorage.removeItem("currentUser");

    dispatch(clearCart());
    dispatch(clearWishlist());

    toast.success("Logout successful!");

    navigate("/login");
  };

  return (
    <nav className="bg-[#EAF3F8] px-6 md:px-16 py-5 shadow-sm">

      <div className="flex justify-between items-center">

        <h1 className="text-2xl font-serif font-bold text-[#526344]">
          GLOW BERRY
        </h1>

        <div className="flex items-center gap-6 text-[#765B46]">

          <Link to="/">Home</Link>

          <Link to="/products">Products</Link>

          <Link to="/wishlist" className="relative">
            ♡
            <span className="absolute -top-3 -right-4 bg-[#526344] text-white text-xs rounded-full px-2 py-1">
              {wishlistCount}
            </span>
          </Link>

          <Link to="/cart" className="relative">
            🛒
            <span className="absolute -top-3 -right-4 bg-[#526344] text-white text-xs rounded-full px-2 py-1">
              {cartCount}
            </span>
          </Link>

          <Link to="/profile">
            My Profile
          </Link>

          <Link to="/my-orders">
            My Orders
          </Link>

          {loggedUser ? (
            <button
              onClick={handleLogout}
              className="bg-[#526344] text-white px-4 py-2 rounded-xl"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Sign Up</Link>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
