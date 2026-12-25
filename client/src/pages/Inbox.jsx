import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { formatDate, formatTime } from "../helpers";

// All chats (one for every booking) and a link to the notifications
function Inbox({ user }) {
  const [bookings, setBookings] = useState(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        setBookings((await api.get("/appointments")).data.data);
        setUnread((await api.get("/notifications")).data.data.unreadCount);
      } catch (error) {
        toast.error(getErrorMessage(error));
        setBookings([]);
      }
    }
    loadData();
  }, []);

  if (bookings === null) return <div className="container">Loading...</div>;
  const chats = [...bookings].reverse().filter((b) => !["REJECTED", "CANCELLED"].includes(b.status));

  return (
    <div className="container">
      <h1>Inbox</h1>
      <Link to="/notifications" className="strip">
        <span><Icon name="bell" size={16} /> Notifications {unread > 0 && "(" + unread + " new)"}</span>
        <span>›</span>
      </Link>

      <h2>Messages</h2>
      {chats.length === 0 && <div className="empty">No chats yet. A chat opens for every booking.</div>}
      <div className="grid grid-2">
        {chats.map((booking) => {
          const person = user.role === "customer" ? booking.stylist.user : booking.customer;
          return (
            <Link key={booking._id} to={"/chat/" + booking._id} className="card clickable row" style={{ color: "inherit" }}>
              <Avatar name={person.name} photo={person.photo} />
              <div>
                <h3>{person.name}</h3>
                <p className="grey small">Booking on {formatDate(booking.date)} at {formatTime(booking.startMinutes)}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Inbox;
