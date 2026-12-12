import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/feature-pages.css";

const DEFAULT_PREFERENCES = {
  dailyReminder: true,
  missionUpdates: true,
  weeklySummary: false,
};

function readPreferences() {
  try {
    const saved = localStorage.getItem("artMentorNotifications");
    return saved
      ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) }
      : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export default function Notifications() {
  const navigate = useNavigate();
  const [preferences, setPreferences] = useState(readPreferences);
  const [saved, setSaved] = useState(true);

  function updatePreference(key, checked) {
    const updated = { ...preferences, [key]: checked };
    setPreferences(updated);
    setSaved(false);

    try {
      localStorage.setItem("artMentorNotifications", JSON.stringify(updated));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  const options = [
    {
      key: "dailyReminder",
      title: "Daily practice reminder",
      description: "A gentle reminder to make time for your art.",
    },
    {
      key: "missionUpdates",
      title: "Mission updates",
      description: "Keep track of your learning missions and progress.",
    },
    {
      key: "weeklySummary",
      title: "Weekly progress summary",
      description: "Review your practice and learning activity each week.",
    },
  ];

  return (
    <main className="feature-page">
      <header className="feature-page-header">
        <div>
          <p className="feature-eyebrow">YOUR PREFERENCES</p>
          <h1>Notifications</h1>
          <p>Choose the reminders and updates you want to keep track of.</p>
        </div>

        <button
          type="button"
          className="feature-secondary-button"
          onClick={() => navigate("/dashboard")}
        >
          Back to studio
        </button>
      </header>

      <section className="feature-card">
        <div className="feature-section-heading">
          <div>
            <h2>Notification preferences</h2>
            <p>Change these options whenever you like.</p>
          </div>
        </div>

        <div className="notification-options">
          {options.map((option) => (
            <label className="notification-option" key={option.key}>
              <span className="notification-option-copy">
                <strong>{option.title}</strong>
                <span>{option.description}</span>
              </span>

              <input
                type="checkbox"
                checked={Boolean(preferences[option.key])}
                onChange={(event) =>
                  updatePreference(option.key, event.target.checked)
                }
              />
            </label>
          ))}
        </div>

        <p className="feature-footnote" role="status">
          {saved ? "Your preferences are saved in this browser." : "Could not save your preferences. Check browser storage."}
        </p>

        <p className="feature-footnote">
          These settings store your preferences. Actual push or email
          notifications require a notification service to be configured.
        </p>
      </section>
    </main>
  );
}