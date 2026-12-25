import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { getPosition, nearestBranchText } from "../helpers";

function Salons() {
  const [salons, setSalons] = useState(null);
  const [position, setPosition] = useState(null);

  useEffect(() => {
    api.get("/salons")
      .then((res) => setSalons(res.data.data))
      .catch((error) => {
        toast.error(getErrorMessage(error));
        setSalons([]);
      });
    getPosition().then(setPosition); // the browser asks the user for permission
  }, []);

  return (
    <div>
      <section className="page-hero">
        <h1>Our salons</h1>
        <p>Partner salons with trained stylists. Allow your location to see how far each salon is.</p>
      </section>

      <div className="container">
        {salons === null && <p>Loading...</p>}
        {salons && salons.length === 0 && <div className="empty">No salons yet.</div>}
        <div className="grid grid-3">
          {salons && salons.map((salon) => (
            <div key={salon._id} className="salon-card">
              <Photo src={salon.gallery[0]} alt={salon.name} />
              <div className="thumbs">
                {salon.gallery.slice(1, 4).map((photo) => <Photo key={photo} src={photo} alt={salon.name + " photo"} />)}
              </div>
              <div className="body">
                <h3>{salon.name}</h3>
                <p className="grey small">{salon.salonType} Salon · {salon.city}</p>
                <p className="small"><Icon name="pin" size={14} /> {salon.branches.map((b) => b.area).join(", ")}</p>
                {nearestBranchText(position, salon.branches) && <p className="small green">{nearestBranchText(position, salon.branches)} away</p>}
                <Link to={"/salons/" + salon._id} className="card-link">View more <Icon name="arrow" size={14} /></Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Salons;
