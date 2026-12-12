import { useState } from "react";
import "../styles/login.css";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSignup(event) {
    event.preventDefault();

    console.log("Account created:", {
      name,
      email
    });

    alert(`Welcome to Art Mentor, ${name}!`);
  }

  return (
    <div className="auth-page">

      <div className="auth-card">

        <div className="auth-brand">
          ✦ Art Mentor
        </div>

        <p className="auth-label">
          BEGIN YOUR CREATIVE JOURNEY
        </p>

        <h1>
          Create your
          <span> creative space.</span>
        </h1>

        <p className="auth-intro">
          Your art journey deserves direction, feedback,
          and a place to grow.
        </p>

        <form onSubmit={handleSignup}>

          <label>
            Your name
          </label>

          <input
            type="text"
            placeholder="What should we call you?"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label>
            Email address
          </label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label>
            Create a password
          </label>

          <input
            type="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength="8"
            required
          />

          <button type="submit">
            Create My Account →
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?
          <span> Log in</span>
        </p>

      </div>

      <div className="auth-decoration">
        <div className="floating-shape shape-one">✦</div>
        <div className="floating-shape shape-two">✧</div>
        <div className="floating-shape shape-three">○</div>

        <h2>
          Every artist
          <span> starts somewhere.</span>
        </h2>

        <p>
          This is where your next chapter begins.
        </p>
      </div>

    </div>
  );
}