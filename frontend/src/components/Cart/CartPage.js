import React, { useEffect, useState } from "react";
import Navbar from "../Navbar/Navbar";
import FooterNew from "../Footer/FooterNew";
import "./CartPage.css";

function CartPage() {
  const [items, setItems] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const loadCart = () => {
    try {
      const raw = localStorage.getItem("cartItems");
      const list = raw ? JSON.parse(raw) : [];
      setItems(Array.isArray(list) ? list : []);
    } catch (e) {
      setItems([]);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = (id, delta) => {
    const next = items.map((it) =>
      it._id === id ? { ...it, quantity: Math.max(1, (it.quantity || 1) + delta) } : it
    );
    localStorage.setItem("cartItems", JSON.stringify(next));
    setItems(next);
  };

  const removeItem = (id) => {
    const next = items.filter((it) => it._id !== id);
    localStorage.setItem("cartItems", JSON.stringify(next));
    setItems(next);
  };

  const clearCart = () => {
    localStorage.removeItem("cartItems");
    setItems([]);
  };

  const total = items.reduce((sum, it) => sum + (Number(it.price || 0) * (it.quantity || 1)), 0);

  // Checkout: create orders for each cart item and then remove them from cart
  const checkout = async () => {
    if (items.length === 0 || isCheckingOut) return;
    setIsCheckingOut(true);

    // Seller identity for filtering 'My Orders'
    const sellerIdentityRaw = localStorage.getItem("sellerIdentity");
    const sellerIdentity = sellerIdentityRaw ? JSON.parse(sellerIdentityRaw) : {};

    // Minimal identity fallback: read name/mobile from localStorage set at login
    const nameFallback = localStorage.getItem("userName") || "Seller";
    const mobileFallback = localStorage.getItem("userMobile") || "";
    const token = localStorage.getItem("token");

    try {
      for (const it of items) {
        const payload = {
          name: sellerIdentity?.name || nameFallback || "Seller",
          item: it.productName,
          productImage: it.productImage,
          category: it.productCategory,
          quantity: Number(it.quantity || 1),
          price: Number(it.price || 0),
          district: "Default District", // Fallback for required field
          company: "",
          mobile: sellerIdentity?.mobile || mobileFallback || "0000000000",
          land: "",
          email: "",
          address: "Default Address", // Fallback for required field
          expireDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 7 days from now
          farmerId: it.farmerId, // Use the stored farmer ID
        };
        const res = await fetch("http://localhost:8070/farmerorder/add", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.details || errorData.error || `Order create failed for ${it.productName}`);
        }
      }

      // After successful posts, clear cart
      clearCart();
      alert("Checkout successful. Orders will show in My Orders on the Seller page.");
    } catch (e) {
      console.error("Checkout failed", e);
      alert(`Checkout failed: ${e.message}`);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="nothing"></div>
      <div className="topic">
        <p>My Cart</p>
      </div>
      <div className="cart-container">
        {items.length === 0 ? (
          <p className="empty-note">Your cart is empty.</p>
        ) : (
          <div className="cart-grid">
            {items.map((it) => (
              <div className="cart-card" key={it._id}>
                <img className="cart-img" src={it.productImage} alt={it.productName} />
                <div className="cart-info">
                  <h4 className="cart-name">{it.productName}</h4>
                  <div className="cart-meta">
                    <span>Category: {it.productCategory}</span>
                    <span>Price: Rs. {Number(it.price || 0).toFixed(2)}</span>
                  </div>
                  <div className="cart-qty">
                    <button className="qty-btn" onClick={() => updateQty(it._id, -1)}>-</button>
                    <span className="qty-val">{it.quantity || 1}</span>
                    <button className="qty-btn" onClick={() => updateQty(it._id, 1)}>+</button>
                  </div>
                  <div className="cart-actions">
                    <button className="remove-btn" onClick={() => removeItem(it._id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="cart-summary">
        <span className="total-label">Total:</span>
        <span className="total-value">Rs. {total.toFixed(2)}</span>
        <button className="clear-btn" onClick={clearCart}>Clear Cart</button>
        <button className="checkout-btn" disabled={isCheckingOut} onClick={checkout}>Checkout</button>
      </div>
      <FooterNew />
    </div>
  );
}

export default CartPage;
