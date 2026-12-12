import { useNavigate } from "react-router-dom";
import "../styles/landing-footer.css";

function BrandMark() {
  return (
    <svg
      className="footer-brand-mark"
      viewBox="0 0 64 64"
      aria-label="Art Mentor logo"
      role="img"
    >
      <rect width="64" height="64" rx="19" fill="#9068F8" />
      <path
        d="M32 17.5C35.8 26.2 37.8 28.2 46.5 32C37.8 35.8 35.8 37.8 32 46.5C28.2 37.8 26.2 35.8 17.5 32C26.2 28.2 28.2 26.2 32 17.5Z"
        fill="white"
      />
    </svg>
  );
}

export default function LandingFooter() {
  const navigate = useNavigate();

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <footer className="landing-footer">
      <div className="footer-main">
        <div className="footer-brand-area">
          <button
            className="footer-brand"
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            aria-label="Back to Art Mentor home"
          >
            <BrandMark />
            <span>
              art<span>mentor</span>
            </span>
          </button>

          <p className="footer-mission">
            Making real art learning more accessible, one creative
            step at a time.
          </p>
        </div>

        <div className="footer-navigation">
          <div>
            <h3>Explore</h3>
            <button type="button" onClick={() => scrollToSection("features")}>
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
            >
              How it works
            </button>
            <button type="button" onClick={() => scrollToSection("mentor")}>
              Your mentor
            </button>
          </div>

          <div>
            <h3>Get started</h3>
            <button type="button" onClick={() => navigate("/signup")}>
              Create an account
            </button>
            <button type="button" onClick={() => navigate("/login")}>
              Log in
            </button>
            <button type="button" onClick={() => scrollToSection("community")}>
              Community
            </button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Art Mentor</span>
        <span>Made for curious artists.</span>
      </div>
    </footer>
  );
}