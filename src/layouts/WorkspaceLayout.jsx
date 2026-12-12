
import { useEffect, useState } from "react";
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import BackButton from "../components/BackButton";
import Sketchling from "../engine/Sketchling";
import "./workspaceLayout.css";

const primaryNavigation = [
  { label: "Home", path: "/dashboard", icon: "home" },
  { label: "My Learning Journey", path: "/art-path", icon: "path" },
  { label: "Daily Mission", path: "/mission", icon: "mission" },
];

const studioNavigation = [
  { label: "How to Use", path: "/how-to-use", icon: "help" },
  { label: "Artwork Guide", path: "/artwork-guide", icon: "guide" },
  {
    label: "Compare My Drawing",
    path: "/compare-my-drawing",
    icon: "compare",
  },
];

const progressNavigation = [
  {
    label: "Artwork Journal",
    path: "/artwork-journal",
    icon: "journal",
  },
  {
    label: "Progress & Insights",
    path: "/subjects",
    icon: "subjects",
  },
];

const pageTitles = {
  "/dashboard": "Your studio",
  "/art-path": "My Learning Journey",
  "/mission": "Daily Mission",
  "/how-to-use": "How to Use Art Mentor",
  "/artwork-guide": "Artwork Guide",
  "/compare-my-drawing": "Compare My Drawing",
  "/assessment": "Art Assessment",
  "/assessment-upload": "Artwork Assessment",
  "/assessment-result": "Assessment Results",
  "/artwork-journal": "Artwork Journal",
  "/artwork-reflection": "Artwork Reflection",
  "/sketchling-insight": "Sketchling's Insight",
  "/mission-complete": "Mission Complete",
  "/mission-review": "Mission Review",
  "/subjects": "Progress & Insights",
  "/profile": "Your Profile",
  "/settings": "Settings",
  "/notifications": "Notifications",
};

const sketchlingPages = {
  "/dashboard": "dashboard",
  "/art-path": "art-path",
  "/mission": "mission",
  "/artwork-guide": "artwork-guide",
  "/compare-my-drawing": "compare-my-drawing",
  "/artwork-journal": "artwork-journal",
  "/subjects": "subjects",
};

function Icon({ name, size = 19 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),

    path: (
      <>
        <circle cx="5" cy="5" r="2" />
        <circle cx="19" cy="19" r="2" />
        <path d="M7 5h4a4 4 0 0 1 4 4v6a4 4 0 0 0 4 4" />
        <path d="M5 7v6a4 4 0 0 0 4 4h2" />
      </>
    ),

    mission: (
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    ),

    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-.9 1-2 1.3-2 2.9" />
        <path d="M12 17h.01" />
      </>
    ),

    guide: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
        <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6" />
      </>
    ),

    compare: (
      <>
        <rect x="3" y="4" width="8" height="16" rx="2" />
        <rect x="13" y="4" width="8" height="16" rx="2" />
        <path d="M7 9h.01M17 9h.01M6 15l2-2 2 2m6 0 2-2 2 2" />
      </>
    ),

    journal: (
      <>
        <path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V3Z" />
        <path d="M5 17a2 2 0 0 1 2-2h12M9 7h6M9 10h6" />
      </>
    ),

    subjects: (
      <>
        <path d="M4 19V5M4 19h16" />
        <rect x="7" y="11" width="3" height="8" rx="1" />
        <rect x="13" y="7" width="3" height="12" rx="1" />
        <rect x="19" y="4" width="2" height="15" rx="1" />
      </>
    ),

    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),

    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),

    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.2 1-1.5 2.6-1.5-.6a8 8 0 0 1-1.7 1l-.3 1.6h-3l-.3-1.6a8 8 0 0 1-1.7-1l-1.5.6-1.5-2.6 1.2-1a7 7 0 0 1 0-2l-1.2-1 1.5-2.6 1.5.6a8 8 0 0 1 1.7-1l.3-1.6h3l.3 1.6a8 8 0 0 1 1.7 1l1.5-.6 1.5 2.6-1.2 1a7 7 0 0 1 0 2Z" />
      </>
    ),

    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),

    collapse: (
      <>
        <path d="m14 5-7 7 7 7" />
        <path d="M20 5v14" />
      </>
    ),

    expand: (
      <>
        <path d="m10 5 7 7-7 7" />
        <path d="M4 5v14" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || paths.home}</svg>;
}

function getArtistName() {
  try {
    const profile = JSON.parse(
      localStorage.getItem("artistProfile") || "{}"
    );

    return (
      profile.name ||
      profile.displayName ||
      profile.fullName ||
      localStorage.getItem("artMentorName") ||
      "Artist"
    );
  } catch {
    return localStorage.getItem("artMentorName") || "Artist";
  }
}

function initials(name) {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "A"
  );
}

function NavigationGroup({ title, items, closeMobile }) {
  return (
    <section className="am-nav-group">
      <p className="am-nav-heading">{title}</p>

      <nav className="am-nav-list" aria-label={title}>
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            onClick={closeMobile}
            title={item.label}
            className={({ isActive }) =>
              `am-nav-link${isActive ? " is-active" : ""}`
            }
          >
            <Icon name={item.icon} />

            <span className="am-nav-link-label">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>
    </section>
  );
}

