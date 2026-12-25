import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function Review() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get("/appointments/" + id)
      .then((res) => setBooking(res.data.data))
      .catch((error) => {
        toast.error(getErrorMessage(error));
        setFailed(true);
      });
  }, [id]);

  if (failed) return <div className="container"><div className="empty">Booking not found.</div></div>;
  if (!booking) return <div className="container">Loading...</div>;
  if (booking.status !== "COMPLETED" || booking.reviewed) {
    return <div className="container"><div className="empty">This booking cannot be reviewed. <Link to="/orders">Back to my orders</Link></div></div>;
  }

  async function handleSubmit() {
    if (!rating || !comment.trim()) {
      toast.error("you should select the rating and write review before submitting");
      return;
    }
    try {
      await api.post("/reviews", { appointmentId: id, rating, comment });
      toast.success("you have provided rating and review successfully to stylist");
      navigate("/orders");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 420, margin: "0 auto" }}>
        <div className="card-header">Ratings</div>
        <h2 className="center" style={{ marginTop: 0 }}>{booking.stylist.user.name}</h2>
        <div className="star-buttons">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} className={star <= rating ? "on" : ""} onClick={() => setRating(star)} aria-label={star + " star"}>★</button>
          ))}
        </div>
        <label className="form" style={{ maxWidth: "100%" }}>
          Write your Experience
          <textarea rows="4" maxLength="500" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        <button className="btn btn-block mt" onClick={handleSubmit}>Submit</button>
      </div>
    </div>
  );
}

export default Review;
