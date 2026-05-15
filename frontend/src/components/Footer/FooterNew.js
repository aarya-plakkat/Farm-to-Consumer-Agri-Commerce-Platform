import React from "react";
import "./footer.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebook,
  faTwitter,
  faGoogle,
  faInstagram,
  faLinkedin,
} from "@fortawesome/free-brands-svg-icons";

function FooterNew() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer-bar" role="contentinfo">
      <div className="footer-left">
        <a href="/" className="brand" aria-label="CropX home">
          CropX
        </a>
        <span className="separator" aria-hidden="true">•</span>
        <span className="copyright">© {year}</span>
      </div>

      <nav className="footer-links" aria-label="Footer navigation">
        <a href="/farmer">Farmer</a>
        <a href="/seller">Seller</a>
        <a href="/deliveryman">Delivery</a>
        <a href="/common">Common</a>
        <span className="divider" aria-hidden="true">|</span>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/help">Help</a>
        <a href="/about">About</a>
      </nav>

      <div className="footer-social" aria-label="Social media">
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
          <FontAwesomeIcon icon={faFacebook} />
        </a>
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter/X">
          <FontAwesomeIcon icon={faTwitter} />
        </a>
        <a href="https://google.com" target="_blank" rel="noopener noreferrer" aria-label="Google">
          <FontAwesomeIcon icon={faGoogle} />
        </a>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <FontAwesomeIcon icon={faInstagram} />
        </a>
        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <FontAwesomeIcon icon={faLinkedin} />
        </a>
      </div>
    </footer>
  );
}

export default FooterNew;
