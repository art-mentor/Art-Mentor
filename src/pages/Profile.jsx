
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./profile.css";

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem("artistProfile") || "{}");
  } catch {
    return {};
  }
}

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem("artMentorSettings") || "{}");
  } catch {
    return {};
  }
}

export default function Profile() {
  const [profile, setProfile] = useState({
    name: "",
    artStyle: "Traditional art",
    goal: "Improve my drawing skills",
    about: "",
  });

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    const existing = readProfile();
    const settings = readSettings();

    setProfile({
      name:
        existing.name ||
        existing.displayName ||
        localStorage.getItem("artMentorName") ||
        "",
      artStyle:
        existing.artStyle ||
        settings.artStyle ||
        "Traditional art",
      goal:
        existing.goal ||
        settings.learningGoal ||
        "Improve my drawing skills",
      about: existing.about || "",
    });
  }, []);

  function update(key, value) {
    setProfile((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
    setSaveError(false);
  }

  function save(event) {
    event.preventDefault();

    try {
      const existing = readProfile();
      const updated = { ...existing, ...profile };

      localStorage.setItem("artistProfile", JSON.stringify(updated));

      if (profile.name.trim()) {
        localStorage.setItem("artMentorName", profile.name.trim());
      }

      const settings = readSettings();

      localStorage.setItem(
        "artMentorSettings",
        JSON.stringify({
          ...settings,
          displayName: profile.name,
          artStyle: profile.artStyle,
          learningGoal: profile.goal,
        })
      );

      setSaved(true);
      setSaveError(false);

      window.dispatchEvent(new Event("artmentor-profile-updated"));
      window.dispatchEvent(new Event("art-mentor-data-changed"));
    } catch {
      setSaved(false);
      setSaveError(true);
    }
  }

  const initials = profile.name.trim()
    ? profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("")
    : "A";

  return (
    <div className="profile-page">
      <header className="profile-header">
        <span className="profile-eyebrow">YOUR CREATIVE IDENTITY</span>
        <h1>Your artist profile</h1>
        <p>
          Keep your name, preferred medium, and creative goals in one place.
        </p>
      </header>

      <div className="profile-grid">
        <aside className="profile-side-col">
          <section className="profile-card-banner" aria-label="Artist summary">
            <div className="profile-avatar-row">
              <div className="profile-avatar">{initials}</div>
              <span className="profile-sparkle" aria-hidden="true">
                ✦
              </span>
            </div>

            <span className="profile-eyebrow">ART MENTOR ARTIST</span>
            <h2>{profile.name.trim() || "Your name goes here"}</h2>
            <p className="profile-style-line">
              {profile.artStyle} · Learning at your own pace
            </p>

            <div className="profile-summary-meta">
              <div className="profile-meta-item">
                <small>Current Goal</small>
                <strong>{profile.goal}</strong>
              </div>
            </div>

            {profile.about.trim() && (
              <p className="profile-bio-preview">{profile.about.trim()}</p>
            )}
          </section>

          <nav className="profile-links-stack" aria-label="Related preferences">
            <Link to="/settings" className="profile-nav-card">
              <div className="profile-nav-left">
                <span className="profile-nav-icon">⚙</span>
                <span>
                  <strong>Settings</strong>
                  <small>Personalize your workspace</small>
                </span>
              </div>
              <span className="profile-nav-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>

            <Link to="/notifications" className="profile-nav-card">
              <div className="profile-nav-left">
                <span className="profile-nav-icon">✦</span>
                <span>
                  <strong>Notifications</strong>
                  <small>Manage your practice reminders</small>
                </span>
              </div>
              <span className="profile-nav-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          </nav>
        </aside>

        <form className="profile-form-card" onSubmit={save}>
          <div className="profile-form-head">
            <span className="profile-eyebrow">EDIT DETAILS</span>
            <h2>About your art journey</h2>
            <p>
              Updates sync across your studio top bar and learning preferences.
            </p>
          </div>

          <div className="profile-fields-grid">
            <label className="profile-field is-full">
              <span>Artist name</span>
              <input
                className="profile-input"
                value={profile.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="What should we call you?"
                maxLength={60}
              />
            </label>

            <label className="profile-field">
              <span>Preferred art style or materials</span>
              <select
                className="profile-select"
                value={profile.artStyle}
                onChange={(event) => update("artStyle", event.target.value)}
              >
                <option>Traditional art</option>
                <option>Sketching and drawing</option>
                <option>Watercolour</option>
                <option>Painting</option>
                <option>Mixed media</option>
                <option>Other materials</option>
              </select>
            </label>

            <label className="profile-field">
              <span>Current goal</span>
              <select
                className="profile-select"
                value={profile.goal}
                onChange={(event) => update("goal", event.target.value)}
              >
                <option>Improve my drawing skills</option>
                <option>Learn the fundamentals</option>
                <option>Improve shading and perspective</option>
                <option>Explore new art materials</option>
                <option>Develop my own artistic style</option>
                <option>Prepare artwork for competitions</option>
              </select>
            </label>

            <label className="profile-field is-full">
              <span>
                A little about your art journey <small>(optional)</small>
              </span>
              <textarea
                className="profile-textarea"
                value={profile.about}
                onChange={(event) => update("about", event.target.value)}
                placeholder="What do you enjoy making? What would you like to learn?"
                rows={4}
                maxLength={500}
              />
              <div className="profile-counter-row">
                <small>{profile.about.length}/500 characters</small>
              </div>
            </label>
          </div>

          <div className="profile-form-footer">
            <span
              className={`profile-status${saveError ? " is-error" : ""}`}
              role="status"
            >
              {saved
                ? "✓ Profile saved."
                : saveError
                  ? "Could not save your profile."
                  : ""}
            </span>

            <button className="profile-save-btn" type="submit">
              Save profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
