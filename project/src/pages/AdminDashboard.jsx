
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchProducts } from "../redux/productsSlice.js";
import { fetchUsers } from "../redux/usersSlice.js";
import { fetchOrders } from "../redux/ordersSlice.js";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function AdminDashboard() {

  const dispatch = useDispatch();

  // Get data from Redux store
  const { products, loading: productsLoading } = useSelector(
    (state) => state.products
  );

  const { users, loading: usersLoading } = useSelector(
    (state) => state.users
  );

  const { orders, loading: ordersLoading } = useSelector(
    (state) => state.orders
  );

  // Fetch dashboard data
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchUsers());
    dispatch(fetchOrders());
  }, [dispatch]);

  const loading =
    productsLoading || usersLoading || ordersLoading;

  // Calculate order total
  const getOrderTotal = (order) => {
    if (order.totalAmount != null) return Number(order.totalAmount);
    if (order.totalPrice != null) return Number(order.totalPrice);
    if (order.total != null) return Number(order.total);

    if (Array.isArray(order.items)) {
      return order.items.reduce(
        (total, item) =>
          total + Number(item.price || 0) * Number(item.quantity || 1),
        0
      );
    }

    return 0;
  };

  // Filter active/completed orders (exclude cancelled orders)
  const completedOrders = orders.filter(
    (order) => String(order.status || "").toLowerCase() !== "cancelled"
  );

  // Calculate total revenue (total sales amount)
  const totalRevenue = completedOrders.reduce(
    (total, order) => total + getOrderTotal(order),
    0
  );

  // Calculate total cost price of sold products from database
  const totalCost = completedOrders.reduce((total, order) => {
    const orderCost = (order.items || []).reduce((sum, item) => {
      const product = products.find(
        (product) => String(product.id) === String(item.productId ?? item.id)
      );

      const costPrice =
        Number(item.costPrice) > 0
          ? Number(item.costPrice)
          : Number(product?.costPrice || 0);

      return sum + costPrice * Number(item.quantity || 1);
    }, 0);

    return total + orderCost;
  }, 0);

  // Calculate total profit (Revenue minus cost price of products sold)
  const totalProfit = totalRevenue - totalCost;

  // Calculate total products sold
  const totalProductsSold = completedOrders.reduce((total, order) => {
    const orderQuantity = (order.items || []).reduce(
      (sum, item) => sum + Number(item.quantity || 1),
      0
    );

    return total + orderQuantity;
  }, 0);

  // Calculate monthly sales
  const monthlySales = {};

  completedOrders.forEach((order) => {
    if (order.orderDate) {
      const date = new Date(order.orderDate);

      const month = date.toLocaleString("en-US", {
        month: "short",
        year: "numeric"
      });

      monthlySales[month] =
        (monthlySales[month] || 0) + getOrderTotal(order);
    }
  });

const salesData = Object.entries(monthlySales).map(
  ([month, sales]) => ({
    month,
    sales
  })
);




  // Get recent orders
  const recentOrders = [...orders].slice(-5).reverse();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF3F8] flex justify-center items-center">
        <p className="text-[#526344] text-xl">
          Loading Dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 py-10">

      <div className="max-w-6xl mx-auto">

        {/* Dashboard Heading */}
<div className="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">

  <div>
    <h1 className="text-3xl font-serif font-bold text-[#526344]">
      Admin Dashboard
    </h1>

    <p className="text-gray-600 mt-2">
      Welcome to GLOW THEORY Admin Panel
    </p>
  </div>


</div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-gray-500">
              Total Products
            </h2>

            <p className="text-3xl font-bold text-[#526344] mt-3">
              {products.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-gray-500">
              Total Users
            </h2>

            <p className="text-3xl font-bold text-[#8B6045] mt-3">
              {users.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-gray-500">
              Total Orders
            </h2>

            <p className="text-3xl font-bold text-[#526344] mt-3">
              {orders.length}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-gray-500">
              Total Revenue
            </h2>

            <p className="text-3xl font-bold text-[#8B6045] mt-3">
              ₹{totalRevenue}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
  <h2 className="text-gray-500">
    Total Profit
  </h2>

  <p className="text-3xl font-bold text-[#526344] mt-3">
    ₹{totalProfit}
  </p>
</div>

<div className="bg-white rounded-xl shadow-md p-6">
  <h2 className="text-gray-500">
    Products Sold
  </h2>

  

  <p className="text-3xl font-bold text-[#8B6045] mt-3">
    {totalProductsSold}
  </p>
</div>

        </div>
        <div className="bg-[#F0F7FA] rounded-2xl p-6 shadow-sm border border-[#DCEAF0]">
  <h2 className="text-xl font-semibold text-[#526B78] mb-1">
    Monthly Sales
  </h2>

  <p className="text-sm text-[#91A3AC] mb-6">
    Your store sales overview
  </p>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart
      data={salesData}
      margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
    >
      <CartesianGrid
        strokeDasharray="3 3"
        stroke="#DCEAF0"
        vertical={false}
      />

      <XAxis
        dataKey="month"
        axisLine={false}
        tickLine={false}
        tick={{ fill: "#8298A3", fontSize: 12 }}
      />

      <YAxis
        axisLine={false}
        tickLine={false}
        tick={{ fill: "#8298A3", fontSize: 12 }}
      />

      <Tooltip
        contentStyle={{
          backgroundColor: "#FFFFFF",
          border: "1px solid #DCEAF0",
          borderRadius: "12px",
        }}
      />

      <Bar
        dataKey="sales"
        fill="#91BDB2"
        radius={[8, 8, 0, 0]}
        barSize={45}
      />
    </BarChart>
  </ResponsiveContainer>
</div>


        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-md p-6 mt-10">

          <h2 className="text-2xl font-serif font-bold text-[#526344] mb-6">
            Recent Orders
          </h2>

          {recentOrders.length === 0 ? (

            <p className="text-center text-gray-500 py-6">
              No orders available yet.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-[#526344]">

                    <th className="py-3 px-2">
                      Order ID
                    </th>

                    <th className="py-3 px-2">
                      Customer
                    </th>

                    <th className="py-3 px-2">
                      Amount
                    </th>

                    <th className="py-3 px-2">
                      Status
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {recentOrders.map((order) => {

                    const customer = users.find(
                      (user) => user.id === order.userId
                    );

                    return (
                      <tr
                        key={order.id}
                        className="border-b last:border-none"
                      >

                        <td className="py-4 px-2">
                          #{order.id}
                        </td>

                        <td className="py-4 px-2">
                          {order.name ||
                            order.userName ||
                            customer?.name ||
                            customer?.email ||
                            "Customer"}
                        </td>

                        <td className="py-4 px-2">
                          ₹{getOrderTotal(order)}
                        </td>

                        <td className="py-4 px-2">

                          <span className="bg-[#EAF3F8] text-[#526344] px-3 py-1 rounded-full text-sm">
                            {order.status || "Pending"}
                          </span>

                        </td>

                      </tr>
                    );

                  })}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;
