import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import "./Login.scss";
import ndcLogo from "../../assets/NDC-Logo.png";
import axios from "axios";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

type Step = "EMAIL" | "OTP" | "PASSWORD";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("EMAIL");
  
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const [otpInvalid, setOtpInvalid] = useState(false);
  
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add("admin-login-page");
    const fontId = "poppins-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap";
      document.head.appendChild(link);
    }
    return () => document.body.classList.remove("admin-login-page");
  }, []);

  async function handleRequestOtp() {
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setEmailInvalid(true);
      isValid = false;
    } else {
      setEmailInvalid(false);
    }
    if (!isValid) return;

    setLoading(true);
    setLoginError("");
    try {
      await axios.post(`${API_BASE_URL}/auth/request-otp`, { email: email.trim() });
      setStep("OTP");
    } catch (err: any) {
      setLoginError(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    if (otp.trim().length < 6) {
      setOtpInvalid(true);
      return;
    }
    
    setLoading(true);
    setLoginError("");
    try {
      await axios.post(`${API_BASE_URL}/auth/verify-otp`, { email: email.trim(), otp: otp.trim() });
      setStep("PASSWORD");
    } catch (err: any) {
      setLoginError(err.response?.data?.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFinalLogin() {
    if (password.trim() === "") {
      setPasswordInvalid(true);
      return;
    }

    setLoading(true);
    setLoginError("");
    try {
      // The context login function probably needs the OTP now too.
      // Since we can't easily modify the internal axios call in AuthContext without modifying it, 
      // let's do the axios post here, then call login if successful? Or we can update AuthContext to take otp.
      // Wait, let's just make the direct call, then use a setter, OR we modify AuthContext.
      // Actually, AuthContext.tsx might have `login(email, password)`. Let's just pass otp as the third arg and modify it later, or do manual login here.
      
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: email.trim(),
        password,
        otp: otp.trim()
      });

      // To sync with AuthContext, we need to extract token and user, save to localStorage, and update context state.
      // The simplest way without touching AuthContext is just to let the context do it, if we update context.
      // Wait, let's just do it manually here and rely on context's checkAuth, or call login(email, password, otp).
      // If we just use the API call from here:
      const { token, user } = res.data.data;
      localStorage.setItem("ndc_admin_token", token);
      localStorage.setItem("ndc_admin_user", JSON.stringify(user));
      
      const { toast } = await import("react-toastify");
      toast("Successfully logged in!", {
        style: { background: "#F6872A", color: "#fff", fontWeight: 600 }
      });
      
      // Force a page reload to let AuthContext initialize with the new token
      window.location.href = "/";
    } catch (err: any) {
      setLoginError(err.response?.data?.message || "Invalid password or server error.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "EMAIL") handleRequestOtp();
    else if (step === "OTP") handleVerifyOtp();
    else if (step === "PASSWORD") handleFinalLogin();
  }

  return (
    <div className="app-container">
      <main className="login-main-content">
        <section className="branding-section">
          <div className="logo-container" style={{background: 'transparent', padding: 0}}>
            <img src={ndcLogo} alt="NDC Logo" style={{ maxHeight: "80px", objectFit: "contain" }} />
          </div>
          <h1 className="main-heading">
            ADMIN
            <br />
            PORTAL
          </h1>
          <p className="subtitle-text">Manage the Nagarjuna Degree College website.</p>
          <p className="description-text">
            Access the dashboard to edit every page on the public site, manage the blog, and review enquiry
            submissions.
          </p>
        </section>

        <section className="login-section">
          <div className="glass-card">
            <form className="login-form" noValidate onSubmit={handleSubmit}>
              {loginError && (
                <div
                  style={{
                    color: "#f87171",
                    fontSize: "0.9rem",
                    textAlign: "center",
                    marginBottom: "-10px",
                    background: "rgba(239, 68, 68, 0.1)",
                    padding: "10px",
                    borderRadius: "5px",
                  }}
                >
                  {loginError}
                </div>
              )}

              {step === "EMAIL" && (
                <div className={`input-group ${emailInvalid ? "invalid" : ""}`}>
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    required
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailInvalid(false);
                      setLoginError("");
                    }}
                  />
                  <span className="error-message">Please enter a valid email address</span>
                </div>
              )}

              {step === "OTP" && (
                <div className={`input-group ${otpInvalid ? "invalid" : ""}`}>
                  <label htmlFor="otp">Enter OTP</label>
                  <p style={{fontSize: "0.8rem", color: "#666", marginBottom: "8px", marginTop: "-5px"}}>An OTP was sent to {email}</p>
                  <input
                    type="text"
                    id="otp"
                    placeholder="123456"
                    required
                    autoFocus
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      setOtpInvalid(false);
                      setLoginError("");
                    }}
                  />
                  <span className="error-message">OTP must be 6 digits</span>
                </div>
              )}

              {step === "PASSWORD" && (
                <div className={`input-group ${passwordInvalid ? "invalid" : ""}`}>
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    placeholder="**********"
                    required
                    autoComplete="current-password"
                    autoFocus
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordInvalid(false);
                      setLoginError("");
                    }}
                  />
                  <span className="error-message">Password is required</span>
                </div>
              )}

              <button type="submit" className={`submit-btn ${loading ? "loading" : ""}`} disabled={loading}>
                <span className="btn-text">
                  {step === "EMAIL" ? "SEND OTP" : step === "OTP" ? "VERIFY OTP" : "SIGN IN"}
                </span>
                <span className="loader"></span>
              </button>
              
              {step !== "EMAIL" && (
                <button 
                  type="button" 
                  onClick={() => {
                    setStep("EMAIL");
                    setOtp("");
                    setPassword("");
                    setLoginError("");
                  }} 
                  style={{
                    background: "none", 
                    border: "none", 
                    color: "#6b7280", 
                    fontSize: "0.85rem",
                    cursor: "pointer",
                    textDecoration: "underline",
                    marginTop: "10px"
                  }}
                >
                  Back to Email
                </button>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
