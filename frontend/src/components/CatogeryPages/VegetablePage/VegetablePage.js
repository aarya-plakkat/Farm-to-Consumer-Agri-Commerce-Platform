import React, { useState, useEffect } from "react";
import "./VegetablePage.css";
import Navbar from "../../NavbarRegistered/NavbarRegistered";
import FooterNew from "../../Footer/FooterNew";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faSquarePlus,
  faCartPlus,
  faPenToSquare,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";

function VegetablePage() {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newVeg, setNewVeg] = useState({
    productName: "",
    productImage: "",
    quantity: "",
    price: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState(null); // product being edited
  const [modalValues, setModalValues] = useState({ quantity: 0, price: 0 });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Check authentication on mount
  useEffect(() => {
    const token = window.localStorage.getItem("token");
    setIsAuthenticated(!!token);
    if (!token) {
      console.warn("No authentication token found. Please log in to add products.");
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:8070/product/Veg");
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, []);

  const refreshProducts = async () => {
    try {
      const response = await fetch("http://localhost:8070/product/Veg");
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error(error);
    }
  };

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch("http://localhost:8070/upload/image", {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Image upload failed");
    const data = await res.json();
    // Expecting { url: "https://..." } or { secure_url: "https://..." }
    return data.url || data.secure_url;
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      const res = await fetch(`http://localhost:8070/product/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      await refreshProducts();
      alert("Deleted");
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  };

  const openEditModal = (product) => {
    setModalProduct(product);
    setModalValues({
      quantity: Number(product.quantity ?? 0),
      price: Number(product.price ?? 0),
    });
    setModalOpen(true);
  };

  const saveModal = async () => {
    if (!modalProduct) return;
    try {
      const payload = {
        quantity: Number(modalValues.quantity ?? 0),
        price: Number(modalValues.price ?? 0),
      };
      const res = await fetch(`http://localhost:8070/product/${modalProduct._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update product");
      setModalOpen(false);
      setModalProduct(null);
      await refreshProducts();
      alert("Updated successfully");
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="nothing-cateogory-pages-veg"></div>
      <div className="search-container-veg">
        <input
          type="text"
          placeholder="Search vegetables..."
          className="search-input-veg"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="search-button-veg">
          <FontAwesomeIcon icon={faSearch} />
        </button>
        {isAuthenticated && (
          <div>
            <button
              className="add-products-button"
              onClick={() => setShowAddForm((prev) => !prev)}
            >
              <FontAwesomeIcon icon={faSquarePlus} /> {"  "} Add New Vegetable{" "}
              {/*Add products as admin,   Chat with admin as user */}
            </button>
          </div>
        )}
        <div>
          <button
            className="make-order-button-veg"
            onClick={() => {
              window.location.href = "http://localhost:3000/order";
            }}
          >
            <FontAwesomeIcon icon={faCartPlus} /> {"  "} Make an Order
          </button>
        </div>
      </div>
      {/* Add form */}
      {showAddForm && (
        <div className="add-veg-form" style={{ marginTop: 16 }}>
          <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
            <input
              type="text"
              placeholder="Vegetable name"
              value={newVeg.productName}
              onChange={(e) =>
                setNewVeg({ ...newVeg, productName: e.target.value })
              }
              className="input"
            />
            {/* Replace Image URL with file chooser */}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="input"
            />
            <input
              type="number"
              placeholder="Quantity (kg)"
              value={newVeg.quantity}
              onChange={(e) =>
                setNewVeg({ ...newVeg, quantity: e.target.value })
              }
              className="input"
            />
            <input
              type="number"
              placeholder="Price (Rs.)"
              value={newVeg.price}
              onChange={(e) => setNewVeg({ ...newVeg, price: e.target.value })}
              className="input"
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="add-products-button"
                onClick={async () => {
                  try {
                    // Check authentication first
                    const token = window.localStorage.getItem("token");
                    if (!token) {
                      alert("You must be logged in to add products. Please login first.");
                      window.location.href = "/login";
                      return;
                    }

                    let imageUrl = newVeg.productImage;
                    if (imageFile) {
                      console.log("Uploading image to Cloudinary...");
                      imageUrl = await uploadImageToCloudinary(imageFile);
                      console.log("Image uploaded:", imageUrl);
                    }

                    const payload = {
                      productName: newVeg.productName,
                      productImage: imageUrl,
                      category: "Veg",
                      quantity: Number(newVeg.quantity) || 0,
                      price: Number(newVeg.price) || 0,
                    };

                    console.log("Adding vegetable with payload:", payload);
                    console.log("Using token:", token ? `${token.substring(0, 20)}...` : "No token");

                    const res = await fetch("http://localhost:8070/product/add", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                      },
                      body: JSON.stringify(payload),
                    });

                    console.log("Response status:", res.status);

                    if (!res.ok) {
                      const errorData = await res.json().catch(() => ({}));
                      console.error("Error response:", errorData);

                      if (res.status === 401) {
                        throw new Error("Unauthorized. Your session may have expired. Please login again.");
                      } else {
                        throw new Error(errorData.error || `Failed to add vegetable (Status: ${res.status})`);
                      }
                    }

                    const responseData = await res.json();
                    console.log("Success response:", responseData);

                    setShowAddForm(false);
                    setNewVeg({
                      productName: "",
                      productImage: "",
                      quantity: "",
                      price: "",
                    });
                    setImageFile(null);
                    await refreshProducts();
                    alert("Vegetable added successfully!");
                  } catch (err) {
                    console.error("Error adding vegetable:", err);
                    alert(err.message || "Failed to add vegetable");
                  }
                }}
              >
                Save
              </button>
              <button
                className="make-order-button-veg"
                onClick={() => {
                  setShowAddForm(false);
                  setImageFile(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="products-container-veg">
        {products.filter(p =>
          p.productName.toLowerCase().includes(searchTerm.toLowerCase())
        ).length > 0 ? (
          products
            .filter(p => p.productName.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((product) => (
              <div className="products-item-veg" key={product._id}>
                <div className="product-item-veg-link" style={{ textDecoration: "none", position: "relative" }}>
                  <img src={product.productImage} alt={product.productName} />
                  <p className="veg-title">{product.productName}</p>
                  {/* Edit/Delete icons */}
                  <div className="card-actions">
                    <button
                      aria-label="Edit"
                      className="icon-button"
                      onClick={() => openEditModal(product)}
                      title="Edit"
                    >
                      <FontAwesomeIcon icon={faPenToSquare} />
                    </button>
                    <button
                      aria-label="Delete"
                      className="icon-button delete"
                      onClick={() => handleDelete(product._id)}
                      title="Delete"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                </div>

                <div className="veg-details">
                  <div className="detail-item">
                    <span className="detail-label">Qty</span>
                    <span className="detail-value">{product.quantity ?? 0} kg</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Price</span>
                    <span className="detail-value">Rs. {product.price ?? 0}</span>
                  </div>
                </div>
              </div>
            ))
        ) : (
          <p>No vegetable products found.</p>
        )}
      </div>

      {/* Edit Modal */}
      {modalOpen && (
        <div className="veg-modal-overlay" role="dialog" aria-modal="true">
          <div className="veg-modal">
            <h3>Edit Product</h3>
            <p className="veg-modal-sub">{modalProduct?.productName}</p>
            <div className="edit-row">
              <div className="edit-field">
                <label className="edit-label">Quantity (kg)</label>
                <input
                  type="number"
                  className="input"
                  value={modalValues.quantity}
                  onChange={(e) => setModalValues((v) => ({ ...v, quantity: e.target.value }))}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Price (Rs.)</label>
                <input
                  type="number"
                  className="input"
                  value={modalValues.price}
                  onChange={(e) => setModalValues((v) => ({ ...v, price: e.target.value }))}
                />
              </div>
            </div>
            <div className="edit-actions">
              <button className="add-products-button" onClick={saveModal}>Save</button>
              <button className="make-order-button-veg" onClick={() => { setModalOpen(false); setModalProduct(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="nothing-cateogory-pages-below-veg"></div>
      <FooterNew />
    </div>
  );
}

export default VegetablePage;
