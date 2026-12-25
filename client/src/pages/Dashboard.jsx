import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import { formatDate, formatPrice, formatTime, statusText } from "../helpers";

function Dashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.get("/dashboard");
        setDashboard(res.data.data);
        const bookingRes = await api.get("/appointments");
        setRecent([...bookingRes.data.data].reverse().slice(0, 5));
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    }
    loadData();
  }, []);

  if (!dashboard) return <div className="container">Loading...</div>;

  const isCustomer = user.role === "customer";
  return (
    <div className="container">
      <div className="row space-between">
        <h1>{dashboard.title}</h1>
        <Link to={isCustomer ? "/orders" : "/requests"}>{isCustomer ? "All my orders" : "All bookings"}</Link>
      </div>

      <div className="grid grid-stats">
        {dashboard.stats.map((stat) => (
          <div key={stat.label} className="stat">
            <span className="grey small">{stat.label}</span>
            <b>{stat.money ? formatPrice(stat.value) : stat.value}</b>
          </div>
        ))}
      </div>

      <h2>Recent bookings</h2>
      {recent.length === 0 && <div className="empty">No bookings yet.</div>}
      <div className="grid">
        {recent.map((booking) => (
          <div key={booking._id} className="card row space-between">
            <div>
              <b>{isCustomer ? booking.stylist.user.name : booking.customer.name}</b>
              <p className="grey small">
                {isCustomer ? booking.salon.name : "+91 " + booking.customer.mobile} · {formatDate(booking.date)} {formatTime(booking.startMinutes)}
              </p>
            </div>
            <div className="center">
              <b>{formatPrice(booking.totalAmount)}</b>
              <p className="grey small">{statusText[booking.status]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
