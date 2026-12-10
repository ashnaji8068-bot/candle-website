
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";



import {
  fetchUsers,
  deleteUser,
  updateUserStatus
} from "../redux/usersSlice.js";


function AdminUsers() {
  const dispatch = useDispatch();
  const { users, loading } = useSelector(
    (state) => state.users
  );

  

  // Fetch Users
  useEffect(() => {
    dispatch(fetchUsers())
      .unwrap()
      .catch((error) => {
        console.log(error);
        toast.error("Unable to load users");
      });
  }, [dispatch]);

  // Delete User
  const handleDelete = async (id) => {
  const user = users.find((item) => item.id === id);

  if (!user) return;

  if (user.role === "admin") {
    toast.error("Admin account cannot be deleted");
    return;
  }

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this user?"
  );

  if (!confirmDelete) return;

  try {
    await dispatch(deleteUser(id)).unwrap();

    toast.success("User deleted successfully!");

  } catch (error) {
    console.log(error);
    toast.error("Unable to delete user");
  }
};

  // Block / Unblock User
 const handleBlock = async (user) => {
  try {
    await dispatch(updateUserStatus(user)).unwrap();

    toast.success(
      user.isBlocked
        ? "User unblocked successfully!"
        : "User blocked successfully!"
    );

  } catch (error) {
    console.log(error);
    toast.error("Unable to update user status");
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF3F8] flex justify-center items-center">
        <p className="text-xl text-[#526344]">
          Loading Users...
        </p>
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-[#EAF3F8] px-6 py-10">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-serif font-bold text-[#526344] mb-8">
          Manage Users
        </h1>

        <div className="bg-white rounded-xl shadow-md p-6">

          <h2 className="text-2xl font-serif font-bold text-[#526344] mb-6">
            All Users ({users.filter(user => user.role !== "admin").length})
          </h2>
         

          {users.filter(user => user.role !== "admin").length === 0 ? (

            <p className="text-center text-gray-500 py-6">
              No users available.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b text-[#526344]">
                    <th className="py-3 px-3">Name</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Phone</th>
                    <th className="py-3 px-3">Address</th>
                    <th className="py-3 px-3">Action</th>
                  </tr>
                </thead>

                <tbody>

                  {users
                    .filter(user => user.role !== "admin")
                    .map((user) => (

                    <tr
                      key={user.id}
                      className="border-b last:border-none"
                    >

                      <td className="py-4 px-3">
                        {user.name}
                      </td>

                      <td className="py-4 px-3">
                        {user.email}
                      </td>

                      <td className="py-4 px-3">
                        {user.phone || "N/A"}
                      </td>

                      <td className="py-4 px-3">
                        {user.address || "N/A"}
                      </td>

                      <td className="py-4 px-3">
                        <div className="flex gap-2 flex-wrap">

                          <button
                            onClick={() => handleBlock(user)}
                            className={`text-white px-4 py-2 rounded-lg ${
                              user.isBlocked
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-yellow-500 hover:bg-yellow-600"
                            }`}
                          >
                            {user.isBlocked ? "Unblock" : "Block"}
                          </button>

                          <button
                            onClick={() => handleDelete(user.id)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                          >
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>

  );
}

export default AdminUsers;
