// Shows stars for a rating like 4.2
function Stars({ rating }) {
  const full = Math.round(rating);
  return (
    <span className="stars" title={rating + " out of 5"}>
      {"★".repeat(full)}
      <span className="star-off">{"★".repeat(5 - full)}</span> <span className="grey small">{Number(rating).toFixed(1)}</span>
    </span>
  );
}

export default Stars;
