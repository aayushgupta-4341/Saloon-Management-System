// 630 -> "10:30 AM"
export function formatTime(minutes) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return hour12 + ":" + String(minute).padStart(2, "0") + " " + ampm;
}

// "2026-12-21" -> "21 Dec 2026"
export function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatPrice(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

// 110 -> "1 hr 50 min"
export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return rest + " min";
  return rest === 0 ? hours + " hr" : hours + " hr " + rest + " min";
}

// Today's date in Indian time, like "2026-12-21" (used as the minimum in date boxes)
export function todayString() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Short words shown on the booking cards
export const statusText = {
  REQUESTED: "Waiting for stylist",
  RESCHEDULE_PROPOSED: "New time proposed",
  ACCEPTED: "Accepted",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

// Messages shown after a booking action (same words as in the documentation)
export const actionMessages = {
  accept: "Booking accepted",
  reject: "Booking rejected",
  reschedule: "New time sent to the customer",
  complete: "Booking marked as completed",
  "confirm-reschedule": "Your appointment is confirmed successfully",
  "decline-reschedule": "Booking cancelled",
  cancel: "Booking cancelled",
};

// Asks the browser for the user's position. Gives null if the user says no.
export function getPosition() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => resolve(null),
      { timeout: 8000 }
    );
  });
}

// Distance in km between two points on the earth (haversine formula)
export function distanceInKm(from, to) {
  const toRadians = (degree) => (degree * Math.PI) / 180;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km) {
  return km < 1 ? Math.round(km * 1000) + " Meters" : km.toFixed(1) + " Kilometers";
}

// Distance from the user to a branch, as text. Empty text when we do not know it.
export function branchDistanceText(position, branch) {
  if (!position || !branch || branch.latitude == null || branch.longitude == null) return "";
  return formatDistance(distanceInKm(position, { lat: branch.latitude, lng: branch.longitude }));
}

// Small coloured labels on a stylist card. They come from real data.
export function getStylistTags(stylist, user) {
  const tags = [];
  if (stylist.country) tags.push({ text: stylist.country, color: "green" });
  if (stylist.ratingCount > 0 && stylist.ratingAverage >= 4.4) tags.push({ text: "Best choice", color: "blue" });
  if (stylist.experience >= 6) tags.push({ text: "Gold", color: "yellow" });
  const place = user && user.location ? user.location.toLowerCase() : "";
  if (place && (place.includes(stylist.branch.city.toLowerCase()) || place.includes(stylist.branch.area.toLowerCase()))) {
    tags.push({ text: "Near you", color: "orange" });
  }
  return tags;
}

// Distance to the nearest branch of a salon, as text
export function nearestBranchText(position, branches) {
  if (!position) return "";
  const kms = branches
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => distanceInKm(position, { lat: b.latitude, lng: b.longitude }));
  return kms.length > 0 ? formatDistance(Math.min(...kms)) : "";
}
