
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";

import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart
} from "../redux/cartSlice.js";

function Cart() {
  const cart = useSelector((state) => state.cart.items);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Prevent multiple simultaneous requests for one product
  const pendingUpdates = useRef(new Set());

  // Increase quantity
  const handleIncrease = async (item) => {
    const productKey = String(item.id);

    if (pendingUpdates.current.has(productKey)) return;

    if (!item.cartId) {
      toast.error("Cart record not found. Please add again.");
      return;
    }

    pendingUpdates.current.add(productKey);

    try {
      const newQuantity = Number(item.quantity) + 1;
      const productResponse = await fetch(
        `http://localhost:5000/products/${item.id}`
      );

      if (!productResponse.ok) {
        throw new Error("Unable to check product stock");
      }

      const product = await productResponse.json();
      const stock = Number(product.stock);

      if (!Number.isFinite(stock) || newQuantity > stock) {
        toast.error(
          stock > 0
            ? `Only ${stock} available`
            : "This product is out of stock"
        );
        return;
      }

      const response = await fetch(
        `http://localhost:5000/carts/${item.cartId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            quantity: newQuantity
          })
        }
      );

      if (!response.ok) {
        throw new Error("Quantity update failed");
      }

      const updatedItem = await response.json();

      dispatch(
        increaseQuantity({
          id: item.id,
          quantity: Number(updatedItem.quantity)
        })
      );

    } catch (error) {
      console.log(error);
      toast.error("Unable to update quantity");

    } finally {
      pendingUpdates.current.delete(productKey);
    }
  };

  // Decrease quantity
  const handleDecrease = async (item) => {
    const productKey = String(item.id);

    if (Number(item.quantity) <= 1) return;

    if (pendingUpdates.current.has(productKey)) return;

    if (!item.cartId) {
      toast.error("Cart record not found. Please add again.");
      return;
    }

    pendingUpdates.current.add(productKey);

    try {
      const newQuantity = Number(item.quantity) - 1;

      const response = await fetch(
        `http://localhost:5000/carts/${item.cartId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            quantity: newQuantity
          })
        }
      );

      if (!response.ok) {
        throw new Error("Quantity update failed");
      }

      const updatedItem = await response.json();

      dispatch(
        decreaseQuantity({
          id: item.id,
          quantity: Number(updatedItem.quantity)
        })
      );

    } catch (error) {
      console.log(error);
      toast.error("Unable to update quantity");

    } finally {
      pendingUpdates.current.delete(productKey);
    }
  };

  // Remove item
  const handleRemove = async (item) => {
    const productKey = String(item.id);

    if (pendingUpdates.current.has(productKey)) return;

    if (!item.cartId) {
      toast.error("Cart record not found. Please add again.");
      return;
    }

    pendingUpdates.current.add(productKey);

    try {
      const response = await fetch(
        `http://localhost:5000/carts/${item.cartId}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      dispatch(removeFromCart(item.id));

      toast.success("Item removed from cart!");

    } catch (error) {
      console.log(error);
      toast.error("Unable to remove item");

    } finally {
      pendingUpdates.current.delete(productKey);
    }
  };

  // Calculate total
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 py-10">

      <h1 className="text-3xl font-serif font-bold text-[#526344] text-center mb-8">
        My Cart
      </h1>

      {cart.length === 0 ? (
        <p className="text-center">
          Your cart is empty!
        </p>
      ) : (
        <>
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-md p-6 mb-5 max-w-3xl mx-auto flex items-center gap-6"
            >

              <img
                src={item.image}
                alt={item.name}
                onClick={() => navigate(`/products/${item.id}`)}
                className="w-28 h-28 object-cover rounded-lg cursor-pointer"
              />

              <div>
                <h2 className="text-xl font-serif font-bold text-[#526344]">
                  {item.name}
                </h2>

                <p className="text-[#8B6045] mt-2">
                  Price: ₹{item.price}
                </p>

                <div className="flex items-center gap-4 mt-4">

                  <button
                    onClick={() => handleDecrease(item)}
                    className="bg-[#526344] text-white px-3 py-1 rounded"
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => handleIncrease(item)}
                    disabled={!(Number(item.stock) > Number(item.quantity))}
                    className="bg-[#526344] text-white px-3 py-1 rounded disabled:opacity-50"
                  >
                    +
                  </button>

                  <button
                    onClick={() => handleRemove(item)}
                    className="bg-[#E8B9B9] text-white px-4 py-2 rounded-lg"
                  >
                    Remove
                  </button>

                </div>
              </div>
            </div>
          ))}

          <div className="bg-white rounded-xl shadow-md p-6 max-w-3xl mx-auto mt-8">

            <h2 className="text-xl font-bold text-[#526344]">
              Total Amount: ₹{totalPrice}
            </h2>

            <button
              onClick={() => navigate("/checkout")}
              className="bg-[#526344] text-white px-8 py-3 rounded-xl mt-5"
            >
              Proceed to Checkout
            </button>

          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
