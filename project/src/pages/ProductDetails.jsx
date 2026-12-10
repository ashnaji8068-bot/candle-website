
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import { addItemToCart } from "../redux/cartSlice.js";

function ProductDetails() {

  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const pendingAdd = useRef(false);

  useEffect(() => {

    fetch(`http://localhost:5000/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data))
      .catch((error) => console.log(error));

  }, [id]);

  const handleAddToCart = async () => {
    if (!(Number(product.stock) > 0)) {
      toast.error("This product is out of stock");
      return;
    }

    const loggedUser = localStorage.getItem("currentUser");

    if (!loggedUser) {
      navigate("/login");
      return;
    }

    if (pendingAdd.current) return;
    pendingAdd.current = true;

    try {
      const currentUser = JSON.parse(loggedUser);

      if (!currentUser?.id) {
        toast.error("Please login again");
        navigate("/login");
        return;
      }

      await dispatch(
        addItemToCart({
          userId: currentUser.id,
          product,
          quantity,
        })
      ).unwrap();

      toast.success("Added to cart successfully!");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Unable to add item to cart");
    } finally {
      pendingAdd.current = false;
    }
  };

  if (!product) {
    return <h2 className="text-center mt-20">Loading...</h2>;
  }

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 py-12">

      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-md p-8 grid md:grid-cols-2 gap-10">

        {/* Product Image */}
        <div className="flex items-center justify-center">

          <img
            src={product.image}
            alt={product.name}
            className="w-full max-w-sm h-80 object-contain"
          />

        </div>

        {/* Product Information */}
<div className="flex flex-col justify-center">

  <h1 className="text-3xl font-serif font-bold text-[#526344] mb-4">
    {product.name}
  </h1>

  <p className="text-lg text-[#765B46] mb-3">
    Category: {product.category}
  </p>

  <p className="text-[#765B46] leading-7 mb-6">
    {product.description}
  </p>

  <p className="text-2xl font-bold text-[#526344] mb-6">
    ₹{product.price}
  </p>

  <p className="text-lg font-semibold mb-4">
    {product.stock > 0
      ? `In Stock: ${product.stock}`
      : "Out of Stock"}
  </p>

  {/* Quantity */}
  <div className="flex items-center gap-4 mb-6">

    <label>Quantity:</label>

    <button
      onClick={() => setQuantity(quantity > 1 ? quantity - 1 : 1)}
      className="px-3 py-1 bg-gray-200 rounded"
    >
      -
    </button>

    <span>{quantity}</span>

    <button
      onClick={() => setQuantity(
        quantity < product.stock ? quantity + 1 : quantity
      )}
      className="px-3 py-1 bg-gray-200 rounded"
      disabled={quantity >= product.stock}
    >
      +
    </button>

  </div>

  <button
    onClick={handleAddToCart}
    disabled={!(Number(product.stock) > 0)}
    className="disabled:opacity-50"
  >
  {Number(product.stock) > 0 ? "Add to Cart" : "Out of Stock"}
  </button>

  <button
    onClick={() => {
    if (!(Number(product.stock) > 0)) {
      toast.error("This product is out of stock");
      return;
    }

      navigate("/checkout", {
        state: {
          buyNowProduct: product
        }
      });
    }}
  disabled={!(Number(product.stock) > 0)}
    className="bg-[#EBCBD2] text-[#765B46] py-3 rounded-lg hover:bg-[#DDB8C1] transition"
  >
    Buy Now
  </button>

</div>

      </div>

    </div>
  );
}

export default ProductDetails;
