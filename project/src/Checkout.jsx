
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearCart } from "./redux/cartSlice.js";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

function Checkout() {

  const cartItems = useSelector(
    (state) => state.cart.items
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState(
    "Cash on Delivery"
  );

  const location = useLocation();

const buyNowProduct = location.state?.buyNowProduct;

const checkoutItems = buyNowProduct
  ? [{ ...buyNowProduct, quantity: 1 }]
  : cartItems;

  const total = checkoutItems.reduce(
  (sum, item) => sum + item.price * item.quantity,
  0
);

  const handleOrder = async () => {
    if (loading) return;

    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.warning("Please fill all fields");
      return;
    }


    if (checkoutItems.length === 0) {
  toast.warning("Your cart is empty");
  return;
}

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

   const order = {
  userId: currentUser.id,
  customerName: name.trim(),
  phone: phone.trim(),
  address: address.trim(),
  paymentMethod: paymentMethod,
  orderDate: new Date().toISOString(),

  items: checkoutItems.map((item) => ({
    ...item,
    costPrice: Number(item.costPrice || 0)
  })),

  total: total,

  status: "Pending"
};

let reservedProducts = [];
let orderCreated = false;

    try {
      setLoading(true);

  const productsResponse = await fetch("http://localhost:5000/products");

  if (!productsResponse.ok) {
    throw new Error("Unable to verify product stock. Please try again.");
  }

  const products = await productsResponse.json();
  const requestedQuantities = new Map();

  checkoutItems.forEach((item) => {
    const productId = String(item.id);
    requestedQuantities.set(
      productId,
      (requestedQuantities.get(productId) || 0) + Number(item.quantity)
    );
  });

  const productsToReserve = [];

  for (const [productId, quantity] of requestedQuantities) {
    const product = products.find(
      (availableProduct) => String(availableProduct.id) === productId
    );
    const stock = Number(product?.stock);

    if (!product || !Number.isFinite(stock) || stock <= 0) {
      throw new Error(`${product?.name || "A product"} is out of stock`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > stock) {
      throw new Error(
        `Only ${stock} ${product.name} available. Please update your cart.`
      );
    }

    productsToReserve.push({ product, quantity, stock });
  }

  for (const { product, quantity, stock } of productsToReserve) {
    reservedProducts.push({ id: product.id, stock });

    const stockResponse = await fetch(
      `http://localhost:5000/products/${product.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: stock - quantity }),
      }
    );

    if (!stockResponse.ok) {
      throw new Error(`Unable to reserve stock for ${product.name}`);
    }
  }

      const response = await fetch(
        "http://localhost:5000/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(order)
        }
      );

      if (!response.ok) {
        throw new Error("Unable to place order");
      }

      orderCreated = true;

      toast.success("Order placed successfully!");

      if (!buyNowProduct) {
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser")
  );

  const cartResponse = await fetch("http://localhost:5000/carts");
  const allCarts = await cartResponse.json();
  const cartData = allCarts.filter(
    (item) => String(item.userId) === String(currentUser.id)
  );

  await Promise.all(
    cartData.map((item) =>
      fetch(`http://localhost:5000/carts/${item.id}`, {
        method: "DELETE"
      })
    )
  );

  dispatch(clearCart());
}
      navigate("/my-orders");

    } catch (error) {
      console.log(error);
      if (!orderCreated) {
        const rollbackResults = await Promise.allSettled(
          reservedProducts.map(({ id, stock }) =>
            fetch(`http://localhost:5000/products/${id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ stock }),
            })
          )
        );

        if (
          rollbackResults.some(
            (result) => result.status === "rejected" || !result.value.ok
          )
        ) {
          toast.error("Order failed and stock could not be fully restored");
        }
      }

      toast.error(error.message || "Something went wrong");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="min-h-screen bg-[#EAF3F8] px-6 md:px-16 py-10">

      <h1 className="text-3xl font-bold text-[#526344] mb-8">
        Checkout
      </h1>

      <div className="grid md:grid-cols-2 gap-10">

        {/* Customer Details and Payment */}

        <div className="bg-white rounded-2xl p-8 shadow">

          <h2 className="text-xl font-semibold text-[#526344] mb-6">
            Delivery Details
          </h2>

          <label className="block mb-2">
            Full Name
          </label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full border rounded-xl p-3 mb-5"
          />

          <label className="block mb-2">
            Phone Number
          </label>

          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="w-full border rounded-xl p-3 mb-5"
          />

          <label className="block mb-2">
            Delivery Address
          </label>

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your full address"
            rows="4"
            className="w-full border rounded-xl p-3 mb-5"
          />

          {/* Payment Method */}

          <div className="border-t pt-5 mt-3">

            <h2 className="text-xl font-semibold text-[#526344] mb-4">
              Select Payment Method
            </h2>

            <div className="space-y-4">

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="Cash on Delivery"
                  checked={paymentMethod === "Cash on Delivery"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>Cash on Delivery</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="UPI"
                  checked={paymentMethod === "UPI"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>UPI (Demo)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="Card Payment"
                  checked={paymentMethod === "Card Payment"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>Card Payment (Demo)</span>
              </label>

            </div>

          </div>

        </div>

        {/* Order Summary */}

        <div className="bg-white rounded-2xl p-8 shadow">

          <h2 className="text-xl font-semibold text-[#526344] mb-6">
            Order Summary
          </h2>

          {checkoutItems.map((item) => (

            <div
              key={item.id}
              className="flex items-center justify-between gap-4 border-b py-4"
            >

              <div className="flex items-center gap-4">

                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 object-contain"
                />

                <div>
                  <h3 className="font-medium">
                    {item.name}
                  </h3>

                  <p className="text-gray-500 text-sm">
                    Quantity: {item.quantity}
                  </p>
                </div>

              </div>

              <p className="font-semibold">
                ₹{item.price * item.quantity}
              </p>

            </div>

          ))}

          <div className="flex justify-between mt-6 text-lg font-bold">
            <span>Total Amount</span>

            <span className="text-[#526344]">
              ₹{total}
            </span>
          </div>

          <div className="mt-4 text-sm text-gray-500">
            Payment: {paymentMethod}
          </div>

          <button
            onClick={handleOrder}
            disabled={loading || checkoutItems.length === 0}
            className="w-full bg-[#526344] text-white py-3 rounded-xl mt-8 hover:bg-[#405036] disabled:opacity-50"
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

        </div>

      </div>

    </div>

  );

}

export default Checkout;
