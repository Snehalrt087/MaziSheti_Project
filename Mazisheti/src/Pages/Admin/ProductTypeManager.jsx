import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ProductManager() {
  const [view, setView] = useState("addType");
  const [productTypes, setProductTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [newType, setNewType] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState(null);

  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:8082";

  // ===================== FETCH DATA =====================
  const fetchProductTypes = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/admin/product-types`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProductTypes(res.data);
    } catch {
      toast.error("Error fetching product types");
    }
  };

  const fetchAllProducts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
    } catch {
      toast.error("Error fetching products");
    }
  };

  useEffect(() => {
    fetchProductTypes();
    fetchAllProducts();
  }, []);

  // ===================== ADD PRODUCT TYPE =====================
  const handleAddType = async () => {
    if (!newType.trim() || !newImage) {
      toast.error("Please enter a name and select an image");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("name", newType);
      formData.append("image", newImage);

      await axios.post(`${BASE_URL}/api/admin/product-types`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("✅ Product type added successfully");
      setNewType("");
      setNewImage(null);
      setNewImagePreview(null);
      fetchProductTypes();
    } catch {
      toast.error("Error adding product type");
    }
  };

  // ===================== DELETE PRODUCT TYPE =====================
  const handleDeleteType = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product type?"))
      return;
    try {
      await axios.delete(`${BASE_URL}/api/admin/product-types/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Product type deleted");
      fetchProductTypes();
    } catch {
      toast.error("Error deleting product type");
    }
  };

  // ===================== ENABLE / DISABLE PRODUCT =====================
  const toggleProductStatus = async (productId, isActive) => {
    try {
      const url = isActive
        ? `${BASE_URL}/api/products/disable/${productId}`
        : `${BASE_URL}/api/products/enable/${productId}`;
      await axios.put(url, {}, { headers: { Authorization: `Bearer ${token}` } });
      toast.success(`Product ${isActive ? "disabled" : "enabled"} successfully`);
      fetchAllProducts();
      setSelectedProduct(null);
    } catch {
      toast.error("Error updating product status");
    }
  };

  const filteredProducts = selectedType
    ? products.filter((p) => p.productType === selectedType.name)
    : [];

  // ===================== COMPONENT RENDER =====================
  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <ToastContainer />
      <h2 className="text-4xl font-bold text-center text-green-700 mb-8">
        🛒 Product Management Dashboard
      </h2>

      {/* ======== NAVIGATION TABS ======== */}
      <div className="flex justify-center mb-8 space-x-4">
        <button
          onClick={() => setView("addType")}
          className={`px-6 py-2 rounded-full font-medium ${
            view === "addType"
              ? "bg-green-600 text-white shadow"
              : "bg-white border border-green-400 text-green-700 hover:bg-green-50"
          }`}
        >
          ➕ Add Product Type
        </button>
        <button
          onClick={() => setView("vendorProducts")}
          className={`px-6 py-2 rounded-full font-medium ${
            view === "vendorProducts"
              ? "bg-green-600 text-white shadow"
              : "bg-white border border-green-400 text-green-700 hover:bg-green-50"
          }`}
        >
          📦 Vendor Products
        </button>
      </div>

      {/* =================== ADD PRODUCT TYPE =================== */}
      {view === "addType" && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-6 border border-green-100">
          <h3 className="text-2xl font-semibold text-green-700 mb-4">
            🧩 Add Product Type
          </h3>

          {/* FORM */}
          <div className="space-y-3 mb-6">
            <input
              type="text"
              placeholder="Enter product type name"
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-green-400"
            />
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files[0];
                setNewImage(file);
                setNewImagePreview(file ? URL.createObjectURL(file) : null);
              }}
              className="w-full border border-gray-300 p-2 rounded"
            />
            {newImagePreview && (
              <img
                src={newImagePreview}
                alt="Preview"
                className="w-24 h-24 object-cover rounded border"
              />
            )}
            <button
              onClick={handleAddType}
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
            >
              Add Product Type
            </button>
          </div>

          {/* TYPE LIST */}
          <div className="space-y-3">
            {productTypes.map((type) => (
              <div
                key={type.id}
                className="flex items-center justify-between border p-3 rounded-lg hover:bg-green-50 transition"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={type.imageUrl || "https://via.placeholder.com/80"}
                    alt={type.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <span className="font-medium text-gray-800">{type.name}</span>
                </div>
                <button
                  onClick={() => handleDeleteType(type.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================== VENDOR PRODUCTS =================== */}
      {view === "vendorProducts" && (
        <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-lg p-6 border border-green-100">
          <h3 className="text-2xl font-semibold text-green-700 mb-4">
            📦 Vendor Products
          </h3>

          {/* FILTER BUTTONS */}
          <div className="flex flex-wrap gap-3 mb-6">
            {productTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-2 rounded-full border text-sm font-medium ${
                  selectedType?.id === type.id
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-green-700 hover:bg-green-100"
                }`}
              >
                {type.name}
              </button>
            ))}
            {selectedType && (
              <button
                onClick={() => setSelectedType(null)}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm"
              >
                ✕ Clear Filter
              </button>
            )}
          </div>

          {/* PRODUCT GRID */}
          {selectedType ? (
            filteredProducts.length === 0 ? (
              <p className="text-gray-600 text-center">
                No products found for this category.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProduct(p)}
                    className="border rounded-xl shadow-sm hover:shadow-lg transition bg-gray-50 p-4 cursor-pointer"
                  >
                    <img
                      src={p.imageUrl || "/placeholder.png"}
                      alt={p.productName}
                      className="h-40 w-full object-contain mb-3"
                    />
                    <h4 className="text-lg font-semibold text-green-700 truncate">
                      {p.productName}
                    </h4>
                    <p className="text-sm text-gray-600 truncate">
                      ₹{p.price} • {p.brandName}
                    </p>
                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-xs ${
                        p.active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {p.active ? "Active" : "Disabled"}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <p className="text-gray-600 text-center">
              Select a category to view products
            </p>
          )}
        </div>
      )}

      {/* =================== PRODUCT DETAILS MODAL =================== */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4"
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full relative p-8 bg-opacity-95 backdrop-blur-md"
            >
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 text-gray-500 text-2xl hover:text-red-500 transition"
              >
                ✕
              </button>

              <div className="flex flex-col md:flex-row gap-10">
                <div className="relative w-full md:w-1/3">
                  <div className="absolute inset-0 bg-gradient-to-tr from-green-100 to-green-200 rounded-xl blur-lg opacity-50"></div>
                  <img
                    src={selectedProduct.imageUrl || "https://via.placeholder.com/300"}
                    alt={selectedProduct.productName}
                    className="relative z-10 w-full h-72 object-contain rounded-xl"
                  />
                </div>

                <div className="flex-1 space-y-4">
                  <h3 className="text-3xl font-bold text-green-700 border-b pb-2">
                    {selectedProduct.productName}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-gray-700">
                    <p>
                      <b>💼 Brand:</b> {selectedProduct.brandName || "N/A"}
                    </p>
                    <p>
                      <b>💰 Price:</b> ₹{selectedProduct.price}
                    </p>
                    <p>
                      <b>📦 Stock:</b> {selectedProduct.stockQuantity}
                    </p>
                    <p>
                      <b>🏷️ Category:</b> {selectedProduct.productType}
                    </p>
                    <p>
                      <b>🔢 Batch:</b> {selectedProduct.batchNumber || "N/A"}
                    </p>
                    <p>
                      <b>🧪 Ingredient:</b>{" "}
                      {selectedProduct.activeIngredient || "N/A"}
                    </p>
                    <p>
                      <b>🦠 Effective Against:</b>{" "}
                      {selectedProduct.effectiveAgainst || "N/A"}
                    </p>
                    <p>
                      <b>🌿 Benefits:</b> {selectedProduct.benefits || "N/A"}
                    </p>
                    <p>
                      <b>💊 Dosage:</b> {selectedProduct.dosage || "N/A"}
                    </p>
                    <p>
                      <b>👨‍🌾 Vendor:</b> {selectedProduct.vendorName || "N/A"}
                    </p>
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={() =>
                        toggleProductStatus(
                          selectedProduct.id,
                          selectedProduct.active
                        )
                      }
                      className={`px-8 py-2 rounded-full text-white font-semibold shadow-md transition ${
                        selectedProduct.active
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {selectedProduct.active
                        ? "🚫 Disable Product"
                        : "✅ Enable Product"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
