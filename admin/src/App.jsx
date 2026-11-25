import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  PlusCircle,
  List,
  Trash2,
  UploadCloud,
  Package,
  DollarSign,
  Tag,
  CheckCircle2,
  AlertCircle,
  Search,
} from "lucide-react";
import "./App.css";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL; // Update to match your Express server port
const API_BASE = `${BACKEND_URL}/api/toys`; // Update if your router mount path differs

export default function App() {
  const [activeTab, setActiveTab] = useState("add"); // "add" | "list"
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="admin-layout">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="brand-icon">
            <Package size={20} />
          </div>
          <div>
            <div className="brand-title">ToyStore</div>
            <div className="brand-subtitle">Admin Panel</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-btn ${activeTab === "add" ? "active" : ""}`}
            onClick={() => setActiveTab("add")}
          >
            <PlusCircle size={18} />
            <span>Add Product</span>
          </button>

          <button
            className={`nav-btn ${activeTab === "list" ? "active" : ""}`}
            onClick={() => setActiveTab("list")}
          >
            <List size={18} />
            <span>Inventory List</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === "add" ? (
          <AddToyForm showToast={showToast} />
        ) : (
          <ToyList showToast={showToast} />
        )}
      </main>
    </div>
  );
}

/* ============================================================================
   ADD TOY FORM (POST /add)
   ============================================================================ */
function AddToyForm({ showToast }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [data, setData] = useState({
    Name: "",
    Description: "",
    Price: "",
    Category: "Action Figures",
  });

  const categories = [
    "Action Figures",
    "Board Games",
    "Building Blocks",
    "Plush Toys",
    "Educational",
    "Remote Control Cars",
    "Outdoor",
    "Legos",
    "Sports"

  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      showToast("Please upload a toy image.", "error");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("Name", data.Name);
      formData.append("Description", data.Description);
      formData.append("Price", Number(data.Price));
      formData.append("Category", data.Category);
      formData.append("image", image); // Matches multer upload.single('image')

      const response = await axios.post(`${API_BASE}/add`, formData);

      if (response.data.sucess || response.status === 200) {
        showToast(response.data.message || "Toy added successfully!", "success");
        setData({
          Name: "",
          Description: "",
          Price: "",
          Category: "Action Figures",
        });
        setImage(null);
        setPreview(null);
      }
    } catch (error) {
      console.error(error);
      showToast(
        error.response?.data?.message || "Failed to add toy. Check server.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Add New Toy</h2>
          <p className="page-subtitle">
            Upload product details and imagery to publish to your storefront.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card">
        {/* Image Upload */}
        <div className="form-group">
          <label className="form-label">Product Image</label>
          <label htmlFor="image-upload" className="upload-box">
            {preview ? (
              <div className="preview-container">
                <img src={preview} alt="Preview" className="preview-img" />
                <div className="preview-overlay">Click to replace image</div>
              </div>
            ) : (
              <>
                <div className="upload-icon-circle">
                  <UploadCloud size={24} />
                </div>
                <span className="upload-text-main">Click to upload image</span>
                <span className="upload-text-sub">PNG, JPG, or WEBP</span>
              </>
            )}
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden-input"
            />
          </label>
        </div>

        {/* Name */}
        <div className="form-group">
          <label className="form-label">Toy Name</label>
          <input
            type="text"
            name="Name"
            value={data.Name}
            onChange={handleChange}
            placeholder="e.g., Galactic Explorer Mech"
            required
            className="form-input"
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            name="Description"
            value={data.Description}
            onChange={handleChange}
            placeholder="Describe age range, materials, and key features..."
            required
            className="form-textarea"
          />
        </div>

        {/* Category & Price */}
        <div className="form-row form-group">
          <div>
            <label className="form-label">Category</label>
            <div className="input-wrapper">
              <Tag size={16} className="input-icon" />
              <select
                name="Category"
                value={data.Category}
                onChange={handleChange}
                className="form-select with-icon"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Price</label>
            <div className="input-wrapper">
              <DollarSign size={16} className="input-icon" />
              <input
                type="number"
                name="Price"
                min="0"
                step="0.01"
                value={data.Price}
                onChange={handleChange}
                placeholder="29.99"
                required
                className="form-input with-icon"
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Uploading..." : "Add Toy to Store"}
        </button>
      </form>
    </div>
  );
}

/* ============================================================================
   INVENTORY LIST (GET /lists & POST /removefromcart)
   ============================================================================ */
function ToyList({ showToast }) {
  const [toys, setToys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchToys = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/lists`);
      setToys(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error(error);
      showToast("Error fetching toy inventory.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToys();
  }, []);

  const handleRemove = async (toyId) => {
    try {
      const response = await axios.post(`${API_BASE}/removefromcart`, {
        id: toyId,
      });
      showToast(response.data.message || "Toy removed", "success");
      setToys((prev) => prev.filter((item) => item._id !== toyId));
    } catch (error) {
      console.error(error);
      showToast("Failed to delete toy.", "error");
    }
  };

  const filteredToys = toys.filter(
    (toy) =>
      toy.Name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      toy.Category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Toy Inventory</h2>
          <p className="page-subtitle">
            Manage existing products ({toys.length} total items)
          </p>
        </div>

        <div className="input-wrapper search-box">
          <Search size={16} className="input-icon" />
          <input
            type="text"
            placeholder="Search by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input with-icon"
          />
        </div>
      </div>

      <div className="table-card">
        {loading ? (
          <div className="empty-state">Loading inventory...</div>
        ) : filteredToys.length === 0 ? (
          <div className="empty-state">
            No toys found. Try adding a new product!
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredToys.map((toy) => (
                  <tr key={toy._id}>
                    <td>
                      <div className="product-cell">
                        <img
                          src={`${BACKEND_URL}/uploads/${toy.Image}`}
                          alt={toy.Name}
                          onError={(e) => {
                            e.target.src = `${BACKEND_URL}/uploads/${toy.Image}`;
                          }}
                          className="product-thumb"
                        />
                        <div>
                          <div className="product-name">{toy.Name}</div>
                          <div className="product-desc">{toy.Description}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{toy.Category}</span>
                    </td>
                    <td className="price-cell">
                      ${Number(toy.Price).toFixed(2)}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        onClick={() => handleRemove(toy._id)}
                        title="Remove Toy"
                        className="delete-btn"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}