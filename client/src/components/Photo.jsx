import { useEffect, useState } from "react";
import { imageUrl } from "../api";
import { backupFor, onlineUrl } from "../imageLinks";
import Icon from "./Icon";

// Photo na mile to: online backup, phir salon ki photo, aur aakhir me icon wala box
function Photo({ src, alt, className = "photo", boxClassName }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [src]);

  const list = [src && imageUrl(src), backupFor(src), onlineUrl(1)].filter(Boolean);

  if (step >= list.length) {
    return (
      <div className={"photo-fallback " + (boxClassName || className)} role="img" aria-label={alt}>
        <Icon name="scissors" size={34} />
      </div>
    );
  }

  return <img key={list[step]} src={list[step]} alt={alt} className={className} onError={() => setStep(step + 1)} loading="lazy" />;
}

export default Photo;
