import { useEffect, useState } from "react";
import { getActivitySummary } from "../services/artMentorActivity";
import "../styles/feature-pages.css";

function formatDate(dateValue) {
  if (!dateValue) return "Recent activity";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Recent activity";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getActivityLabel(event) {
  const type = String(event.type || "").toLowerCase();

  if (type.includes("guide")) return "Artwork Guide";
  if (type.includes("compare")) return "Drawing comparison";
  if (type.includes("review") || type.includes("assessment")) return "Artwork review";
  if (type.includes("mission")) return "Daily practice";
  if (type.includes("upload")) return "Artwork upload";
  if (type.includes("reflection")) return "Artwork reflection";
  if (type.includes("quick-practice")) return "Quick practice";

  return event.title || event.skill || "Creative practice";
}

export default function ActivityOverview() {
  const [summary, setSummary] = useState(() => getActivitySummary());

  useEffect(() => {
    const refresh = () => setSummary(getActivitySummary());

    window.addEventListener("artmentor-activity-updated", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("artmentor-activity-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const recent = summary.events.slice(0, 12);

  return (
    <div className="feature-page">
      <header className="feature-heading">
        <span className="feature-eyebrow">YOUR PRACTICE</span>
        <h1>Activity Overview</h1>
        <p>
          See the work you've recorded and how your practice is developing.
        </p>
      </header>

      <div className="feature-stat-grid">
        <article className="feature-stat">
          <span className="feature-stat-label">Practice time</span>
          <strong className="feature-stat-value">{summary.totalMinutes}</strong>
          <span className="feature-stat-note">Minutes recorded</span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">Practice sessions</span>
          <strong className="feature-stat-value">{summary.totalSessions}</strong>
          <span className="feature-stat-note">Recorded activities</span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">Active days</span>
          <strong className="feature-stat-value">{summary.activeDays}</strong>
          <span className="feature-stat-note">Days with recorded activity</span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">XP earned</span>
          <strong className="feature-stat-value">{summary.totalXP}</strong>
          <span className="feature-stat-note">XP recorded in this tracker</span>
        </article>
      </div>

      <section className="feature-card">
        <div className="feature-card-heading">
          <div>
            <h2>Recent activity</h2>
            <p>Your latest recorded practice and learning actions.</p>
          </div>
        </div>

        {recent.length === 0 ? (
          <div className="feature-empty">
            <strong>Your activity story starts here.</strong>
            <p>
              Complete a lesson or record a practice session to see it appear here.
            </p>
          </div>
        ) : (
          <div className="feature-list">
            {recent.map((event) => (
              <div className="feature-list-row" key={event.id}>
                <span className="feature-list-icon" aria-hidden="true">
                  ✦
                </span>

                <div className="feature-list-main">
                  <strong>{getActivityLabel(event)}</strong>

                  <small>
                    {formatDate(event.timestamp || event.date)}
                    {" · "}
                    {Number(event.minutes) || 0} minutes
                    {" · "}
                    {Number(event.xp) || 0} XP
                  </small>

                  {event.skill && <small>{event.skill}</small>}
                </div>

                <span className="feature-stat-note">{event.type}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}