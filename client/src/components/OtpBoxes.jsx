import { useRef } from "react";

// Six boxes for the OTP (3 + 3). value is the text typed so far, like "123".
function OtpBoxes({ value, onChange }) {
  const boxes = useRef([]);

  function handleChange(index, e) {
    const digit = e.target.value.replace(/\D/g, "").slice(-1);
    const letters = value.padEnd(6, " ").split("");
    letters[index] = digit || " ";
    onChange(letters.join("").replace(/ +$/, "").replace(/ /g, ""));
    if (digit && index < 5) boxes.current[index + 1].focus();
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !value[index] && index > 0) boxes.current[index - 1].focus();
  }

  // pasting the whole code fills all the boxes
  function handlePaste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted) {
      e.preventDefault();
      onChange(pasted);
    }
  }

  return (
    <div className="otp-boxes" onPaste={handlePaste}>
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <span key={index} style={{ display: "contents" }}>
          {index === 3 && <span className="dash">-</span>}
          <input
            ref={(element) => (boxes.current[index] = element)}
            inputMode="numeric"
            maxLength={2}
            aria-label={"OTP digit " + (index + 1)}
            value={value[index] || ""}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
          />
        </span>
      ))}
    </div>
  );
}

export default OtpBoxes;
