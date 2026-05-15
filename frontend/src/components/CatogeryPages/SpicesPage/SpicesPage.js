import React, { useState, useEffect } from "react";
import "./SpicesPage.css";
import Navbar from "../../NavbarRegistered/NavbarRegistered";
import FooterNew from "../../Footer/FooterNew";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faSquarePlus, faPenToSquare, faTrash } from "@fortawesome/free-solid-svg-icons";

function SpicesPage() {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ productName: "", productImage: "", quantity: "", price: "" });
  const [imageFile, setImageFile] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState(null);
  const [modalValues, setModalValues] = useState({ quantity: 0, price: 0 });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem("token");
    setIsAuthenticated(!!token);
    if (!token) {
      console.warn("No authentication token found. Please log in to add spice products.");
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:8070/product/Spices");
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchProducts();
  }, []);

  const refreshProducts = async () => {
    const response = await fetch("http://localhost:8070/product/Spices");
    const data = await response.json();
    setProducts(data);
  };

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch("http://localhost:8070/upload/image", { method: "POST", body: formData });
    if (!res.ok) throw new Error("Image upload failed");
    const data = await res.json();
    return data.url || data.secure_url;
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    const res = await fetch(`http://localhost:8070/product/${id}`, { method: "DELETE" });
    if (!res.ok) return alert("Delete failed");
    await refreshProducts();
    alert("Deleted");
  };

  const openEditModal = (product) => {
    setModalProduct(product);
    setModalValues({ quantity: Number(product.quantity ?? 0), price: Number(product.price ?? 0) });
    setModalOpen(true);
  };

  const saveModal = async () => {
    if (!modalProduct) return;
    const res = await fetch(`http://localhost:8070/product/${modalProduct._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: Number(modalValues.quantity ?? 0), price: Number(modalValues.price ?? 0) }),
    });
    if (!res.ok) return alert("Update failed");
    setModalOpen(false);
    setModalProduct(null);
    await refreshProducts();
    alert("Updated successfully");
  };

  return (
    <div>
      <Navbar />
      <div className="nothing-cateogory-pages"></div>
      <div className="search-container">
        <input type="text" placeholder="Search spices..." className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <button className="search-button"><FontAwesomeIcon icon={faSearch} /></button>
        {isAuthenticated && (
          <div>
            <button className="add-products-button" onClick={() => setShowAddForm((p) => !p)}>
              <FontAwesomeIcon icon={faSquarePlus} /> {"  "} Add New Spice
            </button>
          </div>
        )}
      </div>

      {showAddForm && (
        <div className="add-veg-form" style={{ marginTop: 16 }}>
          <div style={{ display: "grid", gap: 8, maxWidth: 420 }}>
            <input type="text" placeholder="Spice name" value={newItem.productName} onChange={(e) => setNewItem({ ...newItem, productName: e.target.value })} className="input" />
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="input" />
            <input type="number" placeholder="Quantity (kg)" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })} className="input" />
            <input type="number" placeholder="Price (Rs.)" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} className="input" />
            <div style={{ display: "flex", gap: 8 }}>
              <button className="add-products-button" onClick={async () => {
                try {
                  const token = window.localStorage.getItem("token");
                  if (!token) {
                    alert("You must be logged in to add products. Please login first.");
                    window.location.href = "/login";
                    return;
                  }

                  let imageUrl = newItem.productImage;
                  if (imageFile) {
                    console.log("Uploading spice image to Cloudinary...");
                    imageUrl = await uploadImageToCloudinary(imageFile);
                  }

                  const payload = {
                    productName: newItem.productName,
                    productImage: imageUrl,
                    category: "Spices",
                    quantity: Number(newItem.quantity) || 0,
                    price: Number(newItem.price) || 0,
                  };

                  console.log("Adding spice with token:", token ? `${token.substring(0, 20)}...` : "None");
                  const res = await fetch("http://localhost:8070/product/add", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(payload),
                  });

                  if (!res.ok) {
                    const errorData = await res.json().catch(() => ({}));
                    if (res.status === 401) {
                      throw new Error("Unauthorized. Your session may have expired. Please login again.");
                    }
                    throw new Error(errorData.error || `Failed to add spice (Status: ${res.status})`);
                  }

                  setShowAddForm(false);
                  setNewItem({ productName: "", productImage: "", quantity: "", price: "" });
                  setImageFile(null);
                  await refreshProducts();
                  alert("Spice added successfully!");
                } catch (err) {
                  console.error("Error adding spice:", err);
                  alert(err.message || "Failed to add spice");
                }
              }}>Save</button>
              <button className="make-order-button-veg" onClick={() => { setShowAddForm(false); setImageFile(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="products-container">
        {products.filter(p => p.productName.toLowerCase().includes(searchTerm.toLowerCase())).length > 0 ? (
          products
            .filter(p => p.productName.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((product) => (
              <div className="products-item" key={product._id} style={{ position: "relative" }}>
                <img src={product.productImage} alt={product.productName} />
                <p className="veg-title">{product.productName}</p>
                <div className="card-actions">
                  <button className="icon-button" title="Edit" onClick={() => openEditModal(product)}><FontAwesomeIcon icon={faPenToSquare} /></button>
                  <button className="icon-button delete" title="Delete" onClick={() => handleDelete(product._id)}><FontAwesomeIcon icon={faTrash} /></button>
                </div>
                <div className="veg-details">
                  <div className="detail-item"><span className="detail-label">Qty</span><span className="detail-value">{product.quantity ?? 0} kg</span></div>
                  <div className="detail-item"><span className="detail-label">Price</span><span className="detail-value">Rs. {product.price ?? 0}</span></div>
                </div>
              </div>
            ))
        ) : (
          <p>No spice products found.</p>
        )}
      </div>

      {modalOpen && (
        <div className="veg-modal-overlay" role="dialog" aria-modal="true">
          <div className="veg-modal">
            <h3>Edit Product</h3>
            <p className="veg-modal-sub">{modalProduct?.productName}</p>
            <div className="edit-row">
              <div className="edit-field">
                <label className="edit-label">Quantity (kg)</label>
                <input type="number" className="input" value={modalValues.quantity} onChange={(e) => setModalValues((v) => ({ ...v, quantity: e.target.value }))} />
              </div>
              <div className="edit-field">
                <label className="edit-label">Price (Rs.)</label>
                <input type="number" className="input" value={modalValues.price} onChange={(e) => setModalValues((v) => ({ ...v, price: e.target.value }))} />
              </div>
            </div>
            <div className="edit-actions">
              <button className="add-products-button" onClick={saveModal}>Save</button>
              <button className="make-order-button-veg" onClick={() => { setModalOpen(false); setModalProduct(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="nothing-cateogory-pages-below"></div>
      <FooterNew />
    </div>
  );
}

export default SpicesPage;
