import { useState } from "react";
import { imageUrl } from "../api";
import { backupFor } from "../imageLinks";

function Avatar({ photo, name, className = "avatar" }) {
  const [step, setStep] = useState(0);
  const list = [photo && imageUrl(photo), backupFor(photo)].filter(Boolean);
  if (list[step]) {
    return <img src={list[step]} alt={name || "User"} className={className} loading="lazy" onError={() => setStep(step + 1)} />;
  }
  return <div className={className + " avatar-fallback"} role="img" aria-label={name || "User"}>{(name || "U").trim().charAt(0).toUpperCase()}</div>;
}

export default Avatar;
