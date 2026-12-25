import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { formatDate, formatTime } from "../helpers";

function Profile({ user, setUser }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age || "");
  const [gender, setGender] = useState(user.gender || "");
  const [location, setLocation] = useState(user.location || "");
  const [orders, setOrders] = useState([]);

  // only customers have an order history
  useEffect(() => {
    if (user.role !== "customer") return;
    api.get("/appointments")
      .then((res) => setOrders(res.data.data))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [user.role]);

  async function handleSave(e) {
    e.preventDefault();
    if (!name || !age || !gender || !location) {
      toast.error("you should fill the field");
      return;
    }
    try {
      const res = await api.put("/users/profile", { name, age: Number(age), gender, location });
      setUser(res.data.data.user);
      toast.success("You have successfully edited the profile");
      setEditing(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await api.post("/users/photo", formData);
      setUser(res.data.data.user);
      toast.success("Photo updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const upcoming = orders.filter((o) => ["REQUESTED", "RESCHEDULE_PROPOSED", "ACCEPTED", "CONFIRMED"].includes(o.status));
  const completed = orders.filter((o) => o.status === "COMPLETED").reverse().slice(0, 3);

  function OrderRow({ order }) {
    return (
      <Link to={"/orders/" + order._id} className="box" style={{ display: "block", color: "inherit" }}>
        {order.stylist.user.name} · {formatDate(order.date)} {formatTime(order.startMinutes)}
      </Link>
    );
  }

  return (
    <div className="container">
      <div className="profile-columns">
        <form className="card" onSubmit={handleSave}>
          <div className="row space-between">
            <h1 style={{ margin: 0 }}>My profile</h1>
            {!editing && <button type="button" className="btn-light btn-small" onClick={() => setEditing(true)}><Icon name="edit" size={14} /> Edit</button>}
          </div>

          <div className="center" style={{ margin: "16px 0" }}>
            <label className="camera">
              <Avatar name={user.name} photo={user.photo} big round />
              <span><Icon name="camera" size={16} /></span>
              <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handlePhoto} />
            </label>
            <p className="grey small">+91 {user.mobile} · {user.role}</p>
          </div>

          {!editing ? (
            <>
              <div className="field-box">{user.name}</div>
              <div className="field-box">{user.age || "Age not added"}</div>
              <div className="field-box">{user.gender || "Gender not added"}</div>
              <div className="field-box">{user.location || "Location not added"}</div>
            </>
          ) : (
            <div className="form" style={{ maxWidth: "100%" }}>
              <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>Age<input type="number" value={age} onChange={(e) => setAge(e.target.value)} /></label>
              <div>
                Gender
                <div className="row">
                  {["Male", "Female", "Other"].map((option) => (
                    <label key={option} style={{ display: "flex", gap: 6 }}>
                      <input type="radio" checked={gender === option} onChange={() => setGender(option)} /> {option}
                    </label>
                  ))}
                </div>
              </div>
              <label>Location<input value={location} placeholder="Bengaluru, RR Nagar" onChange={(e) => setLocation(e.target.value)} /></label>
              <div className="row">
                <button className="btn" type="submit">Save changes</button>
                <button className="btn-light" type="button" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          )}
          {user.role === "customer" && <Link to="/orders" className="btn btn-block mt">Order History</Link>}
        </form>

        {user.role === "customer" && (
          <div className="card">
            <div className="card-header">Order History</div>
            <div className="order-heading">Upcoming Orders</div>
            {upcoming.length === 0 && <p className="grey small">No upcoming orders.</p>}
            {upcoming.map((order) => <OrderRow key={order._id} order={order} />)}
            <p style={{ fontWeight: 600, margin: "16px 0 8px" }}>Recently Completed orders</p>
            {completed.length === 0 && <p className="grey small">No completed orders yet.</p>}
            {completed.map((order) => <OrderRow key={order._id} order={order} />)}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
