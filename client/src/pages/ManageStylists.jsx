import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Avatar from "../components/Avatar";
import Photo from "../components/Photo";
import { servicePhoto } from "../images";
import { formatDuration, formatPrice } from "../helpers";

const emptyStylist = { name: "", mobile: "", branchId: "", specialization: "", experience: "", languages: "", qualification: "", country: "India", photo: "", categoryIds: [] };
const emptyService = { stylistId: "", categoryId: "", name: "", price: "", duration: "", image: "" };

// Salon owner: add stylists and their services
function ManageStylists() {
  const [stylists, setStylists] = useState([]);
  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [hasSalon, setHasSalon] = useState(true);
  const [stylistForm, setStylistForm] = useState(emptyStylist);
  const [serviceForm, setServiceForm] = useState(emptyService);

  async function loadData() {
    try {
      const salonRes = await api.get("/owner/salon");
      setHasSalon(!!salonRes.data.data.salon);
      setBranches(salonRes.data.data.branches.filter((b) => b.status === "active"));
      const stylistRes = await api.get("/owner/stylists");
      setStylists(stylistRes.data.data);
      const categoryRes = await api.get("/categories");
      setCategories(categoryRes.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function toggleCategory(categoryId) {
    const ids = stylistForm.categoryIds;
    const newIds = ids.includes(categoryId) ? ids.filter((id) => id !== categoryId) : [...ids, categoryId];
    setStylistForm({ ...stylistForm, categoryIds: newIds });
  }

  async function addStylist(e) {
    e.preventDefault();
    try {
      await api.post("/owner/stylists", stylistForm);
      toast.success("Stylist added. The stylist can log in with this mobile number.");
      setStylistForm(emptyStylist);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function addService(e) {
    e.preventDefault();
    try {
      await api.post("/owner/services", serviceForm);
      toast.success("Service added");
      setServiceForm({ ...emptyService, stylistId: serviceForm.stylistId });
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  // the owner changes the photo of a stylist
  async function uploadStylistPhoto(stylistId, e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      await api.post("/owner/stylists/" + stylistId + "/photo", formData);
      toast.success("Photo updated");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    e.target.value = "";
  }

  async function renameStylist(stylist) {
    const newName = window.prompt("New name of the stylist", stylist.user.name);
    if (!newName || newName.trim() === stylist.user.name) return;
    try {
      await api.put("/owner/stylists/" + stylist._id, { name: newName });
      toast.success("Stylist updated");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function uploadServicePhoto(serviceId, e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      await api.post("/owner/services/" + serviceId + "/image", formData);
      toast.success("Photo updated");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    e.target.value = "";
  }

  async function removeService(id) {
    if (!window.confirm("Remove this service?")) return;
    try {
      await api.delete("/owner/services/" + id);
      toast.success("Service removed");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function changeStylistStatus(stylist) {
    try {
      await api.put("/owner/stylists/" + stylist._id, { status: stylist.status === "active" ? "inactive" : "active" });
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (!hasSalon) return <div className="container"><div className="empty">Please create your salon first. <Link to="/my-salon">Go to My salon</Link></div></div>;

  return (
    <div className="container">
      <h1>Stylists and services</h1>

      <div className="grid grid-2">
        {stylists.map((stylist) => (
          <div key={stylist._id} className="card">
            <div className="row space-between">
              <div className="row">
                <Avatar name={stylist.user.name} photo={stylist.user.photo} />
                <div>
                  <h3>{stylist.user.name}</h3>
                  <p className="grey small">+91 {stylist.user.mobile} · {stylist.branch.name}</p>
                  <p className="grey small">{stylist.specialization}</p>
                  <label className="small grey" style={{ display: "block" }}>
                    Change photo <input type="file" accept="image/png, image/jpeg, image/webp" onChange={(e) => uploadStylistPhoto(stylist._id, e)} />
                  </label>
                  <button className="link-button" onClick={() => renameStylist(stylist)}>Rename</button>
                </div>
              </div>
              <button className="btn-light btn-small" onClick={() => changeStylistStatus(stylist)}>
                {stylist.status === "active" ? "Deactivate" : "Activate"}
              </button>
            </div>
            <div className="small">
              {stylist.services.map((service) => (
                <div key={service._id} className="cart-service">
                  <Photo src={servicePhoto(service)} alt={service.name} />
                  <div style={{ flex: 1 }}>
                    <span>{service.name} · {formatPrice(service.price)} · {formatDuration(service.duration)}</span>
                    <label className="small grey" style={{ display: "block" }}>
                      Change photo <input type="file" accept="image/png, image/jpeg, image/webp" onChange={(e) => uploadServicePhoto(service._id, e)} />
                    </label>
                  </div>
                  <button className="btn-light btn-small" onClick={() => removeService(service._id)}>Remove</button>
                </div>
              ))}
              {stylist.services.length === 0 && <p className="grey">No services yet</p>}
            </div>
          </div>
        ))}
      </div>

      <h2>Add a stylist</h2>
      <form className="form" onSubmit={addStylist}>
        <label>Name<input value={stylistForm.name} onChange={(e) => setStylistForm({ ...stylistForm, name: e.target.value })} /></label>
        <label>Mobile number<input maxLength="10" value={stylistForm.mobile} onChange={(e) => setStylistForm({ ...stylistForm, mobile: e.target.value.replace(/\D/g, "") })} /></label>
        <label>
          Branch
          <select value={stylistForm.branchId} onChange={(e) => setStylistForm({ ...stylistForm, branchId: e.target.value })}>
            <option value="">Select branch</option>
            {branches.map((branch) => <option key={branch._id} value={branch._id}>{branch.name}</option>)}
          </select>
        </label>
        <label>Specialization<input placeholder="Hair cut, Facial" value={stylistForm.specialization} onChange={(e) => setStylistForm({ ...stylistForm, specialization: e.target.value })} /></label>
        <label>Experience (years)<input type="number" value={stylistForm.experience} onChange={(e) => setStylistForm({ ...stylistForm, experience: e.target.value })} /></label>
        <label>Languages (comma separated)<input placeholder="Hindi, English" value={stylistForm.languages} onChange={(e) => setStylistForm({ ...stylistForm, languages: e.target.value })} /></label>
        <label>Photo link (optional, starts with https://)<input value={stylistForm.photo} onChange={(e) => setStylistForm({ ...stylistForm, photo: e.target.value })} /></label>
        <label>Country<input value={stylistForm.country} onChange={(e) => setStylistForm({ ...stylistForm, country: e.target.value })} /></label>
        <label>Qualification<input value={stylistForm.qualification} onChange={(e) => setStylistForm({ ...stylistForm, qualification: e.target.value })} /></label>
        <div>
          Works with
          <div className="row">
            {categories.map((category) => (
              <label key={category._id} style={{ display: "flex", gap: 6 }}>
                <input type="checkbox" checked={stylistForm.categoryIds.includes(category._id)} onChange={() => toggleCategory(category._id)} />
                {category.name}
              </label>
            ))}
          </div>
        </div>
        <button className="btn" type="submit">Add stylist</button>
      </form>

      <h2>Add a service</h2>
      <form className="form" onSubmit={addService}>
        <label>
          Stylist
          <select value={serviceForm.stylistId} onChange={(e) => setServiceForm({ ...serviceForm, stylistId: e.target.value })}>
            <option value="">Select stylist</option>
            {stylists.map((stylist) => <option key={stylist._id} value={stylist._id}>{stylist.user.name}</option>)}
          </select>
        </label>
        <label>
          Category
          <select value={serviceForm.categoryId} onChange={(e) => setServiceForm({ ...serviceForm, categoryId: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((category) =>
              category.subs.map((sub) => <option key={sub._id} value={sub._id}>{category.name} - {sub.name}</option>)
            )}
          </select>
        </label>
        <label>Service name<input value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} /></label>
        <label>Price (rupees)<input type="number" value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })} /></label>
        <label>Photo link (optional, starts with https://)<input value={serviceForm.image} onChange={(e) => setServiceForm({ ...serviceForm, image: e.target.value })} /></label>
        <label>Duration (minutes, at least 15)<input type="number" step="15" value={serviceForm.duration} onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })} /></label>
        <button className="btn" type="submit">Add service</button>
      </form>
    </div>
  );
}

export default ManageStylists;
