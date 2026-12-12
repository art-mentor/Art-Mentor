import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/feature-pages.css";

const KEY = "artMentorPlan";

const defaults = {
  goal: "Improve my drawing skills",
  minutesPerDay: 20,
  daysPerWeek: 5,
  focus: "Drawing fundamentals",
};

function readPlan() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem(KEY) || "{}"),
    };
  } catch {
    return defaults;
  }
}

export default function Plan() {
  const [plan, setPlan] = useState(readPlan);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPlan(readPlan());
  }, []);

  function update(key, value) {
    setPlan((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function save(event) {
    event.preventDefault();

    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  const weeklyMinutes =
    Number(plan.minutesPerDay) * Number(plan.daysPerWeek);

  return (
    <div className="feature-page">
      <header className="feature-heading">
        <span className="feature-eyebrow">YOUR PERSONAL ART ROUTINE</span>
        <h1>Your Plan</h1>
        <p>Choose a realistic practice routine that fits your life.</p>
      </header>

      <section className="feature-stat-grid">
        <article className="feature-stat">
          <span className="feature-stat-label">Daily target</span>
          <strong className="feature-stat-value">
            {plan.minutesPerDay} min
          </strong>
          <span className="feature-stat-note">Planned practice time</span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">Weekly target</span>
          <strong className="feature-stat-value">
            {weeklyMinutes} min
          </strong>
          <span className="feature-stat-note">
            Based on your selected routine
          </span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">Practice days</span>
          <strong className="feature-stat-value">{plan.daysPerWeek}</strong>
          <span className="feature-stat-note">Days per week</span>
        </article>

        <article className="feature-stat">
          <span className="feature-stat-label">Plan status</span>
          <strong className="feature-stat-value">Personal</strong>
          <span className="feature-stat-note">
            Your own chosen targets
          </span>
        </article>
      </section>

      <form className="feature-card" onSubmit={save}>
        <div className="feature-card-heading">
          <div>
            <h2>Customize your plan</h2>
            <p>
              These are your targets, not a claim that you've completed them.
            </p>
          </div>
        </div>

        <label className="feature-field">
          <span>What would you like to improve?</span>
          <select
            value={plan.goal}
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

        <label className="feature-field">
          <span>Primary focus</span>
          <select
            value={plan.focus}
            onChange={(event) => update("focus", event.target.value)}
          >
            <option>Drawing fundamentals</option>
            <option>Shapes and proportions</option>
            <option>Shading and light</option>
            <option>Perspective</option>
            <option>Colour theory</option>
            <option>Composition</option>
            <option>Mixed media</option>
          </select>
        </label>

        <label className="feature-field">
          <span>Daily practice target</span>
          <select
            value={plan.minutesPerDay}
            onChange={(event) =>
              update("minutesPerDay", Number(event.target.value))
            }
          >
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={20}>20 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes</option>
          </select>
        </label>

        <label className="feature-field">
          <span>Practice days each week</span>
          <select
            value={plan.daysPerWeek}
            onChange={(event) =>
              update("daysPerWeek", Number(event.target.value))
            }
          >
            <option value={2}>2 days</option>
            <option value={3}>3 days</option>
            <option value={4}>4 days</option>
            <option value={5}>5 days</option>
            <option value={6}>6 days</option>
            <option value={7}>7 days</option>
          </select>
        </label>

        <div className="feature-form-footer">
          <span className="feature-save-status" role="status">
            {saved ? "Plan saved." : ""}
          </span>

          <button type="submit" className="feature-primary-button">
            Save my plan
          </button>
        </div>
      </form>

      <section className="feature-link-grid">
        <Link to="/daily-practice" className="feature-link-card">
          <span className="feature-link-icon">✦</span>
          <span>
            <strong>Daily Practice</strong>
            <small>Continue with your practice</small>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>

        <Link to="/activity" className="feature-link-card">
          <span className="feature-link-icon">⌁</span>
          <span>
            <strong>Activity Overview</strong>
            <small>Review your recorded progress</small>
          </span>
          <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </div>
  );
}