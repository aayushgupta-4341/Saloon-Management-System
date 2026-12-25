import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { formatDate, formatPrice, formatTime, statusText, todayString } from "../helpers";

// One booking. isStaff is true on the Requests page (stylist, owner, admin)
function BookingCard({ booking, isStaff, onAction }) {
  const [showProposal, setShowProposal] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [busy, setBusy] = useState(false);

  const status = booking.status;
  const person = isStaff ? booking.customer : booking.stylist.user;

  async function run(action, body) {
    setBusy(true);
    await onAction(booking._id, action, body);
    setBusy(false);
    setShowProposal(false);
  }

  function handleCancel() {
    if (window.confirm("Do you want to cancel this booking?")) run("cancel");
  }

  return (
    <div className="card">
      <div className="row space-between">
        <div className="row">
          <Avatar name={person.name} photo={person.photo} />
          <div>
            <h3>{person.name}</h3>
            <p className="grey small">{isStaff ? "+91 " + booking.customer.mobile : booking.salon.name + ", " + booking.branch.area}</p>
          </div>
        </div>
        <span className={"status status-" + status}>{statusText[status]}</span>
      </div>

      <p style={{ marginTop: 10 }}><b>{formatDate(booking.date)}</b> at <b>{formatTime(booking.startMinutes)}</b></p>

      {status === "RESCHEDULE_PROPOSED" && (
        <div className="highlight">
          New time proposed: <b>{formatDate(booking.proposedDate)} at {formatTime(booking.proposedStartMinutes)}</b>
        </div>
      )}

      <ul className="grey small">
        {booking.services.map((service) => (
          <li key={service._id}>{service.name} · {formatPrice(service.price)}</li>
        ))}
      </ul>
      <p><b>Total {formatPrice(booking.totalAmount)}</b></p>
      {booking.paymentStatus === "PAID" && <p className="green small">Paid in full</p>}
      {booking.paymentStatus === "ADVANCE_PAID" && <p className="green small">Advance paid. Remaining {formatPrice(booking.remainingAmount)}</p>}

      <div className="row" style={{ marginTop: 10 }}>
        {/* stylist, owner, admin */}
        {isStaff && status === "REQUESTED" && (
          <>
            <button className="btn btn-small" disabled={busy} onClick={() => run("accept")}>Accept</button>
            <button className="btn-light btn-small" disabled={busy} onClick={() => run("reject")}>Reject</button>
            <button className="btn-light btn-small" disabled={busy} onClick={() => setShowProposal(!showProposal)}>Propose new time</button>
          </>
        )}
        {isStaff && status === "ACCEPTED" && <span className="grey small">Waiting for the customer to pay</span>}
        {isStaff && status === "CONFIRMED" && (
          <button className="btn btn-small" disabled={busy} onClick={() => run("complete")}>Mark completed</button>
        )}

        {/* customer */}
        {!isStaff && status === "RESCHEDULE_PROPOSED" && (
          <>
            <button className="btn btn-small" disabled={busy} onClick={() => run("confirm-reschedule")}>Confirm new time</button>
            <button className="btn-light btn-small" disabled={busy} onClick={() => run("decline-reschedule")}>Decline</button>
          </>
        )}
        {!isStaff && status === "ACCEPTED" && <Link to={"/pay/" + booking._id} className="btn btn-small">Pay now</Link>}
        {!isStaff && status === "COMPLETED" && booking.paymentStatus === "ADVANCE_PAID" && (
          <Link to={"/pay/" + booking._id} className="btn btn-small">Pay remaining {formatPrice(booking.remainingAmount)}</Link>
        )}
        {!isStaff && status === "COMPLETED" && !booking.reviewed && (
          <Link to={"/review/" + booking._id} className="btn-light btn-small">Rate your stylist</Link>
        )}
        {!isStaff && ["REQUESTED", "ACCEPTED"].includes(status) && (
          <button className="btn-light btn-small" disabled={busy} onClick={handleCancel}>Cancel</button>
        )}

        {!isStaff && <Link to={"/orders/" + booking._id} className="btn-light btn-small">View details</Link>}

        {/* both */}
        {!["REJECTED", "CANCELLED"].includes(status) && <Link to={"/chat/" + booking._id} className="btn-light btn-small">Chat</Link>}
      </div>

      {showProposal && (
        <div className="row" style={{ marginTop: 10 }}>
          <input type="date" className="inline-input" min={todayString()} value={newDate} onChange={(e) => setNewDate(e.target.value)} />
          <input type="time" className="inline-input" step="900" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
          <button className="btn btn-small" disabled={busy || !newDate || !newTime} onClick={() => run("reschedule", { date: newDate, time: newTime })}>
            Send
          </button>
        </div>
      )}
    </div>
  );
}

export default BookingCard;
