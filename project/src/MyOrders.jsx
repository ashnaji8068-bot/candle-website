
import { useState, useEffect } from "react";

function MyOrders() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder,setSortOrder]=useState("newest")

const sortedOrders=[...orders].sort((a,b)=>{
if (sortOrder==="newest"){
  return new Date(b.orderDate)-new Date(a.orderDate)
}
if (sortOrder==="oldest"){
  return new Date(a.orderDate)-new Date(b.orderDate)
}
return 0;
}
)

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser")
  );

  useEffect(() => {

    const fetchOrders = async () => {

      try {

        const response = await fetch(
          "http://localhost:5000/orders"
        );

        const data = await response.json();

        const userOrders = data.filter(
          (order) => order.userId === currentUser?.id
        );

        setOrders(userOrders);

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }

    };

    fetchOrders();

  }, [currentUser?.id]);

  if (loading) {
    return <p className="text-center p-10">Loading orders...</p>;
  }

  return (

    <div className="min-h-screen bg-[#EAF3F8] px-6 md:px-16 py-10">

      <h1 className="text-3xl font-bold text-[#526344] mb-8">
        My Orders
      </h1>
      <div className="flex justify-end mb-4">
      <select
      value={sortOrder}
      onChange={(e)=>{setSortOrder(e.target.value)}}>
       
      <option value="newest">latest</option>
      <option value="oldest">oldest</option>
      </select>
</div>
      {sortedOrders.length === 0 ? (

        <div className="bg-white rounded-2xl p-10 text-center">

          <h2 className="text-xl font-semibold text-gray-600">
            No Orders Yet!
          </h2>

          <p className="text-gray-500 mt-2">
            Your orders will appear here.
          </p>

        </div>

      ) : (

        <div className="space-y-6">

          {sortedOrders.map((order) => (

            <div
              key={order.id}
              className="bg-white rounded-2xl p-6 shadow"
            >

              <div className="flex justify-between flex-wrap gap-3 border-b pb-4">

                <div>
                  <h2 className="font-semibold text-[#526344]">
                    Order #{order.id}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>

                <span className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm">
                  {order.status}
                </span>

              </div>

              <div className="py-4 space-y-4">

                {order.items.map((item, index) => (

                  <div
                    key={item.id ?? index}
                    className="flex items-center gap-4"
                  >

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

                    <p className="ml-auto font-semibold">
                      ₹{item.price * item.quantity}
                    </p>

                  </div>

                ))}

              </div>

              <div className="border-t pt-4 flex justify-between">

                <span className="font-semibold">
                  Total Amount
                </span>

                <span className="font-bold text-[#526344]">
                  ₹{order.total}
                </span>

              </div>

              <div className="mt-4 text-sm text-gray-500">
                <p>Delivery Name: {order.customerName}</p>
                <p>Phone: {order.phone}</p>
                <p>Address: {order.address}</p>
              </div>

            </div>

          ))}

        </div>

      )}

    </div>

  );

}

export default MyOrders;
