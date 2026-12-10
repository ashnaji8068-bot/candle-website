
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  fetchProducts,
  addProduct,
  updateProduct,
  deleteProduct
} from "../redux/productsSlice.js";
function AdminProducts() {

  const dispatch = useDispatch();

  const { products, loading } = useSelector(
    (state) => state.products
  );

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [stock, setStock] = useState("");

 
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
 const [category, setCategory] = useState("");

 
  // Fetch Products
  useEffect(() => {
    dispatch(fetchProducts())
      .unwrap()
      .catch((error) => {
        console.log(error);
        toast.error("Unable to load products");
      });
  }, [dispatch]);


  // Clear Form
  const clearForm = () => {
  setName("");
  setPrice("");
  setCostPrice(""); // Add this
  setStock("");
  setCategory("");
  setImage("");
  setDescription("");
  setEditingId(null);
};

  // Add / Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !name ||
      price === "" ||
      costPrice === "" ||
      stock === "" ||
      !category ||
      !image ||
      !description
    ) {
      toast.error("Please fill all fields");
      return;
    }

    if (Number(costPrice) < 0) {
      toast.error("Cost price cannot be negative");
      return;
    }

    if (Number(costPrice) > Number(price)) {
      toast.error("Cost price cannot be greater than selling price");
      return;
    }

    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      toast.error("Stock must be a non-negative whole number");
      return;
    }

    const productData = {
      name,
      price: Number(price),
      costPrice: Number(costPrice),
      stock: Number(stock),
      category,
      image,
      description
    };

    try {
      if (editingId) {
        const existingProduct = products.find(
          (product) => String(product.id) === String(editingId)
        );

        await dispatch(
          updateProduct({ ...existingProduct, ...productData, id: editingId })
        ).unwrap();

        toast.success("Product updated successfully!");
      } else {
        await dispatch(addProduct(productData)).unwrap();

       
        toast.success("Product added successfully!");
      }

      clearForm();

    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  // Edit Product
  const handleEdit = (product) => {
  setName(product.name);
  setPrice(product.price);
  setCostPrice(product.costPrice ?? ""); // Add this
  setStock(product.stock ?? 0);
  setCategory(product.category);
  setImage(product.image);
  setDescription(product.description);

  setEditingId(product.id);

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};

  // Delete Product
 const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmDelete) return;

  try {
    await dispatch(deleteProduct(id)).unwrap();

    toast.success("Product deleted successfully!");

  } catch (error) {
    console.log(error);
    toast.error("Unable to delete product");
  }
};

  

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EAF3F8] flex justify-center items-center">
        <p className="text-xl text-[#526344]">
          Loading Products...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAF3F8] px-6 py-10">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-serif font-bold text-[#526344] mb-8">
          Manage Products
        </h1>

        {/* Product Form */}

        <div className="bg-white rounded-xl shadow-md p-6 mb-10">

          <h2 className="text-2xl font-serif font-bold text-[#526344] mb-6">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

         

          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>
                <label className="block mb-2 text-gray-700">
                  Product Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter product name"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>

              <div>
                <label className="block mb-2 text-gray-700">
                  Price
                </label>

                <input
                  type="number"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter price"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>

              <div>
  <label className="block mb-2 text-gray-700">
    Cost Price
  </label>

  <input
    type="number"
    min="0"
    value={costPrice}
    onChange={(e) => setCostPrice(e.target.value)}
    placeholder="Enter product cost price"
    className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
  />
</div>
              <div>
                <label className="block mb-2 text-gray-700">
                  Stock Quantity
                </label>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="Enter available quantity"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">
                  Category
                </label>

                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Scented / Floral / Decorative"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>

              <div>
                <label className="block mb-2 text-gray-700">
                  Image URL
                </label>

                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Enter image path"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block mb-2 text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter product description"
                  rows="3"
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-[#526344]"
                />
              </div>

            </div>

            <div className="flex gap-4 mt-6">

              <button
                type="submit"
                className="bg-[#526344] text-white px-6 py-3 rounded-lg hover:bg-[#405235]"
              >
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={clearForm}
                  className="bg-gray-400 text-white px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </div>

        {/* Product List */}

        <div className="bg-white rounded-xl shadow-md p-6">

          <h2 className="text-2xl font-serif font-bold text-[#526344] mb-6">
            All Products ({products.length})
          </h2>

          
          {products.length === 0 ? (

            <p className="text-center text-gray-500 py-6">
              No products available.
            </p>

          ) : (

            <>

              {/* Product Table */}

              <div className="overflow-x-auto">

                <table className="w-full border-collapse">

                  <thead>
                    <tr className="bg-[#EAF3F8] text-[#526344]">

                      <th className="p-4 text-left border">
                        Image
                      </th>

                      <th className="p-4 text-left border">
                        Product Name
                      </th>

                      <th className="p-4 text-left border">
                        Price
                      </th>

                      <th className="p-4 text-left border">
                        Cost Price
                      </th>

                      <th className="p-4 text-left border">
                        Stock
                      </th>

                      <th className="p-4 text-left border">
                        Category
                      </th>

                      <th className="p-4 text-left border">
                        Description
                      </th>

                      <th className="p-4 text-center border">
                        Actions
                      </th>

                    </tr>
                  </thead>

                  <tbody>
                    

                    {products.map((product) => ( 

                      <tr
                        key={product.id}
                        className="hover:bg-gray-50"
                      >

                        <td className="p-3 border">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 object-contain mx-auto"
                          />
                        </td>

                        <td className="p-3 border font-semibold text-[#526344]">
                          {product.name}
                        </td>

                        <td className="p-3 border">
                          ₹{product.price}
                        </td>

                        <td className="p-3 border">
                          ₹{product.costPrice ?? 0}
                        </td>

                        <td className="p-3 border">
                          <span>{Number(product.stock) || 0}</span>
                          <span
                            className={`block text-sm ${
                              Number(product.stock) > 0
                                ? "text-green-700"
                                : "text-red-600"
                            }`}
                          >
                            {Number(product.stock) > 0 ? "In stock" : "Out of stock"}
                          </span>
                        </td>

                        <td className="p-3 border">
                          {product.category}
                        </td>

                        <td className="p-3 border">
                          {product.description}
                        </td>

                        <td className="p-3 border">

                          <div className="flex justify-center gap-2">

                            <button
                              onClick={() => handleEdit(product)}
                              className="bg-[#526344] text-white px-3 py-2 rounded-lg"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(product.id)}
                              className="bg-red-500 text-white px-3 py-2 rounded-lg"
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

             

            </>

          )}

        </div>

      </div>

    </div>
  );
}

export default AdminProducts;
