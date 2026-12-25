import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage, imageUrl } from "../api";
import Stars from "../components/Stars";
import { formatDate, todayString } from "../helpers";

// Stylist: own profile, photos, certificates and days off
function StylistSettings() {
  const [stylist, setStylist] = useState(null);
  const [form, setForm] = useState({ specialization: "", qualification: "", experience: "", languages: "" });
  const [photoType, setPhotoType] = useState("gallery");
  const [certTitle, setCertTitle] = useState("");
  const [offDate, setOffDate] = useState("");
  const [reviews, setReviews] = useState([]);

  // fills the page with the data from the server
  function showStylist(data) {
    setStylist(data);
    setForm({
      specialization: data.specialization || "",
      qualification: data.qualification || "",
      experience: data.experience,
      languages: data.languages.join(", "),
    });
  }

  useEffect(() => {
    api.get("/stylist/me")
      .then((res) => showStylist(res.data.data))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, []);

  // the reviews customers wrote for this stylist
  useEffect(() => {
    if (!stylist) return;
    api.get("/stylists/" + stylist._id + "/reviews")
      .then((res) => setReviews(res.data.data))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [stylist && stylist._id]);

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const res = await api.put("/stylist/me", form);
      showStylist(res.data.data);
      toast.success("Profile saved");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function uploadPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("type", photoType);
    formData.append("title", certTitle);
    formData.append("image", file); // the file must be added last
    try {
      const res = await api.post("/stylist/me/photos", formData);
      showStylist(res.data.data);
      toast.success("Photo added");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    e.target.value = "";
  }

  async function removePhoto(type, index) {
    try {
      const res = await api.put("/stylist/me/photos/remove", { type, index });
      showStylist(res.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function addOffDay() {
    try {
      const res = await api.post("/stylist/me/off-days", { date: offDate });
      showStylist(res.data.data);
      setOffDate("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function removeOffDay(date) {
    try {
      const res = await api.put("/stylist/me/off-days/remove", { date });
      showStylist(res.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (!stylist) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1>My settings</h1>
      <p className="grey">{stylist.branch.name}, {stylist.branch.area}</p>

      <form className="form" onSubmit={saveProfile}>
        <label>Specialization<input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} /></label>
        <label>Qualification<input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} /></label>
        <label>Experience (years)<input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></label>
        <label>Languages (comma separated)<input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></label>
        <button className="btn" type="submit">Save profile</button>
      </form>

      <h2>Add a photo</h2>
      <div className="form">
        <label>
          Type
          <select value={photoType} onChange={(e) => setPhotoType(e.target.value)}>
            <option value="gallery">Work photo (gallery)</option>
            <option value="certificate">Certificate</option>
          </select>
        </label>
        <label>
          Title (for example "Side-Quiff hairstyle" or the certificate name)
          <input value={certTitle} onChange={(e) => setCertTitle(e.target.value)} />
        </label>
        <label>
          Choose image (JPG or PNG, up to 2 MB)
          <input type="file" accept="image/png, image/jpeg, image/webp" onChange={uploadPhoto} />
        </label>
      </div>

      <h2>Certificates</h2>
      <div className="grid grid-2">
        {stylist.certifications.map((cert, index) => (
          <div key={cert._id} className="card">
            <img src={imageUrl(cert.image)} alt={cert.title} className="photo" />
            <p className="small">{cert.title}</p>
            <button className="btn-light btn-small" onClick={() => removePhoto("certificate", index)}>Remove</button>
          </div>
        ))}
      </div>

      <h2>Work gallery</h2>
      <div className="grid grid-2">
        {stylist.gallery.map((photo, index) => (
          <div key={photo._id} className="card">
            <img src={imageUrl(photo.image)} alt={photo.title || "Work"} className="photo" />
            <p className="small">{photo.title} · ♥ {photo.likedBy ? photo.likedBy.length : 0}</p>
            <button className="btn-light btn-small" style={{ marginTop: 8 }} onClick={() => removePhoto("gallery", index)}>Remove</button>
          </div>
        ))}
      </div>

      <h2>My reviews</h2>
      <p className="grey small">Rating {Number(stylist.ratingAverage).toFixed(1)} from {stylist.ratingCount} ratings</p>
      {reviews.length === 0 && <p className="grey">No reviews yet.</p>}
      <div className="grid">
        {reviews.map((review) => (
          <div key={review._id} className="card">
            <div className="row space-between">
              <b>{review.customer ? review.customer.name.split(" ")[0] : "Customer"}</b>
              <Stars rating={review.rating} />
            </div>
            <p>{review.comment}</p>
          </div>
        ))}
      </div>

      <h2>Days off</h2>
      <p className="grey small">Customers cannot book you on these days.</p>
      <div className="row">
        <input type="date" className="inline-input" min={todayString()} value={offDate} onChange={(e) => setOffDate(e.target.value)} />
        <button className="btn btn-small" disabled={!offDate} onClick={addOffDay}>Add day off</button>
      </div>
      <ul>
        {stylist.offDays.map((date) => (
          <li key={date}>
            {formatDate(date)} <button className="btn-light btn-small" onClick={() => removeOffDay(date)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default StylistSettings;
