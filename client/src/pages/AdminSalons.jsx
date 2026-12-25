import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function AdminSalons() {
  const [salons, setSalons] = useState(null);

  async function loadSalons() {
    try {
      setSalons((await api.get("/admin/salons")).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSalons([]);
    }
  }

  useEffect(() => {
    loadSalons();
  }, []);

  async function changeStatus(id, status) {
    try {
      await api.put("/admin/salons/" + id + "/status", { status });
      toast.success("Salon updated");
      loadSalons();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (salons === null) return <p>Loading...</p>;
  return (
    <div>
      <h1>Salons</h1>
      {salons.length === 0 && <div className="empty">No salons yet.</div>}
      <div className="grid">
        {salons.map((salon) => (
          <div key={salon._id} className="card row space-between">
            <div>
              <h3>{salon.name}</h3>
              <p className="grey small">{salon.salonType} · {salon.city} · Owner {salon.owner.name} (+91 {salon.owner.mobile})</p>
              <p className="small">{salon.branchCount} branches · {salon.stylistCount} stylists · Status: <b>{salon.status}</b></p>
            </div>
            <div className="row">
              {salon.status !== "approved" && <button className="btn btn-small" onClick={() => changeStatus(salon._id, "approved")}>Approve</button>}
              {salon.status !== "suspended" && <button className="btn-light btn-small" onClick={() => changeStatus(salon._id, "suspended")}>Suspend</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminSalons;
