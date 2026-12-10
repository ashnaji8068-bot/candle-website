
import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { addItemToCart, selectCartCount } from "../redux/cartSlice.js";
import { toggleWishlistItem } from "../redux/wishlistSlice.js";
import { fetchProducts } from "../redux/productsSlice.js";

function Products() {
  const [search, setSearch] = useState("");
  const [category,setCategory]= useState("All")
  const [sortOrder, setSortOrder] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Prevent multiple simultaneous requests for the same product
  const pendingAdds = useRef(new Set());
  const pendingWishlists = useRef(new Set());

  const { products, loading, error } = useSelector(
    (state) => state.products
  );

 
  const cartCount = useSelector(selectCartCount);

  const wishlist = useSelector(
    (state) => state.wishlist.items
  );

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  
  // Add to Cart
  const handleAddToCart = async (item) => {
    const loggedUser = localStorage.getItem("currentUser");

    if (!loggedUser) {
      navigate("/login");
      return;
    }

    const productKey = String(item.id);

    // Prevent duplicate simultaneous clicks
    if (pendingAdds.current.has(productKey)) {
      return;
    }

    pendingAdds.current.add(productKey);

    try {
      const currentUser = JSON.parse(loggedUser);

      if (!(Number(item.stock) > 0)) {
        toast.error("This product is out of stock");
        return;
      }

      if (!currentUser?.id) {
        toast.error("Please login again");
        navigate("/login");
        return;
      }

      await dispatch(
        addItemToCart({
          userId: currentUser.id,
          product: item,
          quantity: 1,
        })
      ).unwrap();

      toast.success("Added to cart successfully!");

    } catch (error) {
      console.log(error);
      toast.error(error.message || "Unable to add item to cart");

    } finally {
      pendingAdds.current.delete(productKey);
    }
  };

  // Buy Now
  const handleBuyNow = (item) => {
    if (!(Number(item.stock) > 0)) {
      toast.error("This product is out of stock");
      return;
    }

    const loggedUser = localStorage.getItem("currentUser");

    if (!loggedUser) {
      navigate("/login");
      return;
    }

    navigate("/checkout", {
      state: {
        buyNowProduct: item
      }
    });
  };

  // Toggle Wishlist (add if absent, remove if already in wishlist)
  const handleToggleWishlist = async (item) => {
    const loggedUser = localStorage.getItem("currentUser");

    if (!loggedUser) {
      navigate("/login");
      return;
    }

    const productKey = String(item.id);

    if (pendingWishlists.current.has(productKey)) {
      return;
    }

    pendingWishlists.current.add(productKey);

    try {
      const currentUser = JSON.parse(loggedUser);

      if (!currentUser?.id) {
        toast.error("Please login again");
        navigate("/login");
        return;
      }

      const result = await dispatch(
        toggleWishlistItem({
          userId: currentUser.id,
          product: item,
        })
      ).unwrap();

      if (result.action === "added") {
        toast.success("Added to wishlist!");
      } else {
        toast.info("Removed from wishlist!");
      }

    } catch (error) {
      console.log(error);
      toast.error("Unable to update wishlist");
    } finally {
      pendingWishlists.current.delete(productKey);
    }
  };

  // Search and Category Filter
  const filteredProducts = products.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase())
      // (item.description||"").toLowerCase().includes(search.toLowerCase())
      

    const matchCategory =
      category === "All" || item.category === category;

    return matchSearch && matchCategory;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "low") return a.price - b.price;
    if (sortOrder === "high") return b.price - a.price;

    return 0;
  });


  const categories = [
  "All",
  "Scented",
  "Floral",
  "Decorative",
  "Gift Sets",
  "Luxury"
];

