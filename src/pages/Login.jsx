import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  signInUser,
  signInWithGoogle,
} from "../services/auth";
import "../styles/login.css";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.73 7.18l7.27 5.64c4.24-3.92 7.51-9.7 7.51-17.29Z" />
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.27-5.64c-2.02 1.36-4.6 2.17-8.64 2.17-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z" />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      await signInUser({ email, password });

      const pendingAssessment =
        localStorage.getItem(
          "artMentorPendingAssessment"
        ) === "true";

      if (pendingAssessment) {
        localStorage.removeItem(
          "artMentorPendingAssessment"
        );

        navigate("/assessment");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);

      setErrorMessage(
        error.message ||
          "Unable to log in. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMessage("");
    setGoogleLoading(true);

    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google login error:", error);

      setErrorMessage(
        error.message ||
          "Google sign-in could not be started."
      );

      setGoogleLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link
          to="/"
          className="auth-brand"
          aria-label="Art Mentor home"
        >
          <span className="auth-brand-mark">✦</span>
          <span>Art Mentor</span>
        </Link>

        <p className="auth-label">WELCOME BACK</p>

        <h1>
          Welcome
          <span> back.</span>
        </h1>

        <p className="auth-intro">
          Your creative journey is waiting for you.
        </p>

        {errorMessage && (
          <div className="auth-error" role="alert">
            {errorMessage}
          </div>
        )}

        <button
          type="button"
          className="google-auth-button"
          onClick={handleGoogleLogin}
          disabled={googleLoading || loading}
        >
          <GoogleIcon />
          <span>
            {googleLoading
              ? "Connecting to Google..."
              : "Continue with Google"}
          </span>
        </button>

        <div className="auth-divider">
          <span>or continue with email</span>
        </div>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-email">
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <div className="auth-password-heading">
            <label htmlFor="login-password">
              Password
            </label>
          </div>

          <div className="password-wrapper">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading || googleLoading}
          >
            {loading ? "Logging you in..." : "Log in"}

            {!loading && (
              <span aria-hidden="true"> →</span>
            )}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup">Create one</Link>
        </p>
      </section>

      <aside className="auth-decoration">
        <div className="floating-shape shape-one">✦</div>
        <div className="floating-shape shape-two">✧</div>
        <div className="floating-shape shape-three">○</div>

        <div className="auth-decoration-content">
          <p className="auth-decoration-eyebrow">
            YOUR CREATIVE SPACE
          </p>

          <h2>
            Keep creating.
            <span> Keep growing.</span>
          </h2>

          <p>
            A little practice, a little guidance, and room
            to become the artist you want to be.
          </p>
        </div>
      </aside>
    </main>
  );
}