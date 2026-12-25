import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";
import { formatDate, formatPrice } from "../helpers";

const typeText = { full: "Full payment", advance: "Advance", remaining: "Remaining amount" };

function AdminPayments() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/payments")
      .then((res) => setData(res.data.data))
      .catch((error) => {
        toast.error(getErrorMessage(error));
        setData({ totalPaid: 0, paidCount: 0, failedCount: 0, refundPendingCount: 0, payments: [] });
      });
  }, []);

  if (!data) return <p>Loading...</p>;
  return (
    <div>
      <h1>Payments</h1>
      <div className="grid grid-stats">
        <div className="stat"><span className="grey small">Verified payments</span><b>{formatPrice(data.totalPaid)}</b></div>
        <div className="stat"><span className="grey small">Successful payments</span><b>{data.paidCount}</b></div>
        <div className="stat"><span className="grey small">Failed payments</span><b>{data.failedCount}</b></div>
        <div className="stat"><span className="grey small">Refunds pending</span><b>{data.refundPendingCount}</b></div>
      </div>

      <h2>All payments</h2>
      {data.payments.length === 0 && <div className="empty">No payments yet.</div>}
      {data.payments.length > 0 && (
        <div className="table-box">
          <table>
            <thead>
              <tr><th>Customer</th><th>Type</th><th>Amount</th><th>Gateway</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.payments.map((payment) => (
                <tr key={payment._id}>
                  <td>{payment.customer.name}</td>
                  <td>{typeText[payment.type]}</td>
                  <td>{formatPrice(payment.amount)}</td>
                  <td>{payment.gateway}</td>
                  <td>{formatDate(payment.createdAt.slice(0, 10))}</td>
                  <td className={payment.status === "paid" ? "green" : "red"}>{payment.status.replace("_", " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminPayments;
