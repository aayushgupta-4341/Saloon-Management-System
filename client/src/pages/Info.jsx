import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { site } from "../siteInfo";

// About, Contact, Privacy and Terms pages. The words are simple sample text.
function Info({ page }) {
  const titles = { about: "About us", contact: "Contact us", privacy: "Privacy policy", terms: "Terms of use" };

  return (
    <div>
      <section className="page-hero">
        <h1>{titles[page]}</h1>
        <p>{site.company}</p>
      </section>

      <div className="container info-page">
        {page === "about" && (
          <>
            <p>{site.about}</p>
            <h2>What we do</h2>
            <p>We help customers find the right stylist for men, women and children, see the services and prices clearly, and book a time online. Partner salons manage their stylists, services and bookings in one place.</p>
            <h2>Our promise</h2>
            <p>Clear prices, trained stylists, simple booking and safe online payment.</p>
            <p className="mt"><Link to="/stylists" className="btn">Find a stylist</Link></p>
          </>
        )}

        {page === "contact" && (
          <>
            <p>We are happy to help with bookings, payments and salon partnerships.</p>
            <div className="card">
              <p className="footer-line"><Icon name="pin" size={18} /> {site.address}</p>
              <p className="footer-line"><Icon name="phone" size={18} /> <a href={"tel:" + site.phone.replace(/ /g, "")}>{site.phone}</a></p>
              <p className="footer-line"><Icon name="mail" size={18} /> <a href={"mailto:" + site.email}>{site.email}</a></p>
              <p className="footer-line"><Icon name="clock" size={18} /> {site.hours}</p>
            </div>
          </>
        )}

        {page === "privacy" && (
          <>
            <p>We keep your details safe and use them only to run the booking service.</p>
            <h2>What we collect</h2>
            <p>Your name, age, gender, mobile number and location, and your bookings, payments and reviews.</p>
            <h2>How we use it</h2>
            <p>To show your bookings to the stylist and salon you choose, to send booking updates, and to improve the service. Payments are handled by the payment partner. We do not store card numbers.</p>
            <h2>Your choices</h2>
            <p>You can edit your profile at any time. Write to {site.email} to ask for your account to be removed.</p>
          </>
        )}

        {page === "terms" && (
          <>
            <p>By using {site.name} you agree to these simple terms.</p>
            <h2>Bookings</h2>
            <p>A booking is a request. It is confirmed when the stylist or salon accepts it and the payment is done.</p>
            <h2>Payments</h2>
            <p>You can pay in full or pay an advance. The remaining amount is paid after the service is completed.</p>
            <h2>Respect</h2>
            <p>Please be on time and respect the stylists and salons. Reviews should be honest and polite.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default Info;
