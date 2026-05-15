import React from "react";
import "./NavbarRegistered.css";
import { Link } from "react-router-dom";

function Navbar() {
  const handleLogout = (e) => {
    e.preventDefault();
    try {
      // Clear auth/session flags so registered navbar is hidden
      window.localStorage.removeItem("token");
      window.localStorage.removeItem("role");
      window.localStorage.removeItem("userId");
      window.localStorage.removeItem("userName");
      window.localStorage.removeItem("userMobile");
      window.localStorage.removeItem("isRegisteredNavbar");
    } catch (err) {
      console.error("Failed to clear session:", err);
    }
    // Redirect to login
    window.location.href = "/login";
  };

  // Determine home link based on logged-in role
  const role =
    typeof window !== "undefined"
      ? window.localStorage.getItem("role")
      : null;
  const homeLink =
    role === "Farmer"
      ? "/farmer"
      : role === "Seller"
        ? "/seller"
        : role === "Deliveryman"
          ? "/deliveryman"
          : "/";

  // Cart badge count (Seller only)
  const cartCount = (() => {
    if (role !== "Seller") return 0;
    try {
      const raw = localStorage.getItem("cartItems");
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list)
        ? list.reduce((sum, it) => sum + (it.quantity || 1), 0)
        : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <nav className="navbar navbar-expand-lg navbar-light fixed-top">
      <div className="container-fluid">
        <a className="navbar-brand" href={homeLink}>
          <img
            src={process.env.PUBLIC_URL + "/Navbar/icon.png"}
            alt=""
            className="navbar-icon"
          />
        </a>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarSupportedContent"
          aria-controls="navbarSupportedContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarSupportedContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">


            <li className="menu dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#" // no navigation; just open dropdown
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Menu
              </a>
              <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                <li>
                  <a className="dropdown-item" href="/farmer">
                    Farmer
                  </a>
                </li>
                <li>
                  <a className="dropdown-item" href="/seller">
                    Seller
                  </a>
                </li>

                <li>
                  <a className="dropdown-item" href="/deliveryman">
                    Deliveryman
                  </a>
                </li>
              </ul>
            </li>

          </ul>

          <ul className="navbar-nav">

            {role === "Seller" && (
              <li className="nav-item">
                <a className="cartitem" href="/cart">
                  <img
                    src={process.env.PUBLIC_URL + "/Navbar/cart.png"}
                    alt=""
                    className="cart"
                  />
                  {cartCount > 0 && (
                    <span className="cart-badge">{cartCount}</span>
                  )}
                </a>
              </li>
            )}

            <li className="nav-item">
              <a className="login" href="/login" onClick={handleLogout}>
                Logout
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
