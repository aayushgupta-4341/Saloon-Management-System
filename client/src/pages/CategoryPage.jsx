import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Photo from "../components/Photo";
import ServiceCard from "../components/ServiceCard";
import StylistCard from "../components/StylistCard";
import { categoryPhotos, categoryText } from "../images";

// The services of one main category (Men, Women or Children)
function CategoryPage({ cart, setCart, user }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(undefined);
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [filter, setFilter] = useState(""); // name of the chosen sub category, empty = all

  useEffect(() => {
    async function loadData() {
      try {
        const categories = (await api.get("/categories")).data.data;
        setCategory(categories.find((c) => c.slug === slug) || null);
        setServices((await api.get("/services?category=" + slug)).data.data);
        setStylists((await api.get("/stylists?category=" + slug)).data.data);
      } catch (error) {
        toast.error(getErrorMessage(error));
        setCategory(null);
      }
    }
    setFilter("");
    loadData();
  }, [slug]);

  function bookService(service) {
    setCart({ ...cart, stylistId: service.stylist._id, serviceIds: [service._id], date: "", time: "" });
    navigate("/cart");
  }

  if (category === undefined) return <div className="container">Loading...</div>;
  if (category === null) return <div className="container"><div className="empty">Category not found. <Link to="/">Go home</Link></div></div>;

  const shown = filter ? services.filter((s) => s.category.name === filter) : services;

  return (
    <div>
      <section className="category-hero">
        <Photo src={categoryPhotos[slug]} alt={category.name} />
        <div className="overlay">
          <h1>{category.name}</h1>
          <p>{categoryText[slug]}</p>
        </div>
      </section>

      <div className="container">
        <h2 className="center" style={{ marginTop: 10 }}>Our {category.name} Services</h2>
        <div className="pills">
          <button className={filter === "" ? "pill on" : "pill"} onClick={() => setFilter("")}>All Services</button>
          {category.subs.map((sub) => (
            <button key={sub._id} className={filter === sub.name ? "pill on" : "pill"} onClick={() => setFilter(sub.name)}>{sub.name}</button>
          ))}
        </div>

        {shown.length === 0 && <div className="empty">No services found.</div>}
        <div className="grid grid-3">
          {shown.map((service) => (
            <ServiceCard
              key={service._id}
              service={{ ...service, stylist: { _id: service.stylist._id, name: service.stylist.user.name } }}
              onBook={bookService}
            />
          ))}
        </div>

        <div className="section-title" style={{ marginTop: 40 }}>
          <h2>Stylists for {category.name}</h2>
          <Link to={"/stylists?category=" + slug}>See all stylists</Link>
        </div>
        <div className="grid grid-3">
          {stylists.slice(0, 8).map((stylist) => <StylistCard key={stylist._id} stylist={stylist} user={user} />)}
        </div>
      </div>
    </div>
  );
}

export default CategoryPage;
