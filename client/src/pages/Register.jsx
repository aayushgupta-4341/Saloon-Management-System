import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function Register({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [agree, setAgree] = useState(false);

  // This page is only opened after the OTP step
  const signupToken = location.state && location.state.signupToken;
  const from = (location.state && location.state.from) || "/";
  if (!signupToken) return <Navigate to="/login" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!firstName || !age || !gender) {
      toast.error("please fill name, age, gender");
      return;
    }
    const name = (firstName + " " + lastName).trim();
    if (!/^[A-Za-z ]{3,40}$/.test(name)) {
      toast.error("Name should have 3 to 40 letters only");
      return;
    }
    if (Number(age) < 1 || Number(age) > 120) {
      toast.error("Age you entered is invalid");
      return;
    }
    if (!agree) {
      toast.error("You must accept the Terms of Use and Privacy Policy");
      return;
    }

    try {
      const res = await api.post("/auth/register", { signupToken, name, age: Number(age), gender, termsAccepted: true });
      localStorage.setItem("token", res.data.data.token);
      setUser(res.data.data.user);
      toast.success("You have successfully registered in to the app");
      navigate(from, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  function socialLogin() {
    toast.info("Social login is not available yet. Please use your mobile number.");
  }

  return (
    <div className="container">
      <form className="signup-card form" style={{ maxWidth: 440 }} onSubmit={handleSubmit}>
        <h1 className="center">Sign up</h1>
        <div className="two-columns">
          <label>
            First name
            <input value={firstName} placeholder="Input first name" onChange={(e) => setFirstName(e.target.value)} />
          </label>
          <label>
            Last name
            <input value={lastName} placeholder="Input last name" onChange={(e) => setLastName(e.target.value)} />
          </label>
        </div>
        <label>
          Age
          <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        </label>
        <label>
          Gender
          <select value={gender} onChange={(e) => setGender(e.target.value)}>
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </label>
        <label style={{ display: "flex", gap: 8 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span className="small">By signing up, I agree with the <Link to="/terms" target="_blank">Terms of Use</Link> &amp; <Link to="/privacy" target="_blank">Privacy Policy</Link></span>
        </label>
        <button className="btn btn-block" type="submit">Sign up</button>
        <p className="center small">Already have an account? <Link to="/login">Log in</Link></p>

        <div className="or-line">OR</div>
        <div className="social">
          <button type="button" style={{ background: "#d33a2c" }} onClick={socialLogin} aria-label="Google">G</button>
          <button type="button" style={{ background: "#3b5998" }} onClick={socialLogin} aria-label="Facebook">f</button>
          <button type="button" style={{ background: "#1c1c1e" }} onClick={socialLogin} aria-label="Apple">&#63743;</button>
        </div>
      </form>
    </div>
  );
}

export default Register;
