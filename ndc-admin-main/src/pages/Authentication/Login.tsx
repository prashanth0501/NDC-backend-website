import { useEffect, useState } from "react";
import "./Login.scss";
import ndcLogo from "../../assets/NDC-Logo.png";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import OtpInput from 'react-otp-input';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export function Login() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpVerified, setResetOtpVerified] = useState(false);
  
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [otpInvalid, setOtpInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  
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

  async function handleRequestOtp(isReset = false) {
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
    try {
      await axios.post(`${API_BASE_URL}/auth/request-otp`, { email: email.trim() });
      if (isReset) setResetOtpSent(true);
      else setOtpSent(true);
      toast.success(`An OTP was sent to ${email.trim()}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(isReset = false) {
    if (otp.trim().length < 6) {
      setOtpInvalid(true);
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/verify-otp`, { email: email.trim(), otp: otp.trim() });
      if (isReset) setResetOtpVerified(true);
      else setOtpVerified(true);
      toast.success("OTP verified successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (password.trim() === "") {
      setPasswordInvalid(true);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: email.trim(),
        password,
        otp: otp.trim()
      });

      const { token, user } = res.data.data;
      localStorage.setItem("ndc_admin_token", token);
      localStorage.setItem("ndc_admin_user", JSON.stringify(user));
      
      toast.success("Successfully logged in!", {
        style: { background: "#F6872A", color: "#fff", fontWeight: 600 }
      });
      
      updateUser(user);
      navigate("/");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (newPassword.trim().length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/reset-password`, { 
        email: email.trim(), 
        otp: otp.trim(), 
        password: newPassword 
      });
      toast.success("Password reset successfully! You can now login.");
      setIsForgotPassword(false);
      resetOtpState();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isForgotPassword) {
      if (!resetOtpSent) handleRequestOtp(true);
      else if (!resetOtpVerified) handleVerifyOtp(true);
      else handleResetPassword();
    } else {
      if (!otpSent) handleRequestOtp(false);
      else if (!otpVerified) handleVerifyOtp(false);
      else handleLogin();
    }
  }

  const resetOtpState = () => {
    setOtpSent(false);
    setOtpVerified(false);
    setResetOtpSent(false);
    setResetOtpVerified(false);
    setOtp("");
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const currentOtpSent = isForgotPassword ? resetOtpSent : otpSent;
  const currentOtpVerified = isForgotPassword ? resetOtpVerified : otpVerified;

  return (
    <div className="app-container">
      <main className="login-main-content">
        <section className="branding-section">
          <div className="logo-container" style={{background: 'transparent', padding: 0}}>
            <img src={ndcLogo} alt="NDC Logo" style={{ maxHeight: "80px", objectFit: "contain", filter: "brightness(0) invert(1)" }} />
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

              <div className={`input-group ${emailInvalid ? "invalid" : ""}`}>
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  autoFocus
                  disabled={currentOtpSent || currentOtpVerified}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailInvalid(false);
                    resetOtpState();
                  }}
                />
                <span className="error-message">Please enter a valid email address</span>
              </div>

              {(currentOtpSent && !currentOtpVerified) && (
                <div className={`input-group ${otpInvalid ? "invalid" : ""}`}>
                  <label htmlFor="otp">Enter OTP</label>
                  <div style={{ marginTop: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                    <OtpInput
                      value={otp}
                      onChange={(value) => {
                        setOtp(value);
                        setOtpInvalid(false);
                      }}
                      numInputs={6}
                      shouldAutoFocus={currentOtpSent && !currentOtpVerified}
                      renderInput={(props) => (
                        <input
                          {...props}
                          disabled={currentOtpVerified}
                          style={{
                            width: "2.8rem",
                            height: "3.2rem",
                            margin: "0 0.2rem",
                            fontSize: "1.25rem",
                            fontWeight: "600",
                            borderRadius: "10px",
                            border: "2px solid #e5e7eb",
                            textAlign: "center",
                            backgroundColor: currentOtpVerified ? "#f3f4f6" : "#ffffff",
                            color: "#1f2937",
                            transition: "all 0.2s ease",
                            outline: "none",
                            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = "#F6872A";
                            e.target.style.boxShadow = "0 0 0 3px rgba(246, 135, 42, 0.2)";
                            e.target.style.transform = "translateY(-2px)";
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = "#e5e7eb";
                            e.target.style.boxShadow = "0 1px 2px 0 rgba(0, 0, 0, 0.05)";
                            e.target.style.transform = "translateY(0)";
                          }}
                        />
                      )}
                    />
                  </div>
                  <span className="error-message">OTP must be 6 digits</span>
                </div>
              )}

              {!isForgotPassword && currentOtpVerified && (
                <div className={`input-group ${passwordInvalid ? "invalid" : ""}`}>
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    placeholder="**********"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordInvalid(false);
                    }}
                  />
                  <span className="error-message">Password is required</span>
                </div>
              )}

              {isForgotPassword && currentOtpVerified && (
                <>
                  <div className="input-group" style={{ marginBottom: "10px" }}>
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      type="password"
                      id="newPassword"
                      placeholder="Min 8 characters"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      placeholder="Repeat new password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </>
              )}
              
              {!isForgotPassword && currentOtpVerified && (
                  <div style={{ textAlign: "right", marginTop: "-10px", marginBottom: "20px" }}>
                    <button 
                      type="button" 
                      onClick={() => {
                        setIsForgotPassword(true);
                        setPasswordInvalid(false);
                        setEmailInvalid(false);
                        resetOtpState();
                      }} 
                      style={{
                        background: "none", 
                        border: "none", 
                        color: "#F6872A", 
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        fontWeight: "500"
                      }}
                    >
                      Forgot Password?
                    </button>
                  </div>
              )}

              <button type="submit" className={`submit-btn ${loading ? "loading" : ""}`} disabled={loading}>
                <span className="btn-text">
                  {isForgotPassword 
                    ? (!resetOtpSent 
                        ? "SEND RESET OTP" 
                        : !resetOtpVerified 
                          ? "VERIFY OTP" 
                          : "RESET PASSWORD")
                    : (!otpSent 
                        ? "SEND OTP" 
                        : !otpVerified 
                          ? "VERIFY OTP" 
                          : "SIGN IN")}
                </span>
                <span className="loader"></span>
              </button>
              
              {isForgotPassword && (
                <button 
                  type="button" 
                  onClick={() => {
                    setIsForgotPassword(false);
                    setPasswordInvalid(false);
                    setEmailInvalid(false);
                    resetOtpState();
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
                  Back to Login
                </button>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
