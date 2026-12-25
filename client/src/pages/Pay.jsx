import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import Icon from "../components/Icon";
import { formatDate, formatPrice, formatTime } from "../helpers";

// Opens Razorpay's payment window (used only when Razorpay keys are set on the server)
function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the payment window. Check your internet"));
    document.body.appendChild(script);
  });
}

function Pay() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [demoMode, setDemoMode] = useState(true);
  const [method, setMethod] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [demoOrder, setDemoOrder] = useState(null); // the order shown in the demo payment window

  useEffect(() => {
    async function loadData() {
      try {
        setBooking((await api.get("/appointments/" + id)).data.data);
        setDemoMode(!(await api.get("/payments/config")).data.data.razorpayEnabled);
      } catch (error) {
        toast.error(getErrorMessage(error));
        setFailed(true);
      }
    }
    loadData();
  }, [id]);

  if (failed) return <div className="container"><div className="empty">Booking not found. <Link to="/orders">Back to my orders</Link></div></div>;
  if (!booking) return <div className="container">Loading...</div>;

  const payingRemaining = booking.status === "COMPLETED" && booking.paymentStatus === "ADVANCE_PAID";
  const canPay = payingRemaining || (booking.status === "ACCEPTED" && booking.paymentStatus === "UNPAID");
  if (!canPay) return <div className="container"><div className="empty">Nothing to pay right now. <Link to="/orders">Back to my orders</Link></div></div>;

  const type = payingRemaining ? "remaining" : method;
  let amount = booking.totalAmount;
  if (type === "advance") amount = booking.advanceDue;
  if (type === "remaining") amount = booking.remainingAmount;

  async function handlePay() {
    if (!type) {
      toast.error("Please select a payment method");
      return;
    }
    setBusy(true);
    try {
      const order = (await api.post("/payments/create-order", { appointmentId: id, type })).data.data;

      if (order.mode === "demo") {
        setDemoOrder(order); // open the demo payment window
        setBusy(false);
        return;
      }

      await loadRazorpayScript();
      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: "INR",
        order_id: order.orderId,
        name: "Saloon Booking",
        description: "Booking with " + booking.stylist.user.name,
        theme: { color: "#ff7500" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response) => {
          try {
            await api.post("/payments/verify", response);
            toast.success("Payment successful");
            navigate("/orders");
          } catch (error) {
            toast.error(getErrorMessage(error));
            setBusy(false);
          }
        },
      });
      razorpay.on("payment.failed", () => {
        toast.error("Payment failed. Please try again.");
        setBusy(false);
      });
      razorpay.open();
    } catch (error) {
      toast.error(error.response ? getErrorMessage(error) : error.message);
      setBusy(false);
    }
  }

  // the two buttons of the demo payment window
  async function payDemo() {
    setBusy(true);
    try {
      await api.post("/payments/demo-pay", { paymentId: demoOrder.paymentId });
      toast.success("Payment successful");
      navigate("/orders");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setBusy(false);
    }
  }

  async function failDemo() {
    try {
      await api.post("/payments/demo-fail", { paymentId: demoOrder.paymentId });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setDemoOrder(null);
    toast.error("Payment failed. Please try again.");
  }

  const methodName = { full: "pay now", advance: "pay advance", remaining: "pay remaining" };

  return (
    <div className="container">
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <h1 className="center">{payingRemaining ? "Pay remaining amount" : "Select Payment Method"}</h1>
        <p className="grey center small">{booking.stylist.user.name} · {formatDate(booking.date)} at {formatTime(booking.startMinutes)}</p>
        {demoMode && <div className="notice">Demo payment: no real money is taken. Add Razorpay keys on the server for real payments.</div>}

        {!payingRemaining && (
          <>
            <button className={method === "full" ? "method-button on" : "method-button"} onClick={() => setMethod("full")}>
              <span>Pay Now</span><span>{method === "full" ? <Icon name="check" size={18} /> : formatPrice(booking.totalAmount)}</span>
            </button>
            <button className={method === "advance" ? "method-button on" : "method-button"} onClick={() => setMethod("advance")}>
              <span>Pay Advance</span><span>{method === "advance" ? <Icon name="check" size={18} /> : formatPrice(booking.advanceDue)}</span>
            </button>
          </>
        )}

        {type && (
          <>
            <div className="green-banner">You have selected {methodName[type]} method</div>
            <div className="amount-box">{amount} Rs</div>
            {type === "advance" && <p className="red small center">The remaining amount to be paid after the service is completed.</p>}
            <button className="btn btn-block" onClick={handlePay} disabled={busy}>{busy ? "Please wait..." : "Agree"}</button>
          </>
        )}
      </div>

      {demoOrder && (
        <div className="modal-back">
          <div className="modal" role="dialog" aria-label="Demo payment window">
            <h2 style={{ marginTop: 0 }}>Test payment window</h2>
            <p className="grey small">Demo only. No real money is taken.</p>
            <div className="amount-box">{demoOrder.amount} Rs</div>
            <button className="btn btn-block" onClick={payDemo} disabled={busy}>Pay ₹{demoOrder.amount}</button>
            <button className="btn-light btn-block mt" onClick={failDemo} disabled={busy}>Simulate a failed payment</button>
            <button className="link-button" onClick={() => setDemoOrder(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Pay;
