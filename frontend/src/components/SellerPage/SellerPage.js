import React, { useState, useEffect } from "react";
//import { Link } from "react-router-dom";
import "./SellerPage.css";
import NavbarRegistered from "../NavbarRegistered/NavbarRegistered";
import NavbarNotRegistered from "../NavbarNotRegistered";
import FooterNew from "../Footer/FooterNew";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faShoppingCart,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";
import TypeWriter from "../AutoWritingText/TypeWriter";

function FarmerPage() {
  const [deliveryPosts, setDeliveryPosts] = useState([]);
  // Single inventory view with selectable category
  const categories = [
    { key: "Veg", label: "Vegetables" },
    { key: "Fruit", label: "Fruits" },
    { key: "Grain", label: "Grains" },
    { key: "Spices", label: "Spices" },
  ];
  const [selectedCategory, setSelectedCategory] = useState(categories[0].key);
  const [products, setProducts] = useState([]);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderForProduct, setOrderForProduct] = useState(null);
  const [orderForm, setOrderForm] = useState({ qty: "", date: "", location: "", name: "", mobile: "" });
  const [myOrders, setMyOrders] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);

  // Helper: load seller identity from localStorage
  const getSellerIdentity = () => {
    try {
      const raw = localStorage.getItem("sellerIdentity");
      if (raw) return JSON.parse(raw);
    } catch { }
    return null;
  };

  // Load seller's own orders
  const fetchMyOrders = async () => {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const sellerId = typeof window !== "undefined" ? window.localStorage.getItem("userId") : "";
      const res = await fetch(`http://localhost:8070/sellerOrders?sellerId=${encodeURIComponent(sellerId || "")}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setMyOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load seller orders", e);
      setMyOrders([]);
    }
  };

  const loadMyOrders = async () => {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      if (!token) {
        setMyOrders([]);
        setActiveOrders([]);
        setOrderHistory([]);
        return;
      }
      const res = await fetch("http://localhost:8070/farmerorder/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        setMyOrders([]);
        setActiveOrders([]);
        setOrderHistory([]);
        return; // Token expired, just show empty
      }
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      // Backend now filters by sellerId based on token
      const allOrders = Array.isArray(data) ? data : [];
      setMyOrders(allOrders);

      // Split into active (not yet delivered/received) and history (delivered)
      const active = allOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Received');
      const history = allOrders.filter(o => o.status === 'Delivered' || o.status === 'Received');

      setActiveOrders(active);
      setOrderHistory(history);
    } catch (e) {
      console.error("Failed loading my orders", e);
      setMyOrders([]);
      setActiveOrders([]);
      setOrderHistory([]);
    }
  };

  // Confirm receipt of delivered order
  const confirmReceipt = async (orderId) => {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch(`http://localhost:8070/farmerorder/received/${orderId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (!res.ok) throw new Error("Failed to confirm receipt");
      await loadMyOrders(); // Refresh orders
      alert("Order marked as received!");
    } catch (e) {
      console.error(e);
      alert("Failed to confirm receipt");
    }
  };

  useEffect(() => {
    const fetchDeliveryPosts = async () => {
      try {
        const response = await fetch("http://localhost:8070/deliverypost/");
        const data = await response.json();
        setDeliveryPosts(data);
      } catch (error) {
        console.error("Error fetching delivery posts:", error);
      }
    };

    fetchDeliveryPosts();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `http://localhost:8070/product/${selectedCategory}`
        );
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching products:", err);
        setProducts([]);
      }
    };
    fetchProducts();
  }, [selectedCategory]);

  useEffect(() => {
    // Load my orders on mount if identity exists
    loadMyOrders();
    // Optional: poll every 10s to reflect confirmations
    const t = setInterval(loadMyOrders, 10000);
    return () => clearInterval(t);
  }, []);

  const [farmers, setFarmers] = useState([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState("");

  useEffect(() => {
    // Fetch farmers for dropdown
    const fetchFarmers = async () => {
      try {
        const res = await fetch("http://localhost:8070/farmer/");
        if (res.ok) {
          const data = await res.json();
          setFarmers(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error("Failed to fetch farmers", e);
      }
    };
    fetchFarmers();
  }, []);

  // Update openOrderModal to set default farmer if known
  const openOrderModal = (product) => {
    setOrderForProduct(product);
    setOrderForm({ qty: "", date: "", location: "", name: "", mobile: "" });
    // Pre-select owner if available, else empty
    setSelectedFarmerId(product.owner || "");
    setOrderModalOpen(true);
  };

  // Update submitOrder to use selectedFarmerId
  const submitOrder = async () => {
    if (!orderForProduct) return;

    // Basic client-side validation
    const qtyNum = Number(orderForm.qty);
    if (!qtyNum || qtyNum <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }
    if (!selectedFarmerId) {
      alert("Please select a farmer to order from.");
      return;
    }
    if (!orderForm.date) {
      alert("Please select a delivery date.");
      return;
    }
    if (!orderForm.location) {
      alert("Please enter a delivery location.");
      return;
    }
    if (!orderForm.mobile) {
      alert("Please enter a mobile number (used to track your orders).");
      return;
    }

    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const payload = {
        name: orderForm.name || "Seller",
        item: orderForProduct.productName,
        productImage: orderForProduct.productImage,
        category: orderForProduct.productCategory,
        quantity: qtyNum,
        price: Number(orderForProduct.price || 0),
        district: orderForm.location,
        company: "",
        mobile: orderForm.mobile,
        land: "",
        email: "",
        address: orderForm.location, // ensure required field present
        expireDate: orderForm.date,
        farmerId: selectedFarmerId, // Use the selected farmer ID
        // status omitted; defaults to 'pending' on backend
      };

      const res = await fetch("http://localhost:8070/farmerorder/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        alert("Session expired. Please log in again.");
        window.location.href = "/login"; // Or wherever your login page is
        return;
      }
      if (!res.ok) throw new Error("Order failed");
      // Persist identity for tracking
      localStorage.setItem(
        "sellerIdentity",
        JSON.stringify({ name: payload.name, mobile: payload.mobile })
      );
      setOrderModalOpen(false);
      setOrderForProduct(null);
      alert("Order placed. It will reflect on the farmer dashboard.");
      // Refresh my orders list
      loadMyOrders();
    } catch (err) {
      console.error(err);
      alert("Failed to place order");
    }
  };

  // Helper to render status tracker
  const renderStatusTracker = (o) => {
    const stages = [
      { key: "ready_for_pickup", label: "Waiting for pickup" },
      { key: "assigned", label: "Deliveryman assigned" },
      { key: "in_transit", label: "In transit" },
      { key: "delivered", label: "Delivered" },
    ];

    const current = (o.status || "pending").toLowerCase();
    const isReached = (stageKey) => {
      const order = ["pending", "confirmed", "ready_for_pickup", "assigned", "in_transit", "delivered"];
      return order.indexOf(current) >= order.indexOf(stageKey);
    };

    return (
      <div className="status-tracker" aria-label="Order delivery status">
        {stages.map((s, i) => (
          <div key={s.key} className={`tracker-step ${isReached(s.key) ? "reached" : ""}`}>
            <span className="step-dot" />
            <span className="step-label">{s.label}</span>
            {i < stages.length - 1 && <span className="step-sep" />}
          </div>
        ))}
      </div>
    );
  };

  const showRegisteredNavbar = (typeof window !== "undefined") && window.localStorage.getItem("isRegisteredNavbar") === "true" && !!window.localStorage.getItem("token");
  const Navbar = showRegisteredNavbar ? NavbarRegistered : NavbarNotRegistered;

  // Cart: add item to localStorage
  const addToCart = (product) => {
    if (!product) return;
    try {
      const raw = localStorage.getItem("cartItems");
      const cart = raw ? JSON.parse(raw) : [];
      const existingIndex = cart.findIndex((c) => c._id === product._id);
      if (existingIndex >= 0) {
        cart[existingIndex].quantity = (cart[existingIndex].quantity || 0) + 1;
      } else {
        cart.push({
          _id: product._id,
          productName: product.productName,
          productImage: product.productImage,
          productCategory: product.productCategory,
          price: Number(product.price || 0),
          quantity: 1,
          farmerId: product.owner, // Store the farmer ID for checkout
        });
      }
      localStorage.setItem("cartItems", JSON.stringify(cart));
      alert("Added to cart");
    } catch (e) {
      console.error("Failed to add to cart", e);
      alert("Could not add to cart");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="nothing"></div>
      <div className="crop-container">
        <img
          src="https://static.vecteezy.com/system/resources/previews/027/186/276/large_2x/latin-man-in-an-apron-in-a-greengrocer-s-shop-looking-at-the-camera-free-photo.jpg"
          alt=""
          className="crop-image"
        />
      </div>

      <div className="type-writer-container">
        <TypeWriter
          text="Welcome Sellers!"
          loop={false}
          className="writer"
          textStyle={{
            fontFamily: "Gill Sans",
            fontSize: "60px",
          }}
        />
      </div>

      <div className="nothing2"></div>

      {/* Single Farmer Inventory with category selector */}
      <div className="topic">
        <p>Farmer Inventory</p>
      </div>
      <div className="seller-category-filter">
        {categories.map((c) => (
          <button
            key={c.key}
            className={`seller-category-button ${selectedCategory === c.key ? "active" : ""
              }`}
            onClick={() => setSelectedCategory(c.key)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="products-grid">
        {products.length > 0 ? (
          products.map((p) => (
            <div key={p._id} className="seller-product-card">
              <img
                src={p.productImage}
                alt={p.productName}
                className="seller-product-img"
              />
              <h4 className="seller-product-name">{p.productName}</h4>
              <div className="seller-product-meta">
                <span>Qty: {p.quantity ?? 0} kg</span>
                <span>Price: Rs. {p.price ?? 0}</span>
              </div>
              <div className="seller-product-actions">
                <button className="supply-button" onClick={() => addToCart(p)}>Add to Cart</button>
                <button className="supply-button" onClick={() => openOrderModal(p)}>Order</button>
              </div>
            </div>
          ))
        ) : (
          <p className="empty-note">No items available in this category.</p>
        )}
      </div>

      {/* Order Modal */}
      {orderModalOpen && (
        <div className="veg-modal-overlay" role="dialog" aria-modal="true">
          <div className="veg-modal">
            <h3>Place Order</h3>
            <p className="veg-modal-sub">{orderForProduct?.productName}</p>

            {/* New Farmer Selection Dropdown */}
            <div className="edit-row">
              <div className="edit-field" style={{ gridColumn: "1 / -1" }}>
                <label className="edit-label">Select Farmer *</label>
                <select
                  className="input"
                  value={selectedFarmerId}
                  onChange={(e) => setSelectedFarmerId(e.target.value)}
                >
                  <option value="">-- Choose a Farmer --</option>
                  {farmers.map(f => (
                    <option key={f._id} value={f._id}>
                      {f.fname} {f.lname} ({f.district})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="edit-row">
              <div className="edit-field">
                <label className="edit-label">Quantity (kg)</label>
                <input
                  type="number"
                  className="input"
                  min={1}
                  value={orderForm.qty}
                  onChange={(e) => setOrderForm((f) => ({ ...f, qty: e.target.value }))}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Delivery Date</label>
                <input
                  type="date"
                  className="input"
                  value={orderForm.date}
                  onChange={(e) => setOrderForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
            </div>
            <div className="edit-row" style={{ marginTop: 10 }}>
              <div className="edit-field">
                <label className="edit-label">Location</label>
                <input
                  type="text"
                  className="input"
                  placeholder="District / Address"
                  value={orderForm.location}
                  onChange={(e) => setOrderForm((f) => ({ ...f, location: e.target.value }))}
                />
              </div>
              <div className="edit-field">
                <label className="edit-label">Seller Name (optional)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Your name"
                  value={orderForm.name}
                  onChange={(e) => setOrderForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
            </div>
            <div className="edit-row" style={{ marginTop: 10 }}>
              <div className="edit-field" style={{ gridColumn: "1 / -1" }}>
                <label className="edit-label">Mobile (optional)</label>
                <input
                  type="tel"
                  className="input"
                  placeholder="Phone number"
                  value={orderForm.mobile}
                  onChange={(e) => setOrderForm((f) => ({ ...f, mobile: e.target.value }))}
                />
              </div>
            </div>
            <div className="edit-actions">
              <button className="add-products-button" onClick={submitOrder}>Order</button>
              <button className="make-order-button-veg" onClick={() => { setOrderModalOpen(false); setOrderForProduct(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Active Orders Section */}
      <div className="nothing2"></div>
      <div className="topic">
        <p>Active Orders</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {activeOrders.length > 0 ? (
            activeOrders.map((o) => (
              <div key={o._id} className="order-item1">
                <img src={o.productImage} alt={o.item} className="order-image" />
                <p><strong>{o.item}</strong></p>
                <p>Quantity: {o.quantity} kg</p>
                <p>Price: Rs.{o.price}</p>
                <p>Delivery Date: {o.expireDate}</p>
                <span className={`status-badge ${o.status === 'InTransit' ? 'status-transit' :
                  o.status === 'PickedUp' ? 'status-picked' :
                    o.status === 'Accepted' ? 'status-assigned' :
                      o.status === 'confirmed' ? 'status-confirmed' : 'status-pending'
                  }`}>
                  {o.status || 'pending'}
                </span>
                {renderStatusTracker(o)}
              </div>
            ))
          ) : (
            <p className="empty-note">No active orders. Place an order to get started!</p>
          )}
        </div>
      </div>

      {/* Order History Section */}
      <div className="nothing2"></div>
      <div className="topic">
        <p>Order History</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {orderHistory.length > 0 ? (
            orderHistory.map((o) => (
              <div key={o._id} className="order-item1">
                <img src={o.productImage} alt={o.item} className="order-image" />
                <p><strong>{o.item}</strong></p>
                <p>Quantity: {o.quantity} kg</p>
                <p>Price: Rs.{o.price}</p>
                <p>Delivered: {o.expireDate}</p>
                <span className={`status-badge ${o.status === 'Received' ? 'status-delivered' : 'status-transit'
                  }`}>
                  {o.status}
                </span>
                {o.status === 'Delivered' && (
                  <button
                    className="supply-button"
                    onClick={() => confirmReceipt(o._id)}
                    style={{ marginTop: '10px' }}
                  >
                    ✓ Mark as Received
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="empty-note">No order history yet.</p>
          )}
        </div>
      </div>

      <FooterNew />
    </div>
  );
}

export default FarmerPage;
