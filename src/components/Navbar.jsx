
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  const links = [
    { label: "Explore", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Your mentor", href: "/#mentor" },
    { label: "FAQs", href: "/#faq" },
  ];

  return (
    <header className="am-navbar">
      <div className="am-navbar-inner">
        <Link
          className="am-brand"
          to="/"
          aria-label="Art Mentor home"
          onClick={closeMenu}
        >
          <img src={`${import.meta.env.BASE_URL}artmentor-logo.png`} alt="Art Mentor" />
          <span>Art Mentor</span>
        </Link>

        <button
          className="am-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav
          className={`am-nav-links ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className={
                location.pathname === link.href
                  ? "am-nav-link active"
                  : "am-nav-link"
              }
            >
              {link.label}
            </a>
          ))}

          <div className="am-nav-actions">
            <Link
              className="am-login-link"
              to="/login"
              onClick={closeMenu}
            >
              Log in
            </Link>
            <Link
              className="am-nav-cta"
              to="/signup"
              onClick={closeMenu}
            >
              Start creating <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
