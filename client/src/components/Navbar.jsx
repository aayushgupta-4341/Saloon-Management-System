import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import api from "../api";
import Icon from "./Icon";

// The links are different for every role
function getLinks(user) {
  if (user && user.role === "stylist") {
    return [{ to: "/", text: "Home" }, { to: "/requests", text: "Requests" }, { to: "/dashboard", text: "Dashboard" }, { to: "/my-settings", text: "My settings" }, { to: "/inbox", text: "Inbox" }, { to: "/profile", text: "Account" }];
  }
  if (user && user.role === "owner") {
    return [{ to: "/", text: "Home" }, { to: "/requests", text: "Requests" }, { to: "/dashboard", text: "Dashboard" }, { to: "/my-salon", text: "My salon" }, { to: "/my-stylists", text: "Stylists" }, { to: "/inbox", text: "Inbox" }, { to: "/profile", text: "Account" }];
  }
  if (user && user.role === "admin") {
    return [{ to: "/", text: "Home" }, { to: "/requests", text: "Bookings" }, { to: "/dashboard", text: "Dashboard" }, { to: "/admin", text: "Admin" }, { to: "/inbox", text: "Inbox" }, { to: "/profile", text: "Account" }];
  }
  return [{ to: "/", text: "Home" }, { to: "/stylists", text: "Stylists" }, { to: "/salons", text: "Salons" }, { to: "/orders", text: "My order" }, { to: "/inbox", text: "Inbox" }, { to: "/profile", text: "Account" }];
}

// the 4 tabs at the bottom of a phone screen
function getTabs(user) {
  if (user && user.role !== "customer") {
    return [{ to: "/", icon: "home", text: "Home" }, { to: "/requests", icon: "orders", text: "Bookings" }, { to: "/inbox", icon: "inbox", text: "Inbox" }, { to: "/profile", icon: "user", text: "Account" }];
  }
  return [{ to: "/", icon: "home", text: "Home" }, { to: "/orders", icon: "orders", text: "My order" }, { to: "/inbox", icon: "inbox", text: "Inbox" }, { to: "/profile", icon: "user", text: "Account" }];
}

function Navbar({ user, onLogout }) {
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  // Ask for the number of unread notifications every 30 seconds
  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    function loadCount() {
      api.get("/notifications").then((res) => setUnread(res.data.data.unreadCount)).catch(() => {});
    }
    loadCount();
    const timer = setInterval(loadCount, 30000);
    return () => clearInterval(timer);
  }, [user]);

  const links = getLinks(user);

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          {/* 1. the name of the website at the start */}
          <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
            <Icon name="scissors" size={24} /> Saloon Booking
          </Link>

          {/* 2. the links in the middle */}
          <nav className="nav-links" aria-label="Main menu">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
                {link.text}
              </NavLink>
            ))}
          </nav>

          {/* 3. login at the end */}
          <div className="nav-right">
            {user && (
              <Link to="/notifications" className="bell" aria-label="Notifications">
                <Icon name="bell" />
                {unread > 0 && <span className="badge-count">{unread}</span>}
              </Link>
            )}
            {user ? (
              <button className="login-button" onClick={onLogout}>Logout ({user.name.split(" ")[0]})</button>
            ) : (
              <Link to="/login" className="login-button">Login</Link>
            )}
            <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu" aria-expanded={menuOpen}>
              <Icon name={menuOpen ? "close" : "menu"} size={24} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="mobile-menu" aria-label="Mobile menu">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? "active" : "")}>
                {link.text}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <nav className="bottom-nav" aria-label="Main tabs">
        {getTabs(user).map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
            <Icon name={tab.icon} size={22} />
            {tab.text}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default Navbar;
