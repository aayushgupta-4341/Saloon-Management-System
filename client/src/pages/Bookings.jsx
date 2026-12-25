import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import BookingCard from "../components/BookingCard";

const messages = {
  accept: "Booking accepted",
  reject: "Booking rejected",
  reschedule: "New time sent to the customer",
  complete: "Booking marked as completed",
  "confirm-reschedule": "Your appointment is confirmed successfully",
  "decline-reschedule": "Booking cancelled",
  cancel: "Booking cancelled",
};

const closed = ["COMPLETED", "REJECTED", "CANCELLED"];

// One page for both: "My orders" (customer) and "Requests" (stylist, owner, admin)
function Bookings({ isStaff }) {
  const [bookings, setBookings] = useState(null);

  async function loadBookings() {
    try {
      const res = await api.get("/appointments");
      setBookings(res.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBookings([]);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleAction(id, action, body) {
    try {
      await api.put("/appointments/" + id + "/" + action, body || {});
      toast.success(messages[action]);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    loadBookings(); // always reload, the booking may have changed
  }

  if (bookings === null) return <div className="container">Loading...</div>;

  let groups;
  if (isStaff) {
    groups = [
      { title: "New requests", statuses: ["REQUESTED"] },
      { title: "Upcoming appointments", statuses: ["ACCEPTED", "CONFIRMED"] },
      { title: "Waiting for customer", statuses: ["RESCHEDULE_PROPOSED"] },
      { title: "Completed and closed", statuses: closed },
    ];
  } else {
    groups = [
      { title: "Needs your reply", statuses: ["RESCHEDULE_PROPOSED"] },
      { title: "Upcoming orders", statuses: ["REQUESTED", "ACCEPTED", "CONFIRMED"] },
      { title: "Recently completed and closed", statuses: closed },
    ];
  }

  return (
    <div className="container">
      <div className="row space-between">
        <h1>{isStaff ? "Booking requests" : "My orders"}</h1>
        {!isStaff && <Link to="/payments">Payment history</Link>}
      </div>

      {bookings.length === 0 && (
        <div className="empty">
          {isStaff ? "No bookings yet." : <>No orders yet.<br /><br /><Link to="/stylists" className="btn">Find a stylist</Link></>}
        </div>
      )}

      {groups.map((group) => {
        let list = bookings.filter((b) => group.statuses.includes(b.status));
        if (group.statuses === closed) list = [...list].reverse(); // newest first
        if (list.length === 0) return null;
        return (
          <div key={group.title}>
            <h2>{group.title}</h2>
            <div className="grid grid-2">
              {list.map((booking) => (
                <BookingCard key={booking._id} booking={booking} isStaff={isStaff} onAction={handleAction} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Bookings;
