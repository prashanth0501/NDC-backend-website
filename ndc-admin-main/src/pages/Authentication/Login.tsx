import { useEffect, useState } from "react";
import "./Login.scss";
import ndcLogo from "../../assets/NDC-Logo.png";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import OtpInput from 'react-otp-input';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export function Login() {
  const navigate = useNavigate();
  const { login: loginRequest, completeLogin } = useAuth();

  const [isForgotPassword, setIsForgotPassword] = useState(false);

  // --- Login (two-step: credentials -> OTP) ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preAuthToken, setPreAuthToken] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"credentials" | "otp">("credentials");

  // --- Forgot password (email -> OTP -> new password) ---
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

  // STEP 1 (login): validate credentials — on success the backend generates +
  // emails an OTP and returns the pre-auth token needed for step 2.
  async function handleCredentialsSubmit(e: React.FormEvent) {
    e.preventDefault();

    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setEmailInvalid(true);
      isValid = false;
    } else {
      setEmailInvalid(false);
    }
    if (password.trim() === "") {
      setPasswordInvalid(true);
      isValid = false;
    } else {
      setPasswordInvalid(false);
    }
    if (!isValid) return;

    setLoading(true);
    try {
      const { preAuthToken: token } = await loginRequest(email.trim(), password);
      setPreAuthToken(token);
      setOtp("");
      setStep("otp");
      toast.success(`An OTP was sent to ${email.trim()}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  // STEP 2 (login): verify the OTP and exchange it for the real session token.
  async function handleOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.trim().length < 6) {
      setOtpInvalid(true);
      return;
    }
    setOtpInvalid(false);
    setLoading(true);
    try {
      await completeLogin(preAuthToken, otp.trim());
      toast.success("Login successful! Redirecting...", {
        style: { background: "#F6872A", color: "#fff", fontWeight: 600 }
      });
      setTimeout(() => navigate("/"), 1200);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Resend re-runs step 1, which issues a fresh pre-auth token + OTP.
  async function handleResendOtp() {
    setLoading(true);
    try {
      const { preAuthToken: token } = await loginRequest(email.trim(), password);
      setPreAuthToken(token);
      setOtp("");
      toast.success(`A new OTP was sent to ${email.trim()}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function backToCredentials() {
    setStep("credentials");
    setOtp("");
    setPreAuthToken("");
  }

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
      toast.success("OTP verified successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid OTP.");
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
    }
    // Login form uses its own onSubmit handlers per step.
  }

  function resetOtpState() {
    setOtp("");
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPreAuthToken("");
    setStep("credentials");
    setResetOtpSent(false);
    setResetOtpVerified(false);
  }

  const buttonLabel = isForgotPassword
    ? (!resetOtpSent ? "SEND RESET OTP" : !resetOtpVerified ? "VERIFY OTP" : "RESET PASSWORD")
    : step === "credentials"
      ? "SIGN IN"
      : "VERIFY & SIGN IN";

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
            {isForgotPassword ? (
              <form className="login-form" noValidate onSubmit={handleSubmit}>
                <div className={`input-group ${emailInvalid ? "invalid" : ""}`}>
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter your email"
                    required
                    autoComplete="email"
                    disabled={resetOtpSent}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailInvalid(false);
                    }}
                  />
                  <span className="error-message">Please enter a valid email address</span>
                </div>

                {resetOtpSent && (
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
                        shouldAutoFocus
                        renderInput={(props) => (
                          <input
                            {...props}
                            disabled={resetOtpVerified}
                            style={{
                              width: "2.8rem",
                              height: "3.2rem",
                              margin: "0 0.2rem",
                              fontSize: "1.25rem",
                              fontWeight: "600",
                              borderRadius: "10px",
                              border: "2px solid #e5e7eb",
                              textAlign: "center",
                              backgroundColor: resetOtpVerified ? "#f3f4f6" : "#ffffff",
                              color: "#1f2937",
                              transition: "all 0.2s ease",
                              outline: "none",
                              boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
                            }}
                          />
                        )}
                      />
                    </div>
                    <span className="error-message">OTP must be 6 digits</span>
                  </div>
                )}

                {resetOtpVerified && (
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

                <button type="submit" className={`submit-btn ${loading ? "loading" : ""}`} disabled={loading}>
                  <span className="btn-text">{buttonLabel}</span>
                  <span className="loader"></span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(false);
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
              </form>
            ) : step === "credentials" ? (
              <form className="login-form" id="loginForm" noValidate onSubmit={handleCredentialsSubmit}>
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
                    }}
                  />
                  <span className="error-message">Please enter a valid email address</span>
                </div>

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
                  <div className="forgot-password-wrapper">
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(true);
                        setEmailInvalid(false);
                        resetOtpState();
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#F6872A",
                        fontSize: "0.85rem",
                        cursor: "pointer",
                        fontWeight: "500",
                        padding: 0
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                </div>

                <button type="submit" className={`submit-btn ${loading ? "loading" : ""}`} id="submitBtn" disabled={loading}>
                  <span className="btn-text">SIGN IN</span>
                  <span className="loader"></span>
                </button>
              </form>
            ) : (
              <form className="login-form" id="otpForm" noValidate onSubmit={handleOtpVerify}>
                <div className={`input-group ${otpInvalid ? "invalid" : ""}`} style={{ marginTop: '20px' }}>
                  <label htmlFor="otp">Enter OTP</label>
                  <p style={{ fontSize: "0.82rem", color: "#6b7280", textAlign: "center", margin: "4px 0 8px" }}>
                    An OTP was sent to {email.trim()}
                  </p>
                  <div style={{ marginTop: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'center' }}>
                    <OtpInput
                      value={otp}
                      onChange={(value) => {
                        setOtp(value);
                        setOtpInvalid(false);
                      }}
                      numInputs={6}
                      shouldAutoFocus
                      renderInput={(props) => (
                        <input
                          {...props}
                          style={{
                            width: "2.8rem",
                            height: "3.2rem",
                            margin: "0 0.2rem",
                            fontSize: "1.25rem",
                            fontWeight: "600",
                            borderRadius: "10px",
                            border: "2px solid #e5e7eb",
                            textAlign: "center",
                            backgroundColor: "#ffffff",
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

                <button type="submit" className={`submit-btn ${loading ? "loading" : ""}`} disabled={loading} style={{ marginTop: '30px' }}>
                  <span className="btn-text">VERIFY & SIGN IN</span>
                  <span className="loader"></span>
                </button>

                <div className="form-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                  <button
                    type="button"
                    className="signup-link"
                    onClick={handleResendOtp}
                    disabled={loading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    {loading ? "Sending..." : "Resend OTP"}
                  </button>
                  <button
                    type="button"
                    className="signup-link"
                    onClick={backToCredentials}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
