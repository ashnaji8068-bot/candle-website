import { useSelector, useDispatch } from "react-redux";
import { useEffect} from "react";
import { fetchUserWishlist, removeFromWishlist } from "../redux/wishlistSlice.js";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Wishlist() {

  const wishlist = useSelector(
    (state) => state.wishlist.items
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("currentUser")
        );

        if (!currentUser?.id) {
          navigate("/login");
          return;
        }

        await dispatch(fetchUserWishlist(currentUser.id)).unwrap();
      } catch (error) {
        console.log(error);
        toast.error("Unable to load wishlist");
      }
    };

    loadWishlist();
  }, [dispatch, navigate]);

  const handleRemove = async (item) => {
    try {
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser")
      );

      if (currentUser?.id) {
        const response = await fetch("http://localhost:5000/wishlists");
        if (!response.ok) {
          throw new Error("Unable to fetch wishlist");
        }
        const allWishlists = await response.json();
        const matchingRecords = allWishlists.filter(
          (w) =>
            String(w.userId) === String(currentUser.id) &&
            String(w.productId) === String(item.id)
        );

        const deleteResponses = await Promise.all(
          matchingRecords.map((record) =>
            fetch(`http://localhost:5000/wishlists/${record.id}`, {
              method: "DELETE",
            })
          )
        );

        if (deleteResponses.some((res) => !res.ok)) {
          throw new Error("Delete failed");
        }
      } else if (item.wishlistId) {
        const response = await fetch(
          `http://localhost:5000/wishlists/${item.wishlistId}`,
          {
            method: "DELETE",
          }
        );

        if (!response.ok) {
          throw new Error("Delete failed");
        }
      }

      dispatch(removeFromWishlist(item.id));
      toast.success("Removed from wishlist!");

    } catch (error) {
      console.log(error);
      toast.error("Unable to remove item");
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 md:px-16 py-10">

      <h1 className="text-3xl font-serif font-bold text-[#526344] text-center mb-8">
        My Wishlist ♡
      </h1>

      {wishlist.length === 0 ? (

        <p className="text-center text-[#765B46]">
          Your wishlist is empty!
        </p>

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {wishlist.map((item) => (

            <div
              key={item.id}
              className="bg-white rounded-2xl p-6 text-center shadow-sm"
            >

              <img
  src={item.image}
  alt={item.name}
  onClick={() => navigate(`/products/${item.id}`)}
  className="w-40 h-40 object-contain mx-auto mb-4 cursor-pointer"
/>

              <h2 className="text-xl font-serif font-semibold text-[#526344] mb-3">
                {item.name}
              </h2>

              <p className="text-[#765B46] font-semibold mb-4">
                ₹{item.price}
              </p>

              <button
  onClick={() => handleRemove(item)}
  className="bg-[#526344] text-white px-5 py-2 rounded-lg"
>
  Remove
</button>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default Wishlist;
