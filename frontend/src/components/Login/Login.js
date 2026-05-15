import "./login.css";
import React, { useState } from "react";
import Navbar from "../Navbar/Navbar";
import FooterNew from "../Footer/FooterNew";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userRole, setUserRole] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    // Check if email or userRole is empty
    if (!email || !password || !userRole) {
      alert("Please fill in all fields.");
      return;
    }

    let url = "";

    switch (userRole) {
      case "Farmer":
        url = "http://localhost:8070/farmer/login";
        break;
      case "Seller":
        url = "http://localhost:8070/seller/login";
        break;
      case "Deliveryman":
        url = "http://localhost:8070/deliveryman/login";
        console.log(email, password, userRole);
        break;
      default:
        break;
    }

    fetch(url, {
      method: "POST",
      crossDomain: true,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        email,
        password,
        userRole,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(data, "userRegister");
        if (data.status === "ok") {
          alert("Login successful");
          // Save auth token
          window.localStorage.setItem("token", data.data || data.token);
          // Mark user as logged-in to show registered navbar
          window.localStorage.setItem("isRegisteredNavbar", "true");
          // Persist role and user id/name/mobile for filtering on dashboards
          const user = data.user || {};
          const roleToSave = user.role || userRole;
          const userIdToSave = user._id || user.id || data.userId;
          const nameToSave = user.name || data.name || "";
          const mobileToSave = user.mobile || data.mobile || "";
          if (roleToSave) window.localStorage.setItem("role", roleToSave);
          if (userIdToSave) window.localStorage.setItem("userId", userIdToSave);
          if (nameToSave) window.localStorage.setItem("userName", nameToSave);
          if (mobileToSave) window.localStorage.setItem("userMobile", mobileToSave);

          // Role-based redirect to respective dashboard
          switch (roleToSave) {
            case "Farmer":
              window.location.href = "/farmer";
              break;
            case "Seller":
              window.location.href = "/seller";
              break;
            case "Deliveryman":
              window.location.href = "/deliveryman";
              break;
            default:
              window.location.href = "/";
          }
        } else {
          alert("Login failed. Please check your credentials.");
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        alert("Login failed. Please try again later.");
      });
  }

  return (
    <div>
      <Navbar />
      <div className="login-container">
        <div className="login-image">
          <img
            src="https://assets-global.website-files.com/5d2fb52b76aabef62647ed9a/6195c8e178a99295d45307cb_allgreen1000-550.jpg"
            alt=""
            className="img-login"
          />
        </div>
        <div className="login-inner-container">
          <form onSubmit={handleSubmit}>
            <h3>Sign In</h3>

            <div className="email">
              <label>Email address</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="password">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="role">
              <label>Role</label>
              <select
                className="form-control"
                onChange={(e) => setUserRole(e.target.value)}
              >
                <option value="">Select Role</option>
                <option value="Farmer">Farmer</option>
                <option value="Seller">Seller</option>
                <option value="Deliveryman">Deliveryman</option>
              </select>
            </div>

            <div className="checkbox-container">
              <input type="checkbox" className="checkbox" id="customCheck1" />
              <label className="text" htmlFor="customCheck1">
                Remember me
              </label>
            </div>

            <div className="login-button-container">
              <button type="submit" className="login-button">
                Submit
              </button>
            </div>

            <p className="text-register">
              Don't have an account? <a href="/register">Sign Up</a>
            </p>
          </form>
        </div>
      </div>
      <FooterNew />
    </div>
  );
}

export default Login;
