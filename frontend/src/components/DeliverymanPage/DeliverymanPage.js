import React, { useEffect, useState } from "react";
//import { Link } from "react-router-dom";
import "./DeliverymanPage.css";
import Navbar from "../Navbar/Navbar";
import FooterNew from "../Footer/FooterNew";
//import Categories from "../Catoegories/Categories";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";
import TypeWriter from "../AutoWritingText/TypeWriter";

function DeliverymanPage() {
  const [sellerOrders, setSellerOrders] = useState([]);
  const [farmerOrders, setFarmerOrders] = useState([]);
  const [deliveryPosts, setDeliveryPosts] = useState([]);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myActive, setMyActive] = useState([]);
  const [activeDeliveries, setActiveDeliveries] = useState([]);
  const [deliveryHistory, setDeliveryHistory] = useState([]);
  const [history, setHistory] = useState([]);

  const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  // Helper: advance status to next stage
  const advanceStatus = async (orderId, currentStatus) => {
    const flow = ["Accepted", "PickedUp", "InTransit", "Delivered"];
    const idx = flow.indexOf(currentStatus);
    const next = idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : null;
    if (!next) return;
    await updateStatus(orderId, next);
  };

  // Move function declarations above useEffect so eslint/no-undef won't flag usage before definition
  async function fetchAvailableJobs() {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch("http://localhost:8070/delivery/jobs/available", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setAvailableJobs(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load available jobs", e);
      setAvailableJobs([]);
    }
  }

  // Load my active deliveries (assigned to me, not Delivered)
  async function fetchActiveDeliveries() {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch("http://localhost:8070/delivery/jobs/active", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setActiveDeliveries(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load active deliveries", e);
      setActiveDeliveries([]);
    }
  }

  // Load delivery history (assigned to me, Delivered)
  async function fetchMyHistory() {
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : "";
      const res = await fetch("http://localhost:8070/delivery/jobs/history", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setDeliveryHistory(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Failed to load delivery history", e);
      setDeliveryHistory([]);
    }
  }

  // Accept a job
  const acceptJob = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:8070/delivery/jobs/accept/${orderId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) throw new Error("Accept failed");
      await Promise.all([fetchAvailableJobs(), fetchActiveDeliveries()]);
    } catch (e) {
      console.error(e);
      alert("Failed to accept job");
    }
  };

  // Update delivery status
  const updateStatus = async (orderId, status) => {
    try {
      const res = await fetch(`http://localhost:8070/delivery/jobs/status/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Status update failed");
      await Promise.all([fetchActiveDeliveries(), fetchMyHistory()]);
    } catch (e) {
      console.error(e);
      alert("Failed to update status");
    }
  };

  useEffect(() => {
    fetchAvailableJobs();
    fetchActiveDeliveries();
    fetchMyHistory();
  }, []);

  return (
    <div>
      <Navbar />
      <div className="nothing"></div>
      <div className="crop-container">
        <img
          src="https://imgnew.outlookindia.com/public/uploads/articles/2019/1/31/amazon.jpg"
          alt=""
          className="crop-image"
        />
      </div>

      <div className="type-writer-container">
        <TypeWriter
          text="Welcome Deliverymen!"
          loop={false}
          className="writer"
          textStyle={{
            fontFamily: "Gill Sans",
            fontSize: "60px",
          }}
        />
      </div>

      <div className="nothing2"></div>

      {/* Primary section: Available Jobs */}
      <div className="topic">
        <p>Available Jobs</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {availableJobs.length > 0 ? (
            availableJobs.slice(0, 8).map((job) => (
              <div key={job._id} className="order-item">
                <img
                  src={job.productImage}
                  alt={job.item}
                  className="order-image"
                />
                <div className="order-content">
                  <h3>{job.item}</h3>
                  <span className={`status-badge status-${job.status === "ready_for_pickup" ? "available" : "available"}`}>
                    {job.status === "ready_for_pickup" ? "Available" : job.status}
                  </span>

                  <p><strong>Weight:</strong> {job.quantity} kg</p>
                  <p><strong>Date:</strong> {job.expireDate}</p>
                  <p><strong>Pickup:</strong> {job.district || job.address || "N/A"}</p>
                  <p><strong>Drop:</strong> {job.company || job.name || "Seller/Buyer"}</p>

                  <p className="order-price">Rs. {job.price}</p>

                  <button
                    className="supply-button"
                    onClick={() => acceptJob(job._id)}
                  >
                    Accept Job
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-note">No jobs available right now.</p>
          )}
        </div>
      </div>

      <div className="nothing2"></div>


      {/* My Active Deliveries */}
      <div className="nothing2"></div>
      <div className="topic">
        <p>My Active Deliveries</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {activeDeliveries.length > 0 ? (
            activeDeliveries.map((d) => (
              <div key={d._id} className="order-item">
                <img src={d.productImage} alt={d.item} className="order-image" />
                <div className="order-content">
                  <h3>{d.item}</h3>
                  <span className={`status-badge status-${d.status.toLowerCase().replace(" ", "")}`}>
                    {d.status}
                  </span>

                  <p><strong>Weight:</strong> {d.quantity} kg</p>
                  <p><strong>Pickup:</strong> {d.district || d.address || "N/A"}</p>
                  <p><strong>Drop:</strong> {d.company || d.name || "Seller/Buyer"}</p>

                  <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {d.status === "Accepted" && (
                      <button className="supply-button" onClick={() => advanceStatus(d._id, "Accepted")}>
                        Mark as Picked Up
                      </button>
                    )}
                    {d.status === "PickedUp" && (
                      <button className="supply-button" onClick={() => advanceStatus(d._id, "PickedUp")}>
                        Mark In Transit
                      </button>
                    )}
                    {d.status === "InTransit" && (
                      <button className="supply-button" onClick={() => advanceStatus(d._id, "InTransit")}>
                        Mark as Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-note">No active deliveries. Accept a job to start.</p>
          )}
        </div>
      </div>

      {/* Delivery History & Earnings */}
      <div className="nothing2"></div>
      <div className="topic">
        <p>Delivery History & Earnings</p>
      </div>
      <div className="orders-wrapper">
        <div className="orders-container">
          {deliveryHistory.length > 0 ? (
            deliveryHistory.map((h) => (
              <div key={h._id} className="order-item">
                <img src={h.productImage} alt={h.item} className="order-image" />
                <div className="order-content">
                  <h3>{h.item}</h3>
                  <span className="status-badge status-delivered">Delivered</span>

                  <p><strong>Quantity:</strong> {h.quantity} kg</p>
                  <p><strong>Date:</strong> {h.expireDate}</p>
                  <p><strong>To:</strong> {h.name || h.company || "Seller"}</p>

                  <p className="order-price">Rs. {h.price}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-note">No completed deliveries yet.</p>
          )}
        </div>
      </div>

      <FooterNew />
    </div >
  );
}

export default DeliverymanPage;
