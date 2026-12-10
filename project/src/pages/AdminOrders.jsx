
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  fetchOrders,
  updateOrderStatus
} from "../redux/ordersSlice.js";

function AdminOrders() {
  const dispatch = useDispatch();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

  const { orders, loading } = useSelector(
    (state) => state.orders
  );

  // Latest orders first
  const latestOrders = [...orders].reverse();

  // Filter orders based on selected status
  const filteredOrders = latestOrders.filter((order) => {

    const matchStatus=
    statusFilter === "All"
      ? true
      : (order.status || "Pending") === statusFilter;
      return matchStatus
  });

  // Update order status
  const handleStatusChange = async (id, status) => {
    try {
      await dispatch(
        updateOrderStatus({ id, status })
      ).unwrap();

      toast.success("Order status updated successfully");
    } catch (error) {
      console.log(error);
      toast.error("Unable to update order status");
    }
  };

  // Fetch Orders
  useEffect(() => {
    dispatch(fetchOrders())
      .unwrap()
      .catch((error) => {
        console.log(error);
        toast.error("Unable to load orders");
      });
  }, [dispatch]);

 
  


  // Loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF3F8] flex justify-center items-center">
        <p className="text-xl text-[#526344]">
          Loading Orders...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 py-10">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-serif font-bold text-[#526344] mb-8">
          Manage Orders
        </h1>

        <div className="bg-white rounded-xl shadow-md p-6">

          <h2 className="text-2xl font-serif font-bold text-[#526344] mb-6">
            Orders ({filteredOrders.length})
          </h2>
           
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {setStatusFilter(e.target.value)}}
            className="border border-gray-300 rounded-lg px-3 py-2 mb-6"
          >
            <option value="All">All Orders</option>
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          

          {/* Orders List */}
          {orders.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              No orders available.
            </p>
          ) : filteredOrders.length === 0 ? (
            
            <p className="text-center text-gray-500 py-8">
              No orders found for this status.
            </p>
          ) : (
            
            <div className="space-y-6">
             

              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-xl p-5"
                >

                  {/* Order Details */}
                  <div className="flex flex-wrap justify-between gap-4 mb-4">

                    <div>
                      <h3 className="text-lg font-bold text-[#526344]">
                        Order ID: {order.id}
                      </h3>

                      <p className="text-gray-600 mt-1">
                        Customer: {order.customerName}
                      </p>

                      <p className="text-gray-600">
                        Phone: {order.phone || "N/A"}
                      </p>

                      <button
                        onClick={() =>
                          setSelectedOrder(
                            selectedOrder?.id === order.id ? null : order
                          )
                        }
                        className="bg-[#526344] text-white px-4 py-2 rounded-lg mt-3"
                      >
                        {selectedOrder?.id === order.id
                          ? "Hide Details"
                          : "View Details"}
                      </button>
                    </div>

                    <div>
                      <p className="text-gray-600">
                        Date: {
                          order.orderDate
                            ? new Date(order.orderDate).toLocaleDateString()
                            : "N/A"
                        }
                      </p>

                      <div className="mt-2">
                        <label className="font-semibold text-[#526344]">
                          Order Status:
                        </label>

                        {/* Update Status */}
                        <select
                          value={order.status || "Pending"}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          className="border border-gray-300 rounded-lg px-3 py-2 mt-2"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                  </div>

                  {/* Products */}
                  <div className="border-t border-gray-200 pt-4">

                    <h4 className="font-bold text-[#526344] mb-3">
                      Ordered Products
                    </h4>

                    {order.items?.map((item, index) => (
                      <div
                        key={item.id ?? index}
                        className="flex justify-between items-center py-2"
                      >
                        <div>
                          <p className="font-medium">
                            {item.name}
                          </p>

                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-medium">
                          ₹{Number(item.price || 0) * Number(item.quantity || 1)}
                        </p>
                      </div>
                    ))}

                    

                  </div>

                  {/* Total */}
                  <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">

                    <span className="font-bold text-[#526344]">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-[#526344]">
                      ₹{Number(order.total || 0).toFixed(2)}
                    </span>

                  </div>

                  





                  {/* Selected Order Details */}
                  {selectedOrder?.id === order.id && (
                    <div className="bg-[#EAF3F8] rounded-xl p-6 mt-6">

                      <h2 className="text-xl font-bold text-[#526344] mb-4">
                        Order Details
                      </h2>

                      <p>Order ID: {selectedOrder.id}</p>
                      <p>Customer: {selectedOrder.customerName}</p>
                      <p>Phone: {selectedOrder.phone || "N/A"}</p>
                      <p>Status: {selectedOrder.status || "Pending"}</p>

                      <h3 className="font-bold mt-4 mb-2">
                        Products
                      </h3>
                      


                      {selectedOrder.items?.map((item, index) => (
                        <p key={item.id ?? index}>
                          {item.name} - Quantity: {item.quantity} 
                        </p>
                      ))}

                      
                      <p className="font-bold mt-4">
                        Total: ₹{Number(selectedOrder.total || 0).toFixed(2)}
                      </p>
                      
                      

                    </div>
                  )}

                </div>
              ))}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default AdminOrders;
