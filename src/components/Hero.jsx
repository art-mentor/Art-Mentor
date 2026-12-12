
import { Link } from "react-router-dom";
import "../styles/hero.css";

export default function Hero() {
  return (
    <section className="am-hero">
      <div className="am-hero-copy">
        <div className="am-hero-kicker">
          <span className="kicker-sparkle">✳</span>
          A little space to grow as an artist
        </div>

        <h1>
          Your art journey
          <br />
          deserves <span>room to grow.</span>
        </h1>

        <p className="am-hero-description">
          Learn real art, one small step at a time. Build your skills,
          understand what you create, and discover what your own artistic
          voice can become.
        </p>

        <div className="am-hero-actions">
          <Link to="/signup" className="am-primary-button">
            Find your starting point <span aria-hidden="true">↗</span>
          </Link>
          <a href="#how-it-works" className="am-secondary-button">
            See how it works <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className="am-hero-reassurance">
          <span className="reassurance-icon">✦</span>
          <p>
            For beginners and growing artists.
            <strong> Progress over perfection.</strong>
          </p>
        </div>
      </div>

      <div className="am-hero-visual" aria-label="A preview of the Art Mentor learning space">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />

        <div className="hero-art-paper">
          <div className="paper-topline">
            <span>YOUR CREATIVE SPACE</span>
            <span className="paper-dot">✳</span>
          </div>

          <div className="still-life-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-vase vase-back" />
            <div className="art-vase vase-front" />
            <div className="art-leaf leaf-one" />
            <div className="art-leaf leaf-two" />
            <div className="art-table" />
            <div className="art-pencil pencil-one" />
            <div className="art-pencil pencil-two" />
          </div>

          <div className="paper-caption">
            <span>01 / OBSERVE</span>
            <p>Every artist starts somewhere.</p>
          </div>
        </div>

        <div className="hero-floating-note hero-note-top">
          <span className="floating-note-icon">✦</span>
          <div>
            <strong>Small steps count.</strong>
            <span>Even five minutes.</span>
          </div>
        </div>

        <div className="hero-floating-note hero-note-bottom">
          <span className="floating-note-icon note-lilac">↗</span>
          <div>
            <strong>Your next step</strong>
            <span>Learn one skill at a time</span>
          </div>
        </div>

        <span className="hero-decoration decoration-one">✳</span>
        <span className="hero-decoration decoration-two">·</span>
      </div>
    </section>
  );
}
