import { useEffect, useMemo, useState } from "react";
import { getActivitySummary } from "../services/artMentorActivity";
import { artMentorStore } from "../services/artMentorStore";
import "./subjectBreakdown.css";

function readMissionHistory() {
  try {
    const value = JSON.parse(
      localStorage.getItem("missionHistory") || "[]"
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function formatDate(value) {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function SubjectBreakdown() {
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const update = () => setRefresh((value) => value + 1);

    window.addEventListener("artmentor-activity-updated", update);
    window.addEventListener("art-mentor-data-changed", update);
    window.addEventListener("storage", update);

    return () => {
      window.removeEventListener("artmentor-activity-updated", update);
      window.removeEventListener("art-mentor-data-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  const summary = useMemo(
    () => getActivitySummary(),
    [refresh]
  );

  const missionHistory = useMemo(
    () => readMissionHistory(),
    [refresh]
  );

  const artworks = useMemo(
    () => artMentorStore.getArtworks(),
    [refresh]
  );

  const skills = Object.entries(summary.skills || {})
    .map(([name, data]) => ({
      name,
      minutes: Number(data.minutes || 0),
      sessions: Number(data.practiceSessions || 0),
      xp: Number(data.xp || 0),
    }))
    .sort((a, b) => b.minutes - a.minutes);

  const mostPractised = skills[0];

  const leastPractised = skills.length > 1
    ? skills[skills.length - 1]
    : null;

  const recommendations = [];

  if (missionHistory.length === 0) {
    recommendations.push(
      "Complete your first Daily Mission to begin building a record of your practice."
    );
  } else if (mostPractised) {
    recommendations.push(
      `You've recorded the most practice in ${mostPractised.name}. Keep exploring it through different exercises.`
    );
  }

  if (leastPractised && leastPractised.minutes === 0) {
    recommendations.push(
      `You haven't recorded practice in ${leastPractised.name} yet. You could explore it when it fits your goals.`
    );
  }

  if (artworks.length === 0) {
    recommendations.push(
      "Save an exercise or artwork to your Journal so you can revisit it later."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Keep recording your practice. Your insights become more useful as your learning history grows."
    );
  }

  const recentEvents = (summary.events || []).slice(0, 8);
  const maxSkillMinutes = Math.max(
    1,
    ...skills.map((item) => item.minutes)
  );

  return (
    <div className="insights-page">
      <header className="insights-header">
        <span className="insights-eyebrow">YOUR LEARNING RECORD</span>
        <h1>Progress & Insights</h1>
        <p>
          See what you've practised, which skills you've explored,
          and what you might like to work on next.
        </p>

        <div className="insights-stats-grid">
          <article className="insights-stat-tile">
            <span className="insights-stat-label">Practice time</span>
            <strong className="insights-stat-value">
              {summary.totalMinutes}
            </strong>
            <span className="insights-stat-note">Recorded minutes</span>
          </article>

          <article className="insights-stat-tile">
            <span className="insights-stat-label">Practice sessions</span>
            <strong className="insights-stat-value">
              {summary.totalSessions}
            </strong>
            <span className="insights-stat-note">Recorded sessions</span>
          </article>

          <article className="insights-stat-tile">
            <span className="insights-stat-label">Missions completed</span>
            <strong className="insights-stat-value">
              {missionHistory.length}
            </strong>
            <span className="insights-stat-note">Daily exercises</span>
          </article>

          <article className="insights-stat-tile">
            <span className="insights-stat-label">Journal entries</span>
            <strong className="insights-stat-value">
              {artworks.length}
            </strong>
            <span className="insights-stat-note">Saved artworks & practice</span>
          </article>
        </div>
      </header>

      <div className="insights-grid">
        <div className="insights-main-col">
          <section className="insights-panel">
            <div className="insights-panel-head">
              <span className="insights-eyebrow">SKILL BREAKDOWN</span>
              <h2>Skills you've practised</h2>
              <p>
                These records show where you've spent time—not grades or
                ability scores.
              </p>
            </div>

            {skills.length === 0 ? (
              <p className="insights-empty">
                Your skill record will appear here after you complete
                practice sessions that Art Mentor can record.
              </p>
            ) : (
              <div className="insights-skills-list">
                {skills.map((skill) => {
                  const width = Math.max(
                    4,
                    (skill.minutes / maxSkillMinutes) * 100
                  );

                  return (
                    <div className="insights-skill-item" key={skill.name}>
                      <div className="insights-skill-top">
                        <strong>{skill.name}</strong>
                        <span>
                          {skill.minutes} min · {skill.sessions}{" "}
                          {skill.sessions === 1 ? "session" : "sessions"}
                        </span>
                      </div>

                      <div
                        className="insights-bar-track"
                        role="progressbar"
                        aria-label={`${skill.name}: ${skill.minutes} minutes recorded`}
                        aria-valuemin={0}
                        aria-valuemax={maxSkillMinutes}
                        aria-valuenow={skill.minutes}
                      >
                        <span
                          className="insights-bar-fill"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="insights-panel">
            <div className="insights-panel-head">
              <span className="insights-eyebrow">ACTIVITY LOG</span>
              <h2>Recent practice</h2>
              <p>Your latest recorded learning activity.</p>
            </div>

            {recentEvents.length === 0 ? (
              <p className="insights-empty">
                Nothing has been recorded yet. Your completed missions and
                other supported practice sessions will appear here.
              </p>
            ) : (
              <ul className="insights-activity-list">
                {recentEvents.map((event) => (
                  <li className="insights-activity-row" key={event.id}>
                    <div>
                      <strong>
                        {event.title || event.skill || "Practice session"}
                      </strong>
                      <small>
                        {event.skill || "Art practice"} ·{" "}
                        {formatDate(event.timestamp || event.date)}
                      </small>
                    </div>

                    <span className="insights-activity-badge">
                      {event.minutes || 0} min
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="insights-side-col">
          <section className="insights-panel">
            <div className="insights-panel-head">
              <span className="insights-eyebrow">NEXT STEPS</span>
              <h2>What your practice suggests</h2>
              <p>
                Gentle suggestions based on the activity Art Mentor has
                actually recorded.
              </p>
            </div>

            <ul className="insights-rec-list">
              {recommendations.map((recommendation, index) => (
                <li className="insights-rec-item" key={index}>
                  <span className="insights-rec-mark" aria-hidden="true">
                    ✦
                  </span>
                  <span>{recommendation}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
