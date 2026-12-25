import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import ServiceCard from "../components/ServiceCard";
import Stars from "../components/Stars";
import { coverPhoto } from "../images";
import { getStylistTags } from "../helpers";

function StylistDetail({ cart, setCart, user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stylist, setStylist] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tab, setTab] = useState("services");
  const [showAllWork, setShowAllWork] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setStylist((await api.get("/stylists/" + id)).data.data);
        setServices((await api.get("/services?stylist=" + id)).data.data);
        setReviews((await api.get("/stylists/" + id + "/reviews")).data.data);
      } catch (error) {
        if (error.response && error.response.status === 404) setNotFound(true);
        else toast.error(getErrorMessage(error));
      }
    }
    loadData();

    // The cart can hold services of one stylist only
    if (cart.stylistId !== id) setCart({ ...cart, stylistId: id, serviceIds: [] });
  }, [id, user]);

  const selectedIds = cart.stylistId === id ? cart.serviceIds : [];

  function toggleService(serviceId) {
    const newIds = selectedIds.includes(serviceId) ? selectedIds.filter((x) => x !== serviceId) : [...selectedIds, serviceId];
    setCart({ ...cart, stylistId: id, serviceIds: newIds });
  }

  async function handleLike(item) {
    if (!user) {
      toast.info("Please log in to like a photo");
      navigate("/login", { state: { from: "/stylists/" + id } });
      return;
    }
    try {
      const res = await api.post("/stylists/" + id + "/gallery/" + item._id + "/like");
      const gallery = stylist.gallery.map((g) => (g._id === item._id ? { ...g, likes: res.data.data.likes, liked: res.data.data.liked } : g));
      setStylist({ ...stylist, gallery });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (notFound) return <div className="container"><div className="empty">Stylist not found. <Link to="/stylists">See all stylists</Link></div></div>;
  if (!stylist) return <div className="container">Loading...</div>;

  const tags = getStylistTags(stylist, user);
  const branch = stylist.branch;
  const mapLink = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent((branch.address || branch.area) + ", " + branch.city);
  const workPhotos = showAllWork ? stylist.gallery : stylist.gallery.slice(0, 6);
  const brands = stylist.salon.brands || [];
  const mainPhoto = stylist.user.photo || (stylist.gallery.length > 0 ? stylist.gallery[0].image : coverPhoto);

  return (
    <div className="container">
      <div className="stylist-top">
        <Photo src={mainPhoto} alt={stylist.user.name} />
        <div className="info-card">
          <div className="tags" style={{ marginTop: 0 }}>
            {tags.map((tag) => <span key={tag.text} className={"tag tag-" + tag.color}>{tag.text}</span>)}
          </div>
          <h1>{stylist.user.name}</h1>
          <p className="grey">{stylist.specialization}</p>

          <div className="info-row" role="button" tabIndex={0} onClick={() => setTab("profile")} style={{ cursor: "pointer" }}>
            <Stars rating={stylist.ratingAverage} />
            <span>{Number(stylist.ratingAverage).toFixed(1)} ({stylist.ratingCount} ratings)</span>
          </div>
          <div className="info-row">
            <span><Icon name="clock" size={16} /> {branch.openingTime} - {branch.closingTime} · {stylist.salon.name}</span>
          </div>
          <a className="info-row" href={mapLink} target="_blank" rel="noreferrer">
            <span><Icon name="pin" size={16} /> {branch.address ? branch.address + ", " : ""}{branch.area}, {branch.city}</span>
            <Icon name="arrow" size={16} />
          </a>
          <p className="small grey mt">
            {stylist.experience} years experience{stylist.qualification ? " · " + stylist.qualification : ""}
            {stylist.languages.length > 0 && " · Speaks " + stylist.languages.join(", ")}
          </p>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === "services" ? "on" : ""} onClick={() => setTab("services")}>services</button>
        <button className={tab === "profile" ? "on" : ""} onClick={() => setTab("profile")}>profile</button>
      </div>

      {tab === "services" && (
        <>
          {services.length === 0 && <p className="grey">No services added yet.</p>}
          <div className="grid grid-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} selected={selectedIds.includes(service._id)} onToggle={toggleService} />
            ))}
          </div>

          {brands.length > 0 && (
            <>
              <h2>Brands</h2>
              <div className="row">{brands.map((brand) => <span key={brand} className="brand-chip">{brand}</span>)}</div>
            </>
          )}
        </>
      )}

      {tab === "profile" && (
        <>
          <div className="card">
            <h3>About {stylist.user.name}</h3>
            <p className="grey">{stylist.specialization}</p>
            <p className="grey small">{stylist.experience} years experience{stylist.qualification ? " · " + stylist.qualification : ""}</p>
            {stylist.services.length > 0 && <p className="small">Services provided: {stylist.services.map((s) => s.name).join(", ")}</p>}
          </div>

          <div className="section-title">
            <h2>endeavor</h2>
            {stylist.gallery.length > 6 && <button className="link-button" onClick={() => setShowAllWork(!showAllWork)}>{showAllWork ? "Show less" : "View all"}</button>}
          </div>
          {stylist.gallery.length === 0 && <p className="grey">No work photos added yet.</p>}
          <div className="grid grid-3">
            {workPhotos.map((item) => (
              <div key={item._id} className="work-card">
                <Photo src={item.image} alt={item.title || "Work"} />
                <div className="info">
                  <span>{item.title}</span>
                  <button className={item.liked ? "heart on" : "heart"} onClick={() => handleLike(item)} aria-label="Like this photo">
                    <Icon name="heart" size={16} /> {item.likes}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h2>Certifications</h2>
          {stylist.certifications.length === 0 && <p className="grey">No certificates added yet.</p>}
          <div className="grid grid-3">
            {stylist.certifications.map((cert) => (
              <div key={cert._id} className="work-card">
                <Photo src={cert.image} alt={cert.title} />
                <div className="info">{cert.title}</div>
              </div>
            ))}
          </div>

          <h2 id="reviews">Reviews</h2>
          {reviews.length === 0 && <p className="grey">No reviews yet.</p>}
          <div className="grid grid-2">
            {reviews.map((review) => (
              <div key={review._id} className="review-card">
                <div className="row space-between">
                  <b>{review.customer ? review.customer.name.split(" ")[0] : "Customer"}</b>
                  <Stars rating={review.rating} />
                </div>
                <p className="quote">{review.comment}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="sticky-bar">
        <button className="btn btn-block" disabled={selectedIds.length === 0} onClick={() => navigate("/cart")}>
          {selectedIds.length === 0 ? "Select at least one service" : "Continue with " + selectedIds.length + " service(s)"}
        </button>
      </div>
    </div>
  );
}

export default StylistDetail;
