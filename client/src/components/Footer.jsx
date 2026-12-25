import { Link } from "react-router-dom";
import Icon from "./Icon";
import { site } from "../siteInfo";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <Link to="/" className="logo"><Icon name="scissors" size={24} /> {site.name}</Link>
          <p className="footer-text">{site.tagline}. {site.about}</p>
          <div className="social-links">
            {site.social.map((item) => (
              <a key={item.name} href={item.url} target="_blank" rel="noreferrer" aria-label={item.name}>{item.short}</a>
            ))}
          </div>
        </div>

        <div>
          <h4>Quick links</h4>
          <Link to="/">Home</Link>
          <Link to="/stylists">Find a stylist</Link>
          <Link to="/salons">Our salons</Link>
          <Link to="/orders">My orders</Link>
          <Link to="/login">Login or sign up</Link>
        </div>

        <div>
          <h4>Services</h4>
          <Link to="/categories/men">Men</Link>
          <Link to="/categories/women">Women</Link>
          <Link to="/categories/children">Children</Link>
        </div>

        <div>
          <h4>Company</h4>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms of use</Link>
        </div>

        <div>
          <h4>Contact</h4>
          <p className="footer-line"><Icon name="pin" size={16} /> {site.address}</p>
          <p className="footer-line"><Icon name="phone" size={16} /> <a href={"tel:" + site.phone.replace(/ /g, "")}>{site.phone}</a></p>
          <p className="footer-line"><Icon name="mail" size={16} /> <a href={"mailto:" + site.email}>{site.email}</a></p>
          <p className="footer-line"><Icon name="clock" size={16} /> {site.hours}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {site.company}. All rights reserved.</span>
        <span>
          <Link to="/privacy">Privacy policy</Link> · <Link to="/terms">Terms of use</Link>
        </span>
      </div>
    </footer>
  );
}

export default Footer;