{categories.map((item) => (
  <button
    key={item}
    onClick={() => {
      setCategory(item);
      setCurrentPage(1);
    }}
  >
    {item}
  </button>
))}
  

  // Pagination
  const productsPerPage = 6;


  const lastIndex = currentPage * productsPerPage;
  const firstIndex = lastIndex - productsPerPage;

  const currentProducts = sortedProducts.slice(
    firstIndex,
    lastIndex
  );
  

  const totalPages = Math.ceil(
    sortedProducts.length / productsPerPage
  );

  if (loading) {
    return <p className="text-center mt-10">Loading products...</p>;
  }

  if (error) {
    return <p className="text-center mt-10">Error: {error}</p>;
  }

  return (
    <div className="min-h-screen bg-[#EAF3F8] text-[#765B46] px-6 md:px-16 py-10">

      <h1 className="text-4xl font-serif font-bold text-[#526344] text-center mb-4">
        Our Candles
      </h1>

      <h2 className="text-center font-medium mb-8">
        Cart Items: {cartCount}
      </h2>

      <div className="flex flex-wrap justify-center gap-3 mb-8">
 
</div>
      <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
        <input
          type="text"
          placeholder="Search candles..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          
          className="px-4 py-3 rounded-xl border border-[#B98B73] outline-none w-full sm:w-72"
        />
        <select
          value={sortOrder}
          onChange={(e) => {
            setSortOrder(e.target.value);
            setCurrentPage(1);
          }}
          className="px-4 py-3 rounded-xl border border-[#B98B73] outline-none bg-white"
        >
          <option value="default">Default</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>

       
      </div>
   <div className="flex flex-wrap justify-center gap-4 mb-8">
  {categories.map((item) => (
    <button
      key={item}
      onClick={() => {
        setCategory(item);
        setCurrentPage(1);
      }}
      className="bg-white px-5 py-3 rounded-lg shadow-md border border-[#E8DCCB] text-[#765B46]"
    >
      {item}
    </button>
  ))}
</div>

     {/* <p>{sortedProducts.length}products</p> */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {sortedProducts.length === 0 ? (
          <p className="col-span-full text-center">
            No products found!
          </p>
        ) : (
          currentProducts.map((item) => {
            const isWishlisted = wishlist.some(
              (product) => String(product.id) === String(item.id)
            );

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 text-center shadow-sm"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.name}
                    onClick={() => navigate(`/products/${item.id}`)}
                    className="w-40 h-40 object-contain mx-auto mb-4 cursor-pointer"
                  />

                  <button
                    onClick={() => handleToggleWishlist(item)}
                    className="absolute top-2 right-2 text-2xl text-[#526344] hover:scale-110 transition"
                    title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </button>
                </div>

                <h3 className="text-xl font-serif font-semibold text-[#526344] mb-3">
                  {item.name}
                </h3>

                

                <p className="text-[#765B46] font-semibold text-lg mb-4">
                  ₹{item.price}
                </p>

                <p className="mb-3">
                  {Number(item.stock) > 0
                    ? `In Stock: ${item.stock}`
                    : "Out of Stock"}
                </p>

                <div className="flex gap-2 mt-3">
                  <button
                    className="bg-[#526344] text-white text-sm px-3 py-2 rounded-lg flex-1 hover:bg-[#3f5035] transition disabled:opacity-50"
                    onClick={() => handleAddToCart(item)}
                    disabled={!(Number(item.stock) > 0)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="bg-[#B98B73] text-white text-sm px-3 py-2 rounded-lg flex-1 hover:bg-[#A47760] transition disabled:opacity-50"
                    onClick={() => handleBuyNow(item)}
                    disabled={!(Number(item.stock) > 0)}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      

      <div className="flex justify-center gap-3 mt-8">
        {/* <button onClick={()=>setCurrentPage(currentPage-1)}
          disabled={currentPage===1}
          >previous</button> */}
          
        {Array.from({ length: totalPages }, (_, index) => (
          
          <button
            key={index}
            onClick={() => setCurrentPage(index + 1)}
            className={`px-4 py-2 rounded-lg ${
              currentPage === index + 1
              
                ? "bg-[#526344] text-white"
                : "bg-white text-[#765B46]"
            }`}
          >
            {index + 1}
          </button>
        ))}
        
        {/* <span>{currentPage}of{totalPages}</span>

        <button onClick={()=>setCurrentPage(currentPage+1)}
          disabled={currentPage===totalPages}
          >nxt</button> */}
      </div>

    </div>
  );
}

export default Products;
