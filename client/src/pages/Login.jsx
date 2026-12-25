import { useEffect, useState } from "react";
import { backupFor } from "../imageLinks";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage, imageUrl } from "../api";
import Icon from "../components/Icon";
import OtpBoxes from "../components/OtpBoxes";
import { loginPhoto } from "../images";

function Login({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state && location.state.from) || "/";

  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [busy, setBusy] = useState(false);

  // count down the 5 minutes OTP timer
  useEffect(() => {
    if (step !== "otp" || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, secondsLeft]);

  async function sendOtp() {
    if (!mobile) {
      toast.error("please enter the mobile number to continue");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      toast.error("Mobile number you entered is invalid");
      return;
    }
    setBusy(true);
    try {
      const res = await api.post("/auth/send-otp", { mobile });
      setStep("otp");
      setOtp("");
      setSecondsLeft(res.data.data.expiresInSeconds);
      setDemoOtp(res.data.data.demoOtp || "");
      toast.success("OTP sent to your mobile number");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setBusy(false);
  }

  async function verifyOtp() {
    if (!otp) {
      toast.error("please enter the otp");
      return;
    }
    if (otp.length < 6) {
      toast.error("Otp you entered is invalid");
      return;
    }
    setBusy(true);
    try {
      const res = await api.post("/auth/verify-otp", { mobile, otp });
      const data = res.data.data;
      toast.success("You have completed phone authentication successfully");
      if (data.isNewUser) {
        navigate("/register", { state: { signupToken: data.signupToken, from }, replace: true });
      } else {
        localStorage.setItem("token", data.token);
        setUser(data.user);
        navigate(from, { replace: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    setBusy(false);
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  // the resend link works after 30 seconds (the OTP is valid for 300 seconds)
  const canResend = secondsLeft <= 270;

  return (
    <div className="login-page" style={{ backgroundImage: `url(${imageUrl(loginPhoto)}), url(${backupFor(loginPhoto)})` }}>
      <div className="login-top">
        <div className="login-logo"><Icon name="scissors" size={34} /> Saloon Booking</div>
        <p>Log in with your mobile number</p>
        <div className="mobile-box">
          <span>+91</span>
          <input
            value={mobile}
            maxLength={10}
            disabled={step === "otp"}
            placeholder="10 digit mobile number"
            aria-label="Mobile number"
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        {step === "mobile" && (
          <>
            <button className="btn btn-block" style={{ marginTop: 14 }} onClick={sendOtp} disabled={busy}>Send OTP</button>
            <button className="link-button" onClick={() => toast.info("Enter your mobile number. We will ask for your details after the OTP.")}>
              Don't have an account? Sign up
            </button>
          </>
        )}
      </div>

      {step === "otp" ? (
        <div className="sheet">
          <div className="handle" />
          <h2 style={{ margin: 0 }}>Enter your otp</h2>
          <p className="grey small">Enter the code we send to +91 {mobile}</p>
          {demoOtp && <div className="notice">Demo mode: your OTP is <b>{demoOtp}</b> (a real SMS is not connected)</div>}
          <OtpBoxes value={otp} onChange={setOtp} />
          <p className="grey small">{secondsLeft > 0 ? "Code is expired in " + minutes + ":" + seconds + "s" : "Code expired. Please resend."}</p>
          <button className="link-button" onClick={sendOtp} disabled={busy || !canResend}>Resend</button>
          <button className="btn btn-block" onClick={verifyOtp} disabled={busy}>
            {busy ? <><span className="spinner" />Verifying</> : "Verify OTP"}
          </button>
          <button className="link-button" onClick={() => setStep("mobile")}>Change number</button>
        </div>
      ) : (
        <div />
      )}
    </div>
  );
}

export default Login;
