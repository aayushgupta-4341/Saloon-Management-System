import { useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import api from "./api";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Info from "./pages/Info";
import Protected from "./components/Protected";
import Home from "./pages/Home";
import CategoryPage from "./pages/CategoryPage";
import Stylists from "./pages/Stylists";
import StylistDetail from "./pages/StylistDetail";
import Salons from "./pages/Salons";
import SalonDetail from "./pages/SalonDetail";
import Cart from "./pages/Cart";
import BookingDetail from "./pages/BookingDetail";
import Inbox from "./pages/Inbox";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Bookings from "./pages/Bookings";
import Pay from "./pages/Pay";
import Payments from "./pages/Payments";
import Review from "./pages/Review";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Chat from "./pages/Chat";
import Dashboard from "./pages/Dashboard";
import ManageSalon from "./pages/ManageSalon";
import ManageStylists from "./pages/ManageStylists";
import StylistSettings from "./pages/StylistSettings";
import AdminLayout from "./pages/AdminLayout";
import AdminOverview from "./pages/AdminOverview";
import AdminUsers from "./pages/AdminUsers";
import AdminSalons from "./pages/AdminSalons";
import AdminBookings from "./pages/AdminBookings";
import AdminPayments from "./pages/AdminPayments";
import AdminCategories from "./pages/AdminCategories";

const emptyCart = { category: "", subIds: [], subNames: [], stylistId: "", serviceIds: [], date: "", time: "" };

// The cart is saved in the browser, so it is not lost when the page is refreshed
function loadCart() {
  try {
    return { ...emptyCart, ...JSON.parse(localStorage.getItem("cart")) };
  } catch {
    return emptyCart;
  }
}

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(loadCart);

  // If a login token is saved, find out who the user is
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api.get("/auth/me")
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  function handleLogout() {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  }

  // Short names so the routes below are easy to read
  const guard = (roles, page) => (
    <Protected user={user} loading={loading} roles={roles}>{page}</Protected>
  );
  const staffRoles = ["stylist", "owner", "admin"];

  return (
    <div>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home user={user} cart={cart} setCart={setCart} />} />
        <Route path="/categories/:slug" element={<CategoryPage cart={cart} setCart={setCart} user={user} />} />
        <Route path="/stylists" element={<Stylists user={user} />} />
        <Route path="/stylists/:id" element={<StylistDetail cart={cart} setCart={setCart} user={user} />} />
        <Route path="/salons" element={<Salons />} />
        <Route path="/salons/:id" element={<SalonDetail user={user} />} />
        <Route path="/cart" element={<Cart user={user} cart={cart} setCart={setCart} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register setUser={setUser} />} />

        <Route path="/orders" element={guard(["customer"], <Bookings isStaff={false} />)} />
        <Route path="/orders/:id" element={guard(["customer"], <BookingDetail />)} />
        <Route path="/pay/:id" element={guard(["customer"], <Pay />)} />
        <Route path="/payments" element={guard(["customer"], <Payments />)} />
        <Route path="/review/:id" element={guard(["customer"], <Review />)} />

        <Route path="/requests" element={guard(staffRoles, <Bookings isStaff={true} />)} />
        <Route path="/chat/:id" element={guard(null, <Chat user={user} />)} />
        <Route path="/dashboard" element={guard(null, <Dashboard user={user} />)} />
        <Route path="/profile" element={guard(null, <Profile user={user} setUser={setUser} />)} />
        <Route path="/inbox" element={guard(null, <Inbox user={user} />)} />
        <Route path="/notifications" element={guard(null, <Notifications />)} />

        <Route path="/my-salon" element={guard(["owner"], <ManageSalon />)} />
        <Route path="/my-stylists" element={guard(["owner"], <ManageStylists />)} />
        <Route path="/my-settings" element={guard(["stylist"], <StylistSettings />)} />
        <Route path="/admin" element={guard(["admin"], <AdminLayout />)}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="salons" element={<AdminSalons />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="categories" element={<AdminCategories />} />
        </Route>

        <Route path="/about" element={<Info page="about" />} />
        <Route path="/contact" element={<Info page="contact" />} />
        <Route path="/privacy" element={<Info page="privacy" />} />
        <Route path="/terms" element={<Info page="terms" />} />

        <Route path="*" element={<div className="container"><div className="empty">Page not found</div></div>} />
      </Routes>
      <Footer />
      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
}

export default App;
