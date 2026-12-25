import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { servicePhoto } from "../images";
import { formatDuration, formatPrice, todayString } from "../helpers";

function Cart({ user, cart, setCart }) {
  const navigate = useNavigate();
  const [stylist, setStylist] = useState(null);
  const [services, setServices] = useState([]);
  const [offer, setOffer] = useState({ eligible: !user, percent: 30 });
  const [date, setDate] = useState(cart.date);
  const [time, setTime] = useState(cart.time);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!cart.stylistId || cart.serviceIds.length === 0) {
        setLoaded(true);
        return;
      }
      try {
        setStylist((await api.get("/stylists/" + cart.stylistId)).data.data);
        setServices((await api.get("/services?ids=" + cart.serviceIds.join(","))).data.data);
        if (user && user.role === "customer") setOffer((await api.get("/offers/first-service")).data.data);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
      setLoaded(true);
    }
    loadData();
  }, [user]);

  if (!loaded) return <div className="container">Loading...</div>;
  if (!stylist || services.length === 0) {
    return (
      <div className="container">
        <div className="empty">
          Your cart is empty.<br /><br />
          <Link to="/stylists" className="btn">Find a stylist</Link>
        </div>
      </div>
    );
  }

  const subtotal = services.reduce((sum, service) => sum + service.price, 0);
  const minutes = services.reduce((sum, service) => sum + service.duration, 0);
  const discount = offer.eligible ? Math.round((subtotal * offer.percent) / 100) : 0;
  const branch = stylist.branch;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!date || !time) {
      toast.error("please enter the Date and Time to confirm");
      return;
    }
    // remember the date and time, even if the user has to log in first
    setCart({ ...cart, date, time });
    if (!user) {
      toast.info("Please log in to send your request");
      navigate("/login", { state: { from: "/cart" } });
      return;
    }

    setSending(true);
    try {
      await api.post("/appointments", { stylistId: cart.stylistId, serviceIds: cart.serviceIds, date, time });
      toast.success("You have successfully sent a request to Stylist.");
      setCart({ ...cart, serviceIds: [], stylistId: "", date: "", time: "" });
      navigate("/orders");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setSending(false);
  }

  return (
    <div className="container">
      <div className="title-row">
        <button type="button" className="back" onClick={() => navigate(-1)} aria-label="Go back">‹</button>
        <h1>Service request</h1>
      </div>

      <form className="cart-layout" onSubmit={handleSubmit}>
        <div className="card">
          <div className="row space-between">
            <div className="row">
              <Avatar name={stylist.user.name} photo={stylist.user.photo} />
              <div>
                <h3>{stylist.user.name}</h3>
                <p className="grey small">{stylist.salon.name}</p>
              </div>
            </div>
            <span className="small"><Icon name="user" size={15} /> {user ? user.name.split(" ")[0] : "Guest"}</span>
          </div>

          <h3 style={{ marginTop: 20 }}>Service Adress</h3>
          <div className="row space-between">
            <span className="grey"><Icon name="pin" size={16} /> {branch.address ? branch.address + ", " : ""}{branch.area}, {branch.city}</span>
            <Link to="/salons" className="small">Change address</Link>
          </div>

          <h3 style={{ marginTop: 20 }}>Selected Services</h3>
          {services.map((service) => (
            <div key={service._id} className="cart-service">
              <Photo src={servicePhoto(service)} alt={service.name} />
              <div style={{ flex: 1 }}>
                <b>{service.name}</b>
                <p className="grey small">{formatDuration(service.duration)}</p>
              </div>
              <b>{formatPrice(service.price)}</b>
            </div>
          ))}
          <p style={{ marginTop: 10 }}><Link to={"/stylists/" + stylist._id}>+ Add more ...</Link></p>
        </div>

        <div className="card">
          <h3>Booking details</h3>
          <div className="form" style={{ maxWidth: "100%", marginTop: 12 }}>
            <label>
              Appointment date
              <input type="date" min={todayString()} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              Appointment Time
              <input type="time" step="900" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>

          <div style={{ margin: "18px 0 14px" }}>
            <div className="total-line"><span>Services ({formatDuration(minutes)})</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="total-line green"><span>First service offer ({offer.percent}% off)</span><span>-{formatPrice(discount)}</span></div>}
            <div className="total-line big"><span>Total</span><span>{formatPrice(subtotal - discount)}</span></div>
          </div>
          {!user && <p className="small grey">The 30% first service offer is applied when you log in as a new customer.</p>}

          <button className="btn btn-block" type="submit" disabled={sending}>{sending ? "Sending..." : "Request for service"}</button>
          <div className="row mt">
            {branch.phone ? (
              <a className="btn-light btn-small" href={"tel:+91" + branch.phone}><Icon name="phone" size={16} /> Call</a>
            ) : (
              <button type="button" className="btn-light btn-small" disabled><Icon name="phone" size={16} /> Call</button>
            )}
            <button type="button" className="btn-light btn-small" onClick={() => toast.info("Send the request first. Then you can chat from My order.")}>
              <Icon name="inbox" size={16} /> Chat
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Cart;
