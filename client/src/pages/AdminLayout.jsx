import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/admin", text: "Overview", end: true },
  { to: "/admin/users", text: "Users" },
  { to: "/admin/salons", text: "Salons" },
  { to: "/admin/bookings", text: "Bookings" },
  { to: "/admin/payments", text: "Payments" },
  { to: "/admin/categories", text: "Categories" },
];

// The frame of every admin page: a menu on the left (on top on a phone) and the page next to it
function AdminLayout() {
  return (
    <div className="admin-layout">
      <nav className="admin-sidebar" aria-label="Admin menu">
        <p className="admin-title">Admin</p>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => (isActive ? "active" : "")}>
            {link.text}
          </NavLink>
        ))}
      </nav>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
