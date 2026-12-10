
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Profile() {

  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Get current user
  useEffect(() => {

    const currentUser = JSON.parse(
      localStorage.getItem("currentUser")
    );

    if (!currentUser) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    // Fetch user details
    fetch(`http://localhost:5000/users/${currentUser.id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("User not found");
        }
        return res.json();
      })
      .then((data) => {

        setUser(data);

        setName(data.name || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");

      })
      .catch((error) => {
        console.log(error);
        toast.error("Unable to load profile");
      });

  }, [navigate]);

  // Save profile
  const handleSave = async () => {

    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.warning("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      const updatedUser = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim()
      };

      const response = await fetch(
        `http://localhost:5000/users/${user.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(updatedUser)
        }
      );

      if (!response.ok) {
        throw new Error("Update failed");
      }

      const data = await response.json();

      setUser(data);

      // Update localStorage
      localStorage.setItem(
        "currentUser",
        JSON.stringify(data)
      );

      setIsEditing(false);

      toast.success("Profile updated successfully!");

    } catch (error) {

      console.log(error);
      toast.error("Something went wrong");

    } finally {

      setLoading(false);

    }

  };

  // Cancel editing
  const handleCancel = () => {

    setName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");

    setIsEditing(false);

  };

  if (!user) {
    return (
      <h2 className="text-center mt-20 text-[#526344]">
        Loading Profile...
      </h2>
    );
  }

  return (

    <div className="min-h-screen bg-[#EAF3F8] px-6 md:px-16 py-12">

      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-md p-8 md:p-12">

        {/* Heading */}

        <h1 className="text-3xl font-serif font-bold text-[#526344] text-center mb-2">
          My Profile
        </h1>

        <p className="text-center text-gray-500 mb-10">
          Manage your GLOW BERRY account
        </p>

        {/* Profile Icon */}

        <div className="flex justify-center mb-8">

          <div className="w-24 h-24 rounded-full bg-[#EAF3F8] flex items-center justify-center text-4xl">
            👤
          </div>

        </div>

        {/* Name */}

        <div className="mb-6">

          <label className="block text-[#526344] font-semibold mb-2">
            Full Name
          </label>

          <input
            type="text"
            value={name}
            disabled={!isEditing}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-xl p-3 disabled:bg-gray-100"
          />

        </div>

        {/* Email */}

        <div className="mb-6">

          <label className="block text-[#526344] font-semibold mb-2">
            Email Address
          </label>

          <input
            type="email"
            value={email}
            disabled
            className="w-full border rounded-xl p-3 bg-gray-100"
          />

          <p className="text-xs text-gray-400 mt-2">
            Email address cannot be changed.
          </p>

        </div>

        {/* Phone */}

        <div className="mb-6">

          <label className="block text-[#526344] font-semibold mb-2">
            Phone Number
          </label>

          <input
            type="tel"
            value={phone}
            disabled={!isEditing}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            className="w-full border rounded-xl p-3 disabled:bg-gray-100"
          />

        </div>

        {/* Address */}

        <div className="mb-8">

          <label className="block text-[#526344] font-semibold mb-2">
            Delivery Address
          </label>

          <textarea
            value={address}
            disabled={!isEditing}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your delivery address"
            rows="4"
            className="w-full border rounded-xl p-3 disabled:bg-gray-100"
          />

        </div>

        {/* Buttons */}

        {isEditing ? (

          <div className="flex gap-4">

            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-[#526344] text-white py-3 rounded-xl hover:bg-[#405036] disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 bg-[#EBCBD2] text-[#765B46] py-3 rounded-xl hover:bg-[#DDB8C1]"
            >
              Cancel
            </button>

          </div>

        ) : (

          <button
            onClick={() => setIsEditing(true)}
            className="w-full bg-[#526344] text-white py-3 rounded-xl hover:bg-[#405036]"
          >
            Edit Profile
          </button>

        )}

        {/* My Orders */}

        <button
          onClick={() => navigate("/my-orders")}
          className="w-full border border-[#526344] text-[#526344] py-3 rounded-xl mt-4 hover:bg-[#EAF3F8]"
        >
          My Orders
        </button>

      </div>

    </div>

  );

}

export default Profile;
