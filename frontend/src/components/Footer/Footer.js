import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebook, faTwitter, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { faLeaf } from "@fortawesome/free-solid-svg-icons";
import "./footer.css";

function Footer() {
  return (
    <div className="container-f">
      <div className="footer text-center">
        <div className="get-connected">
          <div className="get-connected-text">
            <span className="get-connected-span">Follow us</span>
          </div>
          <div className="social-icons">
            <a href="#" className="icon" aria-label="Facebook">
              <FontAwesomeIcon icon={faFacebook} />
            </a>
            <a href="#" className="icon" aria-label="Twitter">
              <FontAwesomeIcon icon={faTwitter} />
            </a>
            <a href="#" className="icon" aria-label="Instagram">
              <FontAwesomeIcon icon={faInstagram} />
            </a>
          </div>
        </div>

        <div className="footer-section">
          <div className="container">
            <div className="container-row">
              <div className="container-row-column1">
                <h6 className="topic">
                  <FontAwesomeIcon className="leaf" icon={faLeaf} /> CropXchange
                </h6>
                <p className="leaf-para">A simple, smart agri marketplace.</p>
              </div>

              <div className="container-row-column2">
                <h6 className="topic">Links</h6>
                <p><a href="#" className="text-reset">Home</a></p>
                <p><a href="#" className="text-reset">Farmer</a></p>
                <p><a href="#" className="text-reset">Seller</a></p>
                <p><a href="#" className="text-reset">Delivery</a></p>
              </div>

              <div className="container-row-column3">
                <h6 className="topic">Help</h6>
                <p><a href="#" className="text-reset">FAQ</a></p>
                <p><a href="#" className="text-reset">Support</a></p>
                <p><a href="#" className="text-reset">Privacy</a></p>
                <p><a href="#" className="text-reset">Terms</a></p>
              </div>
            </div>
          </div>
        </div>

        <div className="copyright">
          © {new Date().getFullYear()} CropXchange
        </div>
      </div>
    </div>
  );
}

export default Footer;
