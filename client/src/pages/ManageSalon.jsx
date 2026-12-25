import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Photo from "../components/Photo";

const emptyBranch = { name: "", address: "", city: "", area: "", phone: "", openingTime: "09:00", closingTime: "21:00", panNumber: "", latitude: "", longitude: "" };

// Salon owner: create the salon and add branches
function ManageSalon() {
  const [salon, setSalon] = useState({ name: "", description: "", phone: "", address: "", city: "", state: "", salonType: "Unisex", brands: "" });
  const [savedSalon, setSavedSalon] = useState(null);
  const [branches, setBranches] = useState([]);
  const [branch, setBranch] = useState(emptyBranch);

  async function loadSalon() {
    try {
      const res = await api.get("/owner/salon");
      if (res.data.data.salon) {
        setSavedSalon(res.data.data.salon);
        const saved = res.data.data.salon;
        setSalon({ ...salon, ...saved, brands: (saved.brands || []).join(", ") });
      }
      setBranches(res.data.data.branches);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadSalon();
  }, []);

  async function saveSalon(e) {
    e.preventDefault();
    try {
      await api.post("/owner/salon", salon);
      toast.success("Salon saved");
      loadSalon();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function addSalonPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      await api.post("/owner/salon/photos", formData);
      toast.success("Photo added");
      loadSalon();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    e.target.value = "";
  }

  async function removeSalonPhoto(index) {
    try {
      await api.put("/owner/salon/photos/remove", { index });
      loadSalon();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function addBranch(e) {
    e.preventDefault();
    try {
      await api.post("/owner/branches", branch);
      toast.success("Branch added");
      setBranch(emptyBranch);
      loadSalon();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function changeBranchStatus(item) {
    try {
      await api.put("/owner/branches/" + item._id, { status: item.status === "active" ? "inactive" : "active" });
      loadSalon();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="container">
      <h1>My salon</h1>
      {savedSalon && (
        <div className="notice">
          Status: <b>{savedSalon.status}</b>
          {savedSalon.status === "pending" && " - customers can see your salon after the admin approves it."}
        </div>
      )}

      <form className="form" onSubmit={saveSalon}>
        <label>Salon name<input value={salon.name || ""} onChange={(e) => setSalon({ ...salon, name: e.target.value })} /></label>
        <label>Description<textarea rows="3" value={salon.description || ""} onChange={(e) => setSalon({ ...salon, description: e.target.value })} /></label>
        <label>Contact number<input maxLength="10" value={salon.phone || ""} onChange={(e) => setSalon({ ...salon, phone: e.target.value.replace(/\D/g, "") })} /></label>
        <label>Address<input value={salon.address || ""} onChange={(e) => setSalon({ ...salon, address: e.target.value })} /></label>
        <label>City<input value={salon.city || ""} onChange={(e) => setSalon({ ...salon, city: e.target.value })} /></label>
        <label>State<input value={salon.state || ""} onChange={(e) => setSalon({ ...salon, state: e.target.value })} /></label>
        <label>
          Salon type
          <select value={salon.salonType || "Unisex"} onChange={(e) => setSalon({ ...salon, salonType: e.target.value })}>
            <option>Unisex</option>
            <option>Men</option>
            <option>Women</option>
          </select>
        </label>
        <label>Brands you use (comma separated)<input placeholder="Nivea, Lakme" value={salon.brands || ""} onChange={(e) => setSalon({ ...salon, brands: e.target.value })} /></label>
        <button className="btn" type="submit">Save salon</button>
      </form>

      {savedSalon && (
        <>
          <h2>Salon photos</h2>
          <p className="grey small">Customers see these as the chair photos of your salon.</p>
          <div className="grid grid-3">
            {(savedSalon.gallery || []).map((photo, index) => (
              <div key={photo} className="card">
                <Photo src={photo} alt="Salon" />
                <button className="btn-light btn-small mt" onClick={() => removeSalonPhoto(index)}>Remove</button>
              </div>
            ))}
          </div>
          <label className="form mt">
            Add a photo (JPG or PNG, up to 2 MB)
            <input type="file" accept="image/png, image/jpeg, image/webp" onChange={addSalonPhoto} />
          </label>

          <h2>Branches</h2>
          <div className="grid grid-2">
            {branches.map((item) => (
              <div key={item._id} className="card">
                <h3>{item.name}</h3>
                <p className="grey small">{item.area}, {item.city}</p>
                <p className="small">Open {item.openingTime} - {item.closingTime} · {item.status}</p>
                <button className="btn-light btn-small" style={{ marginTop: 8 }} onClick={() => changeBranchStatus(item)}>
                  {item.status === "active" ? "Close branch" : "Open branch"}
                </button>
              </div>
            ))}
          </div>

          <h2>Add a branch</h2>
          <form className="form" onSubmit={addBranch}>
            <label>Branch name<input value={branch.name} onChange={(e) => setBranch({ ...branch, name: e.target.value })} /></label>
            <label>Address<input value={branch.address} onChange={(e) => setBranch({ ...branch, address: e.target.value })} /></label>
            <label>City<input value={branch.city} onChange={(e) => setBranch({ ...branch, city: e.target.value })} /></label>
            <label>Area<input value={branch.area} onChange={(e) => setBranch({ ...branch, area: e.target.value })} /></label>
            <label>Mobile number<input maxLength="10" value={branch.phone} onChange={(e) => setBranch({ ...branch, phone: e.target.value.replace(/\D/g, "") })} /></label>
            <label>Opening time<input type="time" value={branch.openingTime} onChange={(e) => setBranch({ ...branch, openingTime: e.target.value })} /></label>
            <label>Closing time<input type="time" value={branch.closingTime} onChange={(e) => setBranch({ ...branch, closingTime: e.target.value })} /></label>
            <label>Latitude (optional, shows the distance to customers)<input placeholder="12.9784" value={branch.latitude} onChange={(e) => setBranch({ ...branch, latitude: e.target.value })} /></label>
            <label>Longitude (optional)<input placeholder="77.6408" value={branch.longitude} onChange={(e) => setBranch({ ...branch, longitude: e.target.value })} /></label>
            <p className="grey small">Tip: in Google Maps, right click on your shop and click the numbers to copy them.</p>
            <label>PAN number (optional)<input maxLength="10" value={branch.panNumber} onChange={(e) => setBranch({ ...branch, panNumber: e.target.value.toUpperCase() })} /></label>
            <button className="btn" type="submit">Add branch</button>
          </form>
        </>
      )}
    </div>
  );
}

export default ManageSalon;
