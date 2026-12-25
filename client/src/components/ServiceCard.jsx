import { Link } from "react-router-dom";
import Photo from "./Photo";
import { servicePhoto } from "../images";
import { formatDuration, formatPrice } from "../helpers";

// One service with its picture, price and time.
// onBook shows a "Book Now" button. onToggle shows a "select" box (stylist page).
function ServiceCard({ service, selected, onToggle, onBook }) {
  const stylistName = service.stylist && service.stylist.name ? service.stylist.name : "";
  const stylistId = service.stylist && service.stylist._id;

  return (
    <div className={selected ? "service-card selected" : "service-card"}>
      <Photo src={servicePhoto(service)} alt={service.name} className="service-photo" boxClassName="service-photo" />
      <div className="service-body">
        <h3>{service.name}</h3>
        <p className="price">{formatPrice(service.price)}</p>
        <p className="grey small">{formatDuration(service.duration)}</p>
        {stylistName && (stylistId ? <Link to={"/stylists/" + stylistId} className="small">by {stylistName}</Link> : <span className="small grey">by {stylistName}</span>)}
        {onBook && <button className="btn btn-small" style={{ marginTop: 8 }} onClick={() => onBook(service)}>Book Now</button>}
        {onToggle && (
          <label className="select-service">
            <input type="checkbox" aria-label={"Select " + service.name} checked={!!selected} onChange={() => onToggle(service._id)} />
            {selected ? "Selected" : "Select service"}
          </label>
        )}
      </div>
    </div>
  );
}

export default ServiceCard;
