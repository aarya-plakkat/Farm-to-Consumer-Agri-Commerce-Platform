import React, { useState, useEffect } from "react";
//import { Link } from "react-router-dom";
import "./FarmerPage.css";
import Navbar from "../Navbar/Navbar";
import FooterNew from "../Footer/FooterNew";
import Categories from "../Catoegories/Categories";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faTruck,
  faInfoCircle,
  faCheckCircle,
  faAngleLeft,
  faAngleRight,
} from "@fortawesome/free-solid-svg-icons";
import TypeWriter from "../AutoWritingText/TypeWriter";
import farmerHero from "../../images/farmerherosection.jpg";

function FarmerPage() {
  const [sellerOrders, setSellerOrders] = useState([]);
  const [sellerStart, setSellerStart] = useState(0);
  const itemsPerView = 3; // was 4, now show only three at once
  const [deliveryPosts, setDeliveryPosts] = useState([]);
  const [dispatchHistory, setDispatchHistory] = useState([]);

  const refreshSellerOrders = async () => {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      // const farmerId = typeof window !== "undefined" ? window.localStorage.getItem("userId") : "";
      const response = await fetch(`http://localhost:8070/farmerorder/`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json();
      const allOrders = Array.isArray(data) ? data : [];

      // Segregate Active vs History
      const active = allOrders.filter(o => o.status === 'pending' || !o.status);
      const history = allOrders.filter(o =>
        o.status === 'confirmed' ||
        o.status === 'Accepted' ||
        o.status === 'PickedUp' ||
        o.status === 'InTransit' ||
        o.status === 'Delivered'
      );

      setSellerOrders(active);
      setDispatchHistory(history);
    } catch (e) {
      console.error("Failed to load farmer orders", e);
      setSellerOrders([]);
      setDispatchHistory([]);
    }
  };

  useEffect(() => {
    refreshSellerOrders();
  }, []);

  const canPrevSeller = sellerStart > 0;
  const canNextSeller = sellerStart + itemsPerView < sellerOrders.length;
  const prevSeller = () => setSellerStart((s) => Math.max(0, s - itemsPerView));
  const nextSeller = () =>
    setSellerStart((s) =>
      Math.min(Math.max(0, sellerOrders.length - itemsPerView), s + itemsPerView)
    );

  const confirmOrder = async (id) => {
    if (!id) return;
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch(`http://localhost:8070/farmerorder/confirm/${id}`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Confirm failed");
      await refreshSellerOrders();
      // History is now handled by backend state in refreshSellerOrders
    } catch (e) {
      console.error(e);
      alert("Failed to confirm order");
    }
  };

  // New: Ready for Pickup action
  const readyForPickup = async (id) => {
    if (!id) return;
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch(`http://localhost:8070/farmerorder/ready/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
      });

      if (!res.ok) {
        // Fallback: update via generic update endpoint
        await fetch(`http://localhost:8070/farmerorder/update/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ status: "ready_for_pickup" }),
        });
      }

      // Notify local listeners (seller & deliverymen could be implemented via WebSocket later)
      if (window && typeof window.dispatchEvent === "function") {
        window.dispatchEvent(new CustomEvent("farmer-order-ready", { detail: { id } }));
      }

      await refreshSellerOrders();
      alert("Order marked Ready for Pickup.");
    } catch (e) {
      console.error(e);
      alert("Failed to mark as Ready for Pickup");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="nothing"></div>
      <div className="crop-container">
        <img src={farmerHero} alt="Farmer hero" className="crop-image" />
      </div>

      <div className="type-writer-container">
        <TypeWriter
          text="Welcome Farmers!"
          loop={false}
          className="writer"
          textStyle={{ fontFamily: "Gill Sans", fontSize: "60px", color: "#000" }}
        />
      </div>

      <div className="categories-container">
        <div className="categories-div">
          <Categories />
        </div>
      </div>

      <div className="nothing2"></div>
      <div className="topic">
        <p>Seller's Orders</p>
      </div>

      <div className="orders-wrapper">
        {/* Left arrow */}
        {sellerOrders.length > itemsPerView && (
          <button
            className="carousel-btn carousel-btn-left"
            onClick={prevSeller}
            disabled={!canPrevSeller}
            aria-label="Previous orders"
          >
            <FontAwesomeIcon icon={faAngleLeft} />
          </button>
        )}
        <div className="orders-container">
          {sellerOrders
            .slice(sellerStart, sellerStart + itemsPerView)
            .map((order) => (
              <div key={order._id} className="order-item1">
                <img src={order.productImage} alt={order.item} className="order-image" />
                <p>{order.item}</p>
                <p>Quantity: {order.quantity}</p>
                <p>Price: Rs.{order.price}</p>
                <p>Delivery Date: {order.expireDate}</p>
                {order.district && <p>District: {order.district}</p>}
                {order.name && <p>Seller: {order.name}</p>}
                {order.mobile && <p>Mobile: {order.mobile}</p>}
                <p>Status: {order.status || "pending"}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  {order.status !== "confirmed" && order.status !== "ready_for_pickup" && (
                    <button className="supply-button" onClick={() => confirmOrder(order._id)}>
                      <FontAwesomeIcon icon={faCheckCircle} /> Confirm
                    </button>
                  )}
                  {order.status === "confirmed" && (
                    <button className="supply-button" onClick={() => readyForPickup(order._id)}>
                      <FontAwesomeIcon icon={faTruck} /> Ready for Pickup
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
        {/* Right arrow */}
        {sellerOrders.length > itemsPerView && (
          <button
            className="carousel-btn carousel-btn-right"
            onClick={nextSeller}
            disabled={!canNextSeller}
            aria-label="Next orders"
          >
            <FontAwesomeIcon icon={faAngleRight} />
          </button>
        )}
      </div>

      {/* History Section */}
      <div className="nothing2"></div>
      <div className="topic">
        <p>Dispatch History</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {dispatchHistory.length > 0 ? (
            dispatchHistory.map((h) => (
              <div key={h._id} className="order-item">
                <img src={h.productImage} alt={h.item} className="order-image" />
                <p><strong>{h.item}</strong></p>
                <p>Quantity: {h.quantity} kg</p>
                <p>Date: {h.expireDate}</p>
                <p>To: {h.name || h.company || "Seller"}</p>
                {h.deliverymanId && <p>📦 Deliveryman Assigned</p>}
                <span className={`status-badge ${h.status === 'Delivered' ? 'status-delivered' :
                    h.status === 'InTransit' ? 'status-transit' :
                      h.status === 'PickedUp' ? 'status-picked' :
                        h.status === 'Accepted' ? 'status-assigned' :
                          h.status === 'confirmed' ? 'status-confirmed' : 'status-ready'
                  }`}>
                  {h.status}
                </span>
              </div>
            ))
          ) : (
            <p className="empty-note">No dispatch history yet.</p>
          )}
        </div>
      </div>

      <FooterNew />
    </div>
  );
}

export default FarmerPage;
