import React from "react";
import "./NavbarNotRegistered.css";

function Navbar() {
  return (
    <div className="wrapper">
      <div className="multi_color_border"></div>
      <div className="top_nav">
        <div className="left">
          <div className="logo">
            <img
              src={process.env.PUBLIC_URL + "/Navbar/icon.png"}
              alt=""
              className="navbar-icon"
            />
          </div>
        </div>
        <div className="right">
          <ul>
            <li>
              <a href="/cart">
                <img
                  src={process.env.PUBLIC_URL + "/Navbar/cart.png"}
                  alt=""
                  className="cart"
                />
              </a>
            </li>
            <li>
              <a href="/login" className="login">
                Login
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="bottom_nav">
        <ul>

          <li className="nav-item dropdown">
            <a
              className="nav-link dropdown-toggle"
              href="#"
              id="navbarDropdown"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              Menu
            </a>
            <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
              <li>
                <a className="dropdown-item" href="/login">
                  Farmer
                </a>
              </li>
              <li>
                <a className="dropdown-item" href="/login">
                  Seller
                </a>
              </li>
              <li>
                <a className="dropdown-item" href="/login">
                  Deliveryman
                </a>
              </li>
              <li>
                <a className="dropdown-item" href="/login">
                  Both
                </a>
              </li>
            </ul>
          </li>

          <li>
            <a href="/register">Register</a>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default Navbar;
