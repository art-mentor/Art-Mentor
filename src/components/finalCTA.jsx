
import { Link } from "react-router-dom";
import "../styles/final-cta.css";

export default function FinalCTA() {
  return (
    <section className="am-final-cta">
      <div className="final-cta-inner">
        <span className="final-cta-star" aria-hidden="true">
          ✳
        </span>

        <span className="eyebrow">YOUR CREATIVE JOURNEY STARTS HERE</span>
        <h2>
          There's an artist
          <br />
          <span>in the making.</span>
        </h2>

        <p>
          You don't have to know how far you'll go. Start with what you want
          to learn today.
        </p>

        <Link to="/signup" className="final-cta-button">
          Let's get started <span aria-hidden="true">↗</span>
        </Link>

        <span className="final-cta-note">
          Start where you are. Learn at your pace.
        </span>
      </div>
    </section>
  );
}
