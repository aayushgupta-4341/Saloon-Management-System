import { Link } from "react-router-dom";
import Photo from "./Photo";
import Stars from "./Stars";
import { getStylistTags } from "../helpers";

// One stylist: big photo, name, what he or she does, rating and the services provided
function StylistCard({ stylist, user }) {
  const tags = getStylistTags(stylist, user);
  const services = stylist.services || [];

  return (
    <Link to={"/stylists/" + stylist._id} className="team-card">
      <Photo src={stylist.user.photo} alt={stylist.user.name} />
      <h3>{stylist.user.name}</h3>
      <p className="role">{stylist.specialization}</p>
      <Stars rating={stylist.ratingAverage} />
      {services.length > 0 && (
        <p className="provides">
          {services.slice(0, 3).map((s) => s.name).join(", ")}
          {services.length > 3 && " +" + (services.length - 3) + " more"}
        </p>
      )}
      <div className="tags">
        {tags.map((tag) => <span key={tag.text} className={"tag tag-" + tag.color}>{tag.text}</span>)}
      </div>
    </Link>
  );
}

export default StylistCard;
