import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { actionMessages, branchDistanceText, formatDate, formatPrice, formatTime, getPosition, statusText } from "../helpers";

// One booking of the customer: the booking, the salon and what to do next
function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [position, setPosition] = useState(null);
  const [failed, setFailed] = useState(false);

  async function loadBooking() {
    try {
      setBooking((await api.get("/appointments/" + id)).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setFailed(true);
    }
  }

  useEffect(() => {
    loadBooking();
    getPosition().then(setPosition);
  }, [id]);

  async function handleAction(action) {
    if (action === "cancel" && !window.confirm("Do you want to cancel this booking?")) return;
    try {
      await api.put("/appointments/" + id + "/" + action);
      toast.success(actionMessages[action]);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    loadBooking();
  }

  if (failed) return <div className="container"><div className="empty">Booking not found. <Link to="/orders">Back to my orders</Link></div></div>;
  if (!booking) return <div className="container">Loading...</div>;

  const { salon, branch, stylist, status } = booking;
  const distance = branchDistanceText(position, branch);
  const photos = salon.gallery || [];

  return (
    <div className="container">
      <div className="title-row">
        <button className="back" onClick={() => navigate("/orders")} aria-label="Back to my orders">‹</button>
        <h1>Booking details</h1>
        <span className={"status status-" + status}>{statusText[status]}</span>
      </div>

      <div className="detail-columns">
        {/* 1. what was booked */}
        <div className="card">
          <div className="box"><b>{stylist.user.name}</b></div>
          {booking.services.map((service) => <div key={service._id} className="box">{service.name}</div>)}
          <div className="box">Distance: {distance || "not available"}</div>
          <div className="box">Services (Date &amp; Time)<br /><b>{formatDate(booking.date)} at {formatTime(booking.startMinutes)}</b></div>
          <div className="box">
            Total <b>{formatPrice(booking.totalAmount)}</b>
            {booking.discountAmount > 0 && <span className="green small"> (30% offer: -{formatPrice(booking.discountAmount)})</span>}
            {booking.paymentStatus === "ADVANCE_PAID" && <p className="green small">Advance paid. Remaining {formatPrice(booking.remainingAmount)}</p>}
            {booking.paymentStatus === "PAID" && <p className="green small">Paid in full</p>}
          </div>
          <div className="row space-between">
            {branch.phone ? <a className="btn btn-small" href={"tel:+91" + branch.phone}><Icon name="phone" size={16} /> Call</a> : <button className="btn btn-small" disabled><Icon name="phone" size={16} /> Call</button>}
            {!["REJECTED", "CANCELLED"].includes(status) && <Link className="btn btn-small" to={"/chat/" + booking._id}><Icon name="inbox" size={16} /> Chat</Link>}
          </div>
        </div>

        {/* 2. the salon */}
        <div className="card">
          <Photo src={photos[0]} alt={salon.name} />
          <div className="two-columns" style={{ margin: "8px 0" }}>
            <Photo src={photos[1]} alt="Chair photo 1" />
            <Photo src={photos[2]} alt="Chair photo 2" />
          </div>
          <div className="box">
            <p><b>Contact:</b> {salon.phone || branch.phone || "not added"}</p>
            <p><b>Location:</b> {branch.address || salon.address || branch.area}, {branch.area}, {branch.city}</p>
          </div>
        </div>

        {/* 3. what happens next */}
        <div className="card status-panel">
          {status === "REQUESTED" && (
            <>
              <div className="status-icon"><Icon name="clock" size={32} /></div>
              <p><b>Waiting for {stylist.user.name} to accept your request</b></p>
              <button className="btn-light mt" onClick={() => handleAction("cancel")}>Cancel request</button>
            </>
          )}
          {status === "ACCEPTED" && (
            <>
              <div className="status-icon"><Icon name="check" size={32} /></div>
              <p className="green"><b>{salon.name} has accepted your request</b></p>
              <Link to={"/pay/" + booking._id} className="btn mt">Proceed to pay</Link>
              <div><button className="btn-light btn-small mt" onClick={() => handleAction("cancel")}>Cancel</button></div>
            </>
          )}
          {status === "RESCHEDULE_PROPOSED" && (
            <>
              <div className="status-icon"><Icon name="refresh" size={32} /></div>
              <p><b>New time proposed</b></p>
              <p>{formatDate(booking.proposedDate)} at {formatTime(booking.proposedStartMinutes)}</p>
              <div className="row mt" style={{ justifyContent: "center" }}>
                <button className="btn" onClick={() => handleAction("confirm-reschedule")}>Confirm</button>
                <button className="btn-light" onClick={() => handleAction("decline-reschedule")}>Decline</button>
              </div>
              <p className="grey small mt">Not okay with the new time? Call or chat with the stylist.</p>
            </>
          )}
          {status === "REJECTED" && (
            <>
              <div className="status-icon"><Icon name="close" size={32} /></div>
              <p className="red"><b>{salon.name} has not accepted your request</b></p>
              <Link to="/stylists" className="btn mt">Find another stylist</Link>
            </>
          )}
          {status === "CONFIRMED" && (
            <>
              <div className="status-icon"><Icon name="check" size={32} /></div>
              <p className="green"><b>Your appointment is confirmed</b></p>
              <p className="grey small">See you on {formatDate(booking.date)} at {formatTime(booking.startMinutes)}</p>
            </>
          )}
          {status === "COMPLETED" && (
            <>
              <div className="status-icon"><Icon name="star" size={32} /></div>
              <p><b>Service completed</b></p>
              {booking.paymentStatus === "ADVANCE_PAID" && <Link to={"/pay/" + booking._id} className="btn mt">Pay remaining {formatPrice(booking.remainingAmount)}</Link>}
              {!booking.reviewed && <div><Link to={"/review/" + booking._id} className="btn-light mt">Rate your stylist</Link></div>}
            </>
          )}
          {status === "CANCELLED" && (
            <>
              <div className="status-icon"><Icon name="close" size={32} /></div>
              <p><b>This booking is cancelled</b></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookingDetail;
