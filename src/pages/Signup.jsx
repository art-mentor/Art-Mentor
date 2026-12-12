
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  signUpUser,
  signInWithGoogle,
} from "../services/auth";
import "../styles/login.css";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.73 7.18l7.27 5.64c4.24-3.92 7.51-9.7 7.51-17.29Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.27-5.64c-2.02 1.36-4.6 2.17-8.64 2.17-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
      />
    </svg>
  );
}

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSignup(event) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password.length < 8) {
      setErrorMessage(
        "Your password must be at least 8 characters."
      );
      return;
    }

    if (!name.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }

    setLoading(true);

    try {
      const data = await signUpUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (data.session) {
        navigate("/starting-point");
      } else {
        setSuccessMessage(
          "Your account has been created. Check your email for a confirmation link before logging in."
        );
      }
    } catch (error) {
      console.error("Signup error:", error);

      setErrorMessage(
        error.message ||
          "Something went wrong while creating your account."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setErrorMessage("");
    setGoogleLoading(true);

    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google signup error:", error);

      setErrorMessage(
        error.message ||
          "Google sign-up could not be started."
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

        <p className="auth-label">
          BEGIN YOUR CREATIVE JOURNEY
        </p>

        <h1>
          Create your
          <span> creative space.</span>
        </h1>

        <p className="auth-intro">
          Your art journey deserves direction, feedback,
          and room to grow.
        </p>

        {errorMessage && (
          <div className="auth-error" role="alert">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="auth-success" role="status">
            {successMessage}
          </div>
        )}

        <button
          type="button"
          className="google-auth-button"
          onClick={handleGoogleSignup}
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
          <span>or sign up with email</span>
        </div>

        <form onSubmit={handleSignup}>
          <label htmlFor="signup-name">
            Your name
          </label>

          <input
            id="signup-name"
            type="text"
            placeholder="What should we call you?"
            autoComplete="name"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            maxLength={60}
            required
          />

          <label htmlFor="signup-email">
            Email address
          </label>

          <input
            id="signup-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label htmlFor="signup-password">
            Create a password
          </label>

          <div className="password-wrapper">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              minLength={8}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((current) => !current)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <small className="password-note">
            Use at least 8 characters.
          </small>

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading || googleLoading}
          >
            {loading
              ? "Creating your account..."
              : "Create my account"}

            {!loading && (
              <span aria-hidden="true"> →</span>
            )}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">Log in</Link>
        </p>
      </section>

      <aside className="auth-decoration">
        <div className="floating-shape shape-one">
          ✦
        </div>

        <div className="floating-shape shape-two">
          ✧
        </div>

        <div className="floating-shape shape-three">
          ○
        </div>

        <div className="auth-decoration-content">
          <p className="auth-decoration-eyebrow">
            A PLACE TO BEGIN
          </p>

          <h2>
            Every artist
            <span> starts somewhere.</span>
          </h2>

          <p>
            Learn at your pace, explore your creativity,
            and build your skills one step at a time.
          </p>
        </div>
      </aside>
    </main>
  );
}
