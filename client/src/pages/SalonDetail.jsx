import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import StylistCard from "../components/StylistCard";
import { branchDistanceText, getPosition } from "../helpers";

function SalonDetail({ user }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [position, setPosition] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api.get("/salons/" + id)
      .then((res) => setData(res.data.data))
      .catch((error) => {
        if (error.response && error.response.status === 404) setNotFound(true);
        else toast.error(getErrorMessage(error));
      });
    getPosition().then(setPosition);
  }, [id]);

  if (notFound) return <div className="container"><div className="empty">Salon not found.</div></div>;
  if (!data) return <div className="container">Loading...</div>;

  const { salon, branches, stylists } = data;
  return (
    <div>
      <section className="page-hero">
        <h1>{salon.name}</h1>
        <p>{salon.salonType} Salon · {salon.description}</p>
      </section>

      <div className="container">
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
          <div className="gallery-grid">
            {salon.gallery.length === 0 && <Photo src="" alt={salon.name} />}
            {salon.gallery.map((photo, index) => <Photo key={photo + index} src={photo} alt={salon.name + " photo " + (index + 1)} />)}
          </div>
          <div className="card">
            <p><b>Contact:</b> {salon.phone || "not added"}</p>
            <p><b>Location:</b> {salon.address ? salon.address + ", " : ""}{salon.city}</p>
            {salon.brands.length > 0 && <p><b>Brands:</b> {salon.brands.join(", ")}</p>}
            <Link to={"/stylists?salon=" + salon._id} className="btn btn-block mt">Book a stylist here</Link>
          </div>
        </div>

        <h2>Branches</h2>
        <div className="grid grid-3">
          {branches.map((branch) => (
            <div key={branch._id} className="card">
              <h3>{branch.name}</h3>
              <p className="grey small"><Icon name="pin" size={14} /> {branch.area}, {branch.city}</p>
              <p className="small"><Icon name="clock" size={14} /> Open {branch.openingTime} - {branch.closingTime}</p>
              <p className="small green">{branchDistanceText(position, branch)}</p>
            </div>
          ))}
        </div>

        <h2>Stylists</h2>
        {stylists.length === 0 && <p className="grey">No stylists yet.</p>}
        <div className="grid grid-3">
          {stylists.map((stylist) => <StylistCard key={stylist._id} stylist={stylist} user={user} />)}
        </div>
      </div>
    </div>
  );
}

export default SalonDetail;
