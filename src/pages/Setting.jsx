import { useEffect, useState } from "react";
import "./setting.css";

const STORAGE_KEY = "artMentorSettings";

const DEFAULT_SETTINGS = {
  displayName: "",
  artStyle: "Traditional art",
  learningGoal: "Improve my drawing skills",
  reminders: true,
};

export default function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const savedSettings = stored ? JSON.parse(stored) : {};
      const artistName = localStorage.getItem("artMentorName") || "";

      setSettings({
        ...DEFAULT_SETTINGS,
        ...savedSettings,
        displayName:
          savedSettings.displayName ?? artistName,
      });
    } catch (error) {
      console.error("Could not load Art Mentor settings:", error);
      setSettings({
        ...DEFAULT_SETTINGS,
        displayName: localStorage.getItem("artMentorName") || "",
      });
    }
  }, []);

  function updateSetting(key, value) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  function saveSettings(event) {
    event.preventDefault();

    const cleanedSettings = {
      ...settings,
      displayName: settings.displayName.trim(),
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cleanedSettings)
      );

      if (cleanedSettings.displayName) {
        localStorage.setItem(
          "artMentorName",
          cleanedSettings.displayName
        );
      }

      setSettings(cleanedSettings);
      setSaved(true);
    } catch (error) {
      console.error("Could not save Art Mentor settings:", error);
      setSaved(false);
      window.alert(
        "Your settings could not be saved. Please try again."
      );
    }
  }

  return (
    <main className="settings-page">
      <header className="settings-heading">
        <span className="settings-eyebrow">
          YOUR CREATIVE SPACE
        </span>

        <h1>Settings</h1>

        <p>
          Make Art Mentor feel more like your own studio.
        </p>
      </header>

      <form className="settings-card" onSubmit={saveSettings}>
        <section className="settings-section">
          <div className="settings-section-icon" aria-hidden="true">
            ✦
          </div>

          <div className="settings-section-heading">
            <h2>Artist profile</h2>
            <p>How you'd like to appear in your workspace.</p>
          </div>
        </section>

        <label className="settings-field">
          <span>Display name</span>

          <input
            type="text"
            value={settings.displayName}
            onChange={(event) =>
              updateSetting("displayName", event.target.value)
            }
            placeholder="What should we call you?"
            maxLength={60}
            autoComplete="name"
          />
        </label>

        <div className="settings-divider" />

        <section className="settings-section">
          <div className="settings-section-icon" aria-hidden="true">
            🎨
          </div>

          <div className="settings-section-heading">
            <h2>Learning preferences</h2>
            <p>Choose what you want to work on.</p>
          </div>
        </section>

        <label className="settings-field">
          <span>Preferred art style</span>

          <select
            value={settings.artStyle}
            onChange={(event) =>
              updateSetting("artStyle", event.target.value)
            }
          >
            <option>Traditional art</option>
            <option>Watercolour</option>
            <option>Sketching and drawing</option>
            <option>Painting</option>
            <option>Mixed media</option>
            <option>Digital art</option>
          </select>
        </label>

        <label className="settings-field">
          <span>Current learning goal</span>

          <select
            value={settings.learningGoal}
            onChange={(event) =>
              updateSetting("learningGoal", event.target.value)
            }
          >
            <option>Improve my drawing skills</option>
            <option>Learn the fundamentals</option>
            <option>Improve shading and perspective</option>
            <option>Explore new art materials</option>
            <option>Develop my own artistic style</option>
            <option>Prepare artwork for competitions</option>
          </select>
        </label>

        <div className="settings-divider" />

        <section className="settings-reminders">
          <div>
            <h2>Learning reminders</h2>
            <p>
              Choose whether you'd like reminders inside the app.
            </p>
            <p className="settings-note">
              This preference is saved locally; it does not schedule
              device notifications.
            </p>
          </div>

          <button
            type="button"
            className={`settings-toggle ${
              settings.reminders ? "settings-toggle-on" : ""
            }`}
            role="switch"
            aria-checked={settings.reminders}
            aria-label="Learning reminders"
            onClick={() =>
              updateSetting("reminders", !settings.reminders)
            }
          >
            <span />
          </button>
        </section>

        <footer className="settings-footer">
          <span className="settings-save-message" aria-live="polite">
            {saved ? "Your settings have been saved." : ""}
          </span>

          <button className="settings-save-button" type="submit">
            Save changes <span aria-hidden="true">→</span>
          </button>
        </footer>
      </form>
    </main>
  );
}