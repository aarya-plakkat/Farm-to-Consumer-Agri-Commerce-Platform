import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CropInfoModal.css";

const CropInfoModal = ({ isOpen, onClose, cropName, farmerId }) => {
  const [inventory, setInventory] = useState({ quantity: 0, unit: "kg" });
  const [orderInfo, setOrderInfo] = useState({
    pendingOrderCount: 0,
    pendingOrderQuantity: 0,
    recentBuyers: [],
    pendingOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && cropName && farmerId) {
      fetchCropInfo();
    }
  }, [isOpen, cropName, farmerId]);

  const fetchCropInfo = async () => {
    setLoading(true);
    setError("");
    try {
      const inventoryRes = await axios.get(
        `http://localhost:8070/inventory/${farmerId}/${cropName}`
      );
      setInventory(inventoryRes.data);

      const ordersRes = await axios.get(
        `http://localhost:8070/order/pending/${farmerId}/${cropName}`
      );
      const data = ordersRes.data || {};
      setOrderInfo({
        pendingOrderCount: data.pendingOrderCount || 0,
        pendingOrderQuantity: data.pendingOrderQuantity || 0,
        recentBuyers: data.recentBuyers || [],
        pendingOrders: data.pendingOrders || [],
      });
    } catch (err) {
      console.error("Error fetching crop info:", err);
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const acceptOrder = async (orderId) => {
    try {
      setActionLoadingId(orderId);
      setError("");
      await axios.post(`http://localhost:8070/sellerorder/${orderId}/accept`, {
        farmerId,
        cropName,
      });
      await fetchCropInfo();
    } catch (err) {
      console.error("Accept failed", err);
      setError("Accept failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  const rejectOrder = async (orderId) => {
    try {
      setActionLoadingId(orderId);
      setError("");
      await axios.post(`http://localhost:8070/sellerorder/${orderId}/reject`, {
        farmerId,
        cropName,
      });
      await fetchCropInfo();
    } catch (err) {
      console.error("Reject failed", err);
      setError("Reject failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="crop-modal-overlay" onClick={onClose}>
      <div className="crop-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="crop-modal-close" onClick={onClose}>&times;</button>
        <h2 className="crop-modal-title">{cropName}</h2>

        {loading ? (
          <div className="crop-modal-loading">Loading...</div>
        ) : (
          <>
            {error && <div style={{ color: "#c62828", marginBottom: 10 }}>{error}</div>}

            <div className="crop-modal-section">
              <h3>Inventory</h3>
              <p>
                <strong>Available:</strong> {inventory.quantity} {inventory.unit}
              </p>
            </div>

            <div className="crop-modal-section">
              <h3>Pending Seller Orders</h3>
              <p>
                <strong>Orders:</strong> {orderInfo.pendingOrderCount} | <strong>Total qty:</strong> {orderInfo.pendingOrderQuantity} {inventory.unit}
              </p>
              <ul className="orders-list">
                {(orderInfo.pendingOrders || []).length === 0 && <li>No pending orders.</li>}
                {(orderInfo.pendingOrders || []).map((o) => (
                  <li key={o._id} className="order-item">
                    <h4>{o.name} — {o.item}</h4>
                    <div className="order-meta">Qty: {o.quantity} {inventory.unit} | Price: Rs.{o.price}</div>
                    <div className="crop-modal-actions">
                      <button
                        className="btn btn-accept"
                        disabled={!!actionLoadingId}
                        onClick={() => acceptOrder(o._id)}
                      >
                        {actionLoadingId === o._id ? "Accepting..." : "Accept Order"}
                      </button>
                      <button
                        className="btn btn-reject"
                        disabled={!!actionLoadingId}
                        onClick={() => rejectOrder(o._id)}
                      >
                        {actionLoadingId === o._id ? "Rejecting..." : "Reject Order"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CropInfoModal;
