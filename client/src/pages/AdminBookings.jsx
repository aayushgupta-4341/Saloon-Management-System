import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import { formatDate, formatPrice, formatTime, statusText } from "../helpers";

// the words on the buttons
const changeText = { ACCEPTED: "Accept", REJECTED: "Reject", CANCELLED: "Cancel", COMPLETED: "Mark completed" };

function AdminBookings() {
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState("");

  async function loadBookings() {
    try {
      setBookings((await api.get("/admin/bookings", { params: { status } })).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBookings([]);
    }
  }

  useEffect(() => {
    loadBookings();
  }, [status]);

  async function changeStatus(id, newStatus) {
    if (newStatus === "CANCELLED" && !window.confirm("Cancel this booking?")) return;
    try {
      await api.put("/admin/bookings/" + id + "/status", { status: newStatus });
      toast.success("Booking updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    loadBookings();
  }

  return (
    <div>
      <h1>Bookings</h1>
      <div className="row" style={{ marginBottom: 12 }}>
        <select className="inline-input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All bookings</option>
          {Object.keys(statusText).map((key) => <option key={key} value={key}>{statusText[key]}</option>)}
        </select>
        {bookings && <span className="grey small">{bookings.length} bookings</span>}
      </div>

      {bookings === null && <p>Loading...</p>}
      {bookings && bookings.length === 0 && <div className="empty">No bookings found.</div>}
      {bookings && bookings.length > 0 && (
        <div className="table-box">
          <table>
            <thead>
              <tr><th>Customer</th><th>Stylist</th><th>Salon</th><th>When</th><th>Total</th><th>Payment</th><th>Status</th><th>Change</th></tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td>{booking.customer.name}<br /><span className="grey small">+91 {booking.customer.mobile}</span></td>
                  <td>{booking.stylist.user.name}</td>
                  <td>{booking.salon.name}</td>
                  <td>{formatDate(booking.date)}<br /><span className="grey small">{formatTime(booking.startMinutes)}</span></td>
                  <td>{formatPrice(booking.totalAmount)}</td>
                  <td>{booking.paymentStatus}</td>
                  <td><span className={"status status-" + booking.status}>{statusText[booking.status]}</span></td>
                  <td>
                    <div className="row">
                      {booking.allowedChanges.map((newStatus) => (
                        <button key={newStatus} className="btn-light btn-small" onClick={() => changeStatus(booking._id, newStatus)}>{changeText[newStatus]}</button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminBookings;
