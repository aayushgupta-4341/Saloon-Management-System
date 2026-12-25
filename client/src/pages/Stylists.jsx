import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import StylistCard from "../components/StylistCard";

function Stylists({ user }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const salonId = searchParams.get("salon") || "";
  const [stylists, setStylists] = useState(null);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState("");
  const [country, setCountry] = useState("");
  const [sort, setSort] = useState("rating");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    async function loadStylists() {
      try {
        const params = { q: search, city, language, country, sort, category, salon: salonId };
        const res = await api.get("/stylists", { params });
        setStylists(res.data.data);
      } catch (error) {
        toast.error(getErrorMessage(error));
        setStylists([]);
      }
    }
    loadStylists();
  }, [search, city, language, country, sort, category, salonId]);

  const visible = stylists && !showAll ? stylists.slice(0, 12) : stylists;

  return (
    <div>
      <section className="page-hero">
        <h1>Find your stylist</h1>
        <p>Compare experienced stylists by rating, experience, language and the services they provide.</p>
      </section>

      <div className="container">
        {(category || salonId) && (
          <p className="grey small">
            Showing: {category || "one salon"}{" "}
            <button className="btn-light btn-small" onClick={() => navigate("/stylists")}>Show all</button>
          </p>
        )}

        <div className="pill-filters">
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="rating">Sort by rating</option>
            <option value="experience">Sort by experience</option>
          </select>
          <input placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <input placeholder="city" value={city} onChange={(e) => setCity(e.target.value)} />
          <input placeholder="language" value={language} onChange={(e) => setLanguage(e.target.value)} />
          <input placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
        </div>

        {stylists === null && <p>Loading...</p>}
        {stylists && stylists.length === 0 && <div className="empty">No stylists found. Try another search.</div>}
        <div className="grid grid-3">
          {visible && visible.map((stylist) => <StylistCard key={stylist._id} stylist={stylist} user={user} />)}
        </div>
        {stylists && stylists.length > 12 && !showAll && (
          <p className="center mt"><button className="btn-light" onClick={() => setShowAll(true)}>See all</button></p>
        )}
      </div>
    </div>
  );
}

export default Stylists;
