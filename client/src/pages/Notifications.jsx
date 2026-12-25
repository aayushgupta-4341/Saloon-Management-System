import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function Notifications() {
  const [items, setItems] = useState(null);

  async function loadItems() {
    try {
      const res = await api.get("/notifications");
      setItems(res.data.data.items);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setItems([]);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function markRead(item) {
    if (item.isRead) return;
    await api.put("/notifications/" + item._id + "/read").catch(() => {});
    loadItems();
  }

  async function markAllRead() {
    await api.put("/notifications/read-all").catch(() => {});
    loadItems();
  }

  if (items === null) return <div className="container">Loading...</div>;
  return (
    <div className="container">
      <div className="row space-between">
        <h1>Notifications</h1>
        {items.some((item) => !item.isRead) && <button className="btn-light btn-small" onClick={markAllRead}>Mark all as read</button>}
      </div>
      {items.length === 0 && <div className="empty">No notifications yet.</div>}
      <div className="grid">
        {items.map((item) => (
          <button key={item._id} className={item.isRead ? "card notification" : "card notification unread"} onClick={() => markRead(item)}>
            <b>{item.title}</b>
            <p>{item.message}</p>
            <p className="grey small">{new Date(item.createdAt).toLocaleString("en-IN")}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default Notifications;