export default function WorkspaceLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return (
        localStorage.getItem("artMentorSidebarCollapsed") === "true"
      );
    } catch {
      return false;
    }
  });

  const [profileOpen, setProfileOpen] = useState(false);
  const [artistName, setArtistName] = useState(getArtistName);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const refreshName = () => setArtistName(getArtistName());

    window.addEventListener("artmentor-profile-updated", refreshName);
    window.addEventListener("storage", refreshName);

    return () => {
      window.removeEventListener("artmentor-profile-updated", refreshName);
      window.removeEventListener("storage", refreshName);
    };
  }, []);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;

      try {
        localStorage.setItem(
          "artMentorSidebarCollapsed",
          String(next)
        );
      } catch {
        // The sidebar remains usable without saved preferences.
      }

      return next;
    });
  }

  function goTo(path) {
    setProfileOpen(false);
    navigate(path);
  }

  const pageTitle =
    pageTitles[location.pathname] || "Your creative space";

  const showBackButton = location.pathname !== "/dashboard";

  const sketchlingPage =
    sketchlingPages[location.pathname] ||
    location.pathname.replace(/^\/+/, "") ||
    "studio";

  return (
    <div
      className={`am-workspace${collapsed ? " is-collapsed" : ""}${mobileOpen ? " mobile-nav-open" : ""}`}
    >
      {mobileOpen && (
        <button
          className="am-mobile-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className="am-sidebar" aria-label="Main navigation">
        <div className="am-sidebar-top">
          <NavLink
            to="/dashboard"
            className="am-brand"
            aria-label="Art Mentor home"
            onClick={() => setMobileOpen(false)}
          >
          <img
  src={`${import.meta.env.BASE_URL}artmentor-logo.png`}
  alt="Art Mentor"
/>

            <span className="am-brand-wordmark">
              Art<span>Mentor</span>
            </span>
          </NavLink>

          <button
            className="am-collapse-button"
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon name={collapsed ? "expand" : "collapse"} size={17} />
          </button>
        </div>

        <div className="am-sidebar-scroll">
          <NavigationGroup
            title="Workspace"
            items={primaryNavigation}
            closeMobile={() => setMobileOpen(false)}
          />

          <NavigationGroup
            title="Create & learn"
            items={studioNavigation}
            closeMobile={() => setMobileOpen(false)}
          />

          <NavigationGroup
            title="Your progress"
            items={progressNavigation}
            closeMobile={() => setMobileOpen(false)}
          />
        </div>

        <div className="am-sidebar-bottom">
          <div className="am-sidebar-note">
            <span className="am-sidebar-note-mark">✦</span>

            <div className="am-sidebar-note-copy">
              <strong>Your studio, your pace.</strong>
              <span>Small steps count.</span>
            </div>
          </div>

          <button
            className="am-sidebar-account"
            type="button"
            onClick={() => goTo("/profile")}
            title="Open profile"
          >
            <span className="am-avatar">{initials(artistName)}</span>

            <span className="am-account-copy">
              <strong>{artistName}</strong>
              <small>Artist profile</small>
            </span>

            <span className="am-account-more">···</span>
          </button>
        </div>
      </aside>

      <div className="am-main-column">
        <header className="am-topbar">
          <div className="am-topbar-left">
            <button
              className="am-mobile-menu"
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Icon name="menu" size={21} />
            </button>

            <div className="am-page-context">
              <span className="am-context-root">ART MENTOR</span>
              <span className="am-context-divider">/</span>
              <strong>{pageTitle}</strong>
            </div>
          </div>

          <div className="am-topbar-actions">
            <button
              className="am-topbar-icon"
              type="button"
              onClick={() => goTo("/notifications")}
              aria-label="Notifications"
              title="Notifications"
            >
              <Icon name="bell" />
            </button>

            <div className="am-profile-menu-wrap">
              <button
                className={`am-profile-trigger${profileOpen ? " is-open" : ""}`}
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <span className="am-avatar">{initials(artistName)}</span>

                <span className="am-profile-trigger-name">
                  {artistName}
                </span>

                <span className="am-profile-chevron">⌄</span>
              </button>

              {profileOpen && (
                <>
                  <button
                    className="am-dropdown-scrim"
                    type="button"
                    aria-label="Close profile menu"
                    onClick={() => setProfileOpen(false)}
                  />

                  <div className="am-profile-dropdown" role="menu">
                    <div className="am-dropdown-person">
                      <span className="am-avatar">
                        {initials(artistName)}
                      </span>

                      <span>
                        <strong>{artistName}</strong>
                        <small>Your creative space</small>
                      </span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => goTo("/profile")}
                    >
                      <Icon name="user" size={17} /> Profile
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => goTo("/settings")}
                    >
                      <Icon name="settings" size={17} /> Settings
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => goTo("/notifications")}
                    >
                      <Icon name="bell" size={17} /> Notifications
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="am-workspace-content" key={location.pathname}>
          {showBackButton && (
            <div className="am-feature-back-wrap">
              <BackButton />
            </div>
          )}

          {children}
        </main>
      </div>

      <Sketchling
        page={sketchlingPage}
        context={{
          page: sketchlingPage,
          pathname: location.pathname,
          pageTitle,
        }}
      />
    </div>
  );
}
