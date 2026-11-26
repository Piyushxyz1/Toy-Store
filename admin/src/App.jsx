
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

const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:8000"
).replace(/\/$/, "");

const API_BASE = `${BACKEND_URL}/api/toys`;

export default function App() {
  const [activeTab, setActiveTab] = useState("add");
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
   ADD TOY FORM
   POST /api/toys/add

   Main image: image
   Gallery images: gallery (maximum 5)
   ============================================================================ */

function AddToyForm({ showToast }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const [galleryImages, setGalleryImages] = useState([]);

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
    "Sports",
  ];

  // Main image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // Gallery image selection
  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (galleryImages.length + files.length > 5) {
      showToast(
        "You can upload a maximum of 5 gallery images.",
        "error"
      );

      e.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const invalidFile = files.find(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFile) {
      showToast(
        "Only JPG, PNG and WEBP images are allowed.",
        "error"
      );

      e.target.value = "";
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setGalleryImages((prev) => [...prev, ...newImages]);

    e.target.value = "";
  };

  // Remove gallery image
  const removeGalleryImage = (index) => {
    setGalleryImages((prev) => {
      const imageToRemove = prev[index];

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  // Form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    galleryImages.forEach((item) => {
      URL.revokeObjectURL(item.preview);
    });

    setData({
      Name: "",
      Description: "",
      Price: "",
      Category: "Action Figures",
    });

    setImage(null);
    setPreview(null);
    setGalleryImages([]);
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      showToast(
        "Please upload a main product image.",
        "error"
      );
      return;
    }

    if (
      !Number.isFinite(Number(data.Price)) ||
      Number(data.Price) <= 0
    ) {
      showToast("Please enter a valid product price.", "error");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      // Product information
      formData.append("Name", data.Name.trim());
      formData.append("Description", data.Description.trim());
      formData.append("Price", Number(data.Price));
      formData.append("Category", data.Category);

      // Main product image
      formData.append("image", image);

      // Additional gallery images
      galleryImages.forEach((item) => {
        formData.append("gallery", item.file);
      });

      const response = await axios.post(
        `${API_BASE}/add`,
        formData
      );

      if (response.data.success) {
        showToast(
          response.data.message || "Toy added successfully!",
          "success"
        );

        resetForm();
      } else {
        showToast(
          response.data.message || "Failed to add toy.",
          "error"
        );
      }
    } catch (error) {
      console.error("Add toy error:", error);

      showToast(
        error.response?.data?.message ||
          "Failed to add toy. Check server.",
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
        {/* =====================================================
            MAIN PRODUCT IMAGE
        ====================================================== */}

        <div className="form-group">
          <label className="form-label">
            Main Product Image *
          </label>

          <label htmlFor="image-upload" className="upload-box">
            {preview ? (
              <div className="preview-container">
                <img
                  src={preview}
                  alt="Main product preview"
                  className="preview-img"
                />

                <div className="preview-overlay">
                  Click to replace image
                </div>
              </div>
            ) : (
              <>
                <div className="upload-icon-circle">
                  <UploadCloud size={24} />
                </div>

                <span className="upload-text-main">
                  Click to upload main image
                </span>

                <span className="upload-text-sub">
                  PNG, JPG, or WEBP
                </span>
              </>
            )}

            <input
              id="image-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden-input"
            />
          </label>
        </div>

        {/* =====================================================
            GALLERY IMAGES
        ====================================================== */}

        <div className="form-group">
          <label className="form-label">
            Gallery Images (Optional — Maximum 5)
          </label>

          <label
            htmlFor="gallery-upload"
            className="upload-box"
          >
            <div className="upload-icon-circle">
              <UploadCloud size={24} />
            </div>

            <span className="upload-text-main">
              Click to upload gallery images
            </span>

            <span className="upload-text-sub">
              Select up to {5 - galleryImages.length} more images
            </span>

            <input
              id="gallery-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleGalleryChange}
              className="hidden-input"
              disabled={galleryImages.length >= 5}
            />
          </label>

          {/* Gallery previews */}
          {galleryImages.length > 0 && (
            <div className="gallery-preview-grid">
              {galleryImages.map((item, index) => (
                <div
                  className="gallery-preview-item"
                  key={`${item.file.name}-${index}`}
                >
                  <img
                    src={item.preview}
                    alt={`Gallery preview ${index + 1}`}
                  />

                  <button
                    type="button"
                    className="gallery-remove-btn"
                    onClick={() => removeGalleryImage(index)}
                    aria-label={`Remove gallery image ${index + 1}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* =====================================================
            TOY NAME
        ====================================================== */}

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

        {/* =====================================================
            DESCRIPTION
        ====================================================== */}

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

        {/* =====================================================
            CATEGORY AND PRICE
        ====================================================== */}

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
                min="0.01"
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

        {/* SUBMIT BUTTON */}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Uploading..." : "Add Toy to Store"}
        </button>
      </form>
    </div>
  );
}

/* ============================================================================
   INVENTORY LIST
   GET /api/toys/lists
   POST /api/toys/removefromcart
   ============================================================================ */

function ToyList({ showToast }) {
  const [toys, setToys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch inventory
  const fetchToys = async () => {
    setLoading(true);

    try {
      const response = await axios.get(`${API_BASE}/lists`);

      setToys(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error("Fetch toys error:", error);

      showToast(
        "Error fetching toy inventory.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToys();
  }, []);

  // Remove toy
  const handleRemove = async (toyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this toy?"
    );

    if (!confirmed) return;

    try {
      const response = await axios.post(
        `${API_BASE}/removefromcart`,
        { id: toyId }
      );

      showToast(
        response.data.message || "Toy removed successfully.",
        "success"
      );

      setToys((prev) =>
        prev.filter((item) => item._id !== toyId)
      );
    } catch (error) {
      console.error("Remove toy error:", error);

      showToast(
        error.response?.data?.message ||
          "Failed to delete toy.",
        "error"
      );
    }
  };

  // Search filter
  const filteredToys = toys.filter((toy) => {
    const name = toy.Name?.toLowerCase() || "";
    const category = toy.Category?.toLowerCase() || "";
    const search = searchTerm.toLowerCase();

    return (
      name.includes(search) ||
      category.includes(search)
    );
  });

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
          <div className="empty-state">
            Loading inventory...
          </div>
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
                  <th style={{ textAlign: "right" }}>
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredToys.map((toy) => (
                  <tr key={toy._id}>
                    <td>
                      <div className="product-cell">
                        <img
                          src={`${BACKEND_URL}/images/${toy.Image}`}
                          alt={toy.Name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder.png";
                          }}
                          className="product-thumb"
                        />

                        <div>
                          <div className="product-name">
                            {toy.Name}
                          </div>

                          <div className="product-desc">
                            {toy.Description}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="category-badge">
                        {toy.Category}
                      </span>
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
