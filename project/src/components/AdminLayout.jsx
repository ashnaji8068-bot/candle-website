
import { NavLink, useNavigate } from "react-router-dom";

function AdminLayout({ children }) {

  const navigate = useNavigate();

  const handleLogout = () => {
  localStorage.removeItem("currentUser");
  navigate("/login", { replace: true });
};

  const navLinkStyle = ({ isActive }) =>
    `block px-4 py-3 rounded-lg transition ${
      isActive
        ? "bg-[#526344] text-white"
        : "text-gray-700 hover:bg-[#EAF3F8]"
    }`;

  return (

    <div className="min-h-screen bg-[#EAF3F8] flex flex-col md:flex-row">

      {/* Sidebar */}

      <aside className="w-full md:w-64 bg-white shadow-md p-5 md:sticky md:top-0 md:h-screen md:self-start md:shrink-0 md:overflow-y-auto">

        <h1 className="text-2xl font-serif font-bold text-[#526344] mb-2">
          GLOW THEORY
        </h1>

        <p className="text-sm text-gray-500 mb-8">
          Admin Panel
        </p>

        <nav className="space-y-3">

          <NavLink
            to="/admin-dashboard"
            className={navLinkStyle}
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/admin-products"
            className={navLinkStyle}
          >
            Products
          </NavLink>

          <NavLink
            to="/admin-users"
            className={navLinkStyle}
          >
            Users
          </NavLink>

          <NavLink
            to="/admin-orders"
            className={navLinkStyle}
          >
            Orders
          </NavLink>

        </nav>

      </aside>

      {/* Main Content */}

      <div className="flex-1 min-w-0">

        {/* Header */}

        <header className="bg-white shadow-sm px-6 py-5">

          <h2 className="text-xl font-semibold text-[#526344]">
            Admin Dashboard
          </h2>

          <button
            onClick={handleLogout}
            className="bg-[#526344] text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>

        </header>

        {/* Page Content */}

        <main className="p-6">
          {children}
        </main>

      </div>

    </div>

  );

}

export default AdminLayout;
