import React from "react";
import "./Navbar.css";
import NavbarRegistered from "../NavbarRegistered/NavbarRegistered";

function Navbar() {
  const isLoggedIn =
    typeof window !== "undefined" && !!window.localStorage.getItem("token");
  const showRegistered =
    typeof window !== "undefined" &&
    window.localStorage.getItem("isRegisteredNavbar") === "true";
  const useRegistered = isLoggedIn && showRegistered;

  return useRegistered ? (
    <NavbarRegistered />
  ) : (
    <nav className="navbar navbar-expand-lg navbar-light fixed-top">
      <div className="container-fluid">
        <a className="navbar-brand" href="/">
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
                href="/"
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
            <li className="nav-item">
              <a className="cartitem" href="/register">
                <img
                  src={process.env.PUBLIC_URL + "/Navbar/cart.png"}
                  alt=""
                  className="cart"
                />
              </a>
            </li>

            <li className="nav-item">
              <a className="login" href="/login">
                Login
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
