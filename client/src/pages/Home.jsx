import { useEffect, useState } from "react";
import { backupFor } from "../imageLinks";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage, imageUrl } from "../api";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import ServiceCard from "../components/ServiceCard";
import Stars from "../components/Stars";
import StylistCard from "../components/StylistCard";
import { bannerPhoto, categoryPhotos, categoryText } from "../images";

function Home({ user, cart, setCart }) {
  const navigate = useNavigate();
  const [home, setHome] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [hasOffer, setHasOffer] = useState(true); // guests get the offer when they sign up

  useEffect(() => {
    async function loadData() {
      try {
        setHome((await api.get("/home")).data.data);
        setCategories((await api.get("/categories")).data.data);
        if (user && user.role === "customer") {
          setHasOffer((await api.get("/offers/first-service")).data.data.eligible);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    }
    loadData();
  }, [user]);

  function handleSearch(e) {
    e.preventDefault();
    navigate("/stylists?q=" + encodeURIComponent(search.trim()));
  }

  // "Book Now" on a service card: put the service in the cart and open the cart
  function bookService(service) {
    setCart({ ...cart, stylistId: service.stylist._id, serviceIds: [service._id], date: "", time: "" });
    navigate("/cart");
  }

  const showVoucher = !user || user.role === "customer";
  // some photos of the salons for the picture strip
  const salonPhotos = home ? home.salons.flatMap((salon) => salon.gallery.slice(0, 2)) : [];

  return (
    <div>
      <section className="hero" style={{ backgroundImage: `url(${imageUrl(bannerPhoto)}), url(${backupFor(bannerPhoto)})` }}>
        <div className="hero-inner">
          <h1>Book a trusted stylist near you</h1>
          <p className="lead">Haircuts, beard care, makeup and spa for men, women and children. Choose a service, pick a time and pay online.</p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input placeholder="Search ur stylist" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search stylist" />
            <button className="btn" type="submit">Search</button>
          </form>
          <div className="hero-actions">
            <Link to="/stylists" className="btn">Browse stylists</Link>
            <Link to="/salons" className="btn-light">View salons</Link>
          </div>
        </div>
      </section>

      <div className="container">
        {showVoucher && (
          <div className="strip" style={{ marginTop: 0 }}>
            <span><Icon name="tag" size={16} /> {hasOffer ? "You have 1 voucher here: 30% off on your first service" : "You have no vouchers right now"}</span>
            <Link to="/stylists">Book now</Link>
          </div>
        )}

        {/* men, women and children: click to see their services */}
        <section className="section">
          <div className="section-head">
            <h2>Categories</h2>
            <p>Choose who the service is for</p>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <Link key={category._id} to={"/categories/" + category.slug} className="category-card" aria-label={category.name}>
                <Photo
                  src={categoryPhotos[category.slug] || categoryPhotos[category.name] || categoryPhotos[category.name?.toLowerCase()]}
                  alt={category.name}
                />
                <h3>{category.name}</h3>
                <p className="grey small">{categoryText[category.slug] || categoryText[category.name?.toLowerCase()] || "Explore services and find the right stylist for you."}</p>
              </Link>
            ))}
          </div>
        </section>

        {home && home.services.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>Our services</h2>
              <p>Popular services from our top rated stylists</p>
            </div>
            <div className="grid grid-3">
              {home.services.map((service) => <ServiceCard key={service._id} service={service} onBook={bookService} />)}
            </div>
            <p className="center mt">
              <Link to="/categories/men" className="btn-light btn-small">Men services</Link>{" "}
              <Link to="/categories/women" className="btn-light btn-small">Women services</Link>{" "}
              <Link to="/categories/children" className="btn-light btn-small">Children services</Link>
            </p>
          </section>
        )}

        <section className="section">
          <div className="section-head">
            <h2>Our professional stylists</h2>
            <p>Experienced stylists, barbers and beauty experts</p>
          </div>
          <div className="grid grid-3">
            {home && home.stylists.map((stylist) => <StylistCard key={stylist._id} stylist={stylist} user={user} />)}
          </div>
          <p className="center mt"><Link to="/stylists" className="btn-light">View all stylists</Link></p>
        </section>

        {home && home.salons.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>Our salons</h2>
              <p>Partner salons in your city</p>
            </div>
            <div className="grid grid-3">
              {home.salons.map((salon) => (
                <div key={salon._id} className="salon-card">
                  <Photo src={salon.gallery[0]} alt={salon.name} />
                  <div className="thumbs">
                    {salon.gallery.slice(1, 4).map((photo) => <Photo key={photo} src={photo} alt={salon.name + " photo"} />)}
                  </div>
                  <div className="body">
                    <h3>{salon.name}</h3>
                    <p className="grey small">{salon.salonType} Salon · {salon.city}</p>
                    <p className="small">{salon.branches.map((b) => b.area).join(", ")}</p>
                    <Link to={"/salons/" + salon._id} className="small">View salon</Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {salonPhotos.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>Inside our salons</h2>
            </div>
            <div className="gallery-grid">
              {salonPhotos.map((photo, index) => <Photo key={photo + index} src={photo} alt="Inside a salon" />)}
            </div>
          </section>
        )}

        <section className="section">
          <div className="section-head">
            <h2>How it works</h2>
          </div>
          <div className="steps">
            <div className="step"><div className="number">1</div><h3>Choose a category</h3><p className="grey small">Men, women or children.</p></div>
            <div className="step"><div className="number">2</div><h3>Pick a service</h3><p className="grey small">See price and time, then press Book Now.</p></div>
            <div className="step"><div className="number">3</div><h3>Book and pay</h3><p className="grey small">Choose a date and time. Pay full or an advance.</p></div>
            <div className="step"><div className="number">4</div><h3>Visit and rate</h3><p className="grey small">Go to the salon and share your experience.</p></div>
          </div>
        </section>

        {home && home.reviews.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>What customers say</h2>
            </div>
            <div className="grid grid-2">
              {home.reviews.map((review) => (
                <div key={review._id} className="review-card">
                  <Stars rating={review.rating} />
                  <p className="quote">"{review.comment}"</p>
                  <p className="small grey">{review.customerName}{review.stylistName && " about " + review.stylistName}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Home;
