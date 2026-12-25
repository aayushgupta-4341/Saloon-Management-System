import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import { formatDate, formatPrice } from "../helpers";

const typeText = { full: "Full payment", advance: "Advance", remaining: "Remaining amount" };
const statusText = { paid: "Paid", failed: "Failed", refund_pending: "Refund pending" };

function Payments() {
  const [payments, setPayments] = useState(null);

  useEffect(() => {
    api.get("/payments/history")
      .then((res) => setPayments(res.data.data))
      .catch((error) => {
        toast.error(getErrorMessage(error));
        setPayments([]);
      });
  }, []);

  if (payments === null) return <div className="container">Loading...</div>;
  return (
    <div className="container">
      <h1>Payment history</h1>
      {payments.length === 0 && <div className="empty">No payments yet.</div>}
      <div className="grid">
        {payments.map((payment) => (
          <div key={payment._id} className="card row space-between">
            <div>
              <h3>{payment.appointment && payment.appointment.stylist ? payment.appointment.stylist.user.name : "Stylist"}</h3>
              <p className="grey small">{typeText[payment.type]} · {formatDate(payment.createdAt.slice(0, 10))}</p>
            </div>
            <div className="center">
              <b>{formatPrice(payment.amount)}</b>
              <p className={payment.status === "paid" ? "green small" : "red small"}>{statusText[payment.status]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Payments;
