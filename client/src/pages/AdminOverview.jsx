import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import { formatDate, formatPrice, formatTime, statusText } from "../helpers";

function AdminOverview() {
  const [dashboard, setDashboard] = useState(null);
  const [recent, setRecent] = useState([]);
  const [pendingSalons, setPendingSalons] = useState([]);

  async function loadData() {
    try {
      setDashboard((await api.get("/dashboard")).data.data);
      setRecent((await api.get("/admin/bookings")).data.data.slice(0, 5));
      const salons = (await api.get("/admin/salons")).data.data;
      setPendingSalons(salons.filter((s) => s.status === "pending"));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function approve(id) {
    try {
      await api.put("/admin/salons/" + id + "/status", { status: "approved" });
      toast.success("Salon updated");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (!dashboard) return <p>Loading...</p>;
  return (
    <div>
      <h1>{dashboard.title}</h1>
      <div className="grid grid-stats">
        {dashboard.stats.map((stat) => (
          <div key={stat.label} className="stat">
            <span className="grey small">{stat.label}</span>
            <b>{stat.money ? formatPrice(stat.value) : stat.value}</b>
          </div>
        ))}
      </div>

      <h2>Salons waiting for approval</h2>
      {pendingSalons.length === 0 && <p className="grey">No salon is waiting.</p>}
      <div className="grid">
        {pendingSalons.map((salon) => (
          <div key={salon._id} className="card row space-between">
            <div>
              <h3>{salon.name}</h3>
              <p className="grey small">{salon.city} · Owner {salon.owner.name}</p>
            </div>
            <button className="btn btn-small" onClick={() => approve(salon._id)}>Approve</button>
          </div>
        ))}
      </div>

      <div className="section-title">
        <h2>Recent bookings</h2>
        <Link to="/admin/bookings" className="small">View all</Link>
      </div>
      {recent.length === 0 && <p className="grey">No bookings yet.</p>}
      <div className="grid">
        {recent.map((booking) => (
          <div key={booking._id} className="card row space-between">
            <div>
              <b>{booking.customer.name}</b> with {booking.stylist.user.name}
              <p className="grey small">{formatDate(booking.date)} {formatTime(booking.startMinutes)} · {booking.salon.name}</p>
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

export default AdminOverview;
