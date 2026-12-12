import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/artPath.css";

const DEFAULT_PLAN = {
  goal: "Improve my drawing skills",
  focus: "Drawing fundamentals",
  minutesPerDay: 20,
  daysPerWeek: 4,
};

const MINUTE_OPTIONS = [5, 10, 15, 20, 30, 45, 60];
const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

const STAGES = [
  {
    title: "Hand Control and Observation",
    description:
      "Build confidence with lines, shapes, movement and careful looking.",
    skills: ["Hand control", "Linework", "Observation"],
  },
  {
    title: "Shape and Construction",
    description:
      "Understand how complex subjects can be built from simple forms.",
    skills: ["Shapes", "Form", "Construction"],
  },
  {
    title: "Proportion and Perspective",
    description:
      "Study size, placement, angles and how forms sit in space.",
    skills: ["Proportions", "Measurement", "Perspective"],
  },
  {
    title: "Light, Shadow and Value",
    description:
      "Develop tonal control and understand how light describes form.",
    skills: ["Shading", "Values", "Edges"],
  },
  {
    title: "Apply Your Skills",
    description:
      "Bring your practice together in a more complete artwork.",
    skills: ["Composition", "Observation", "Personal expression"],
  },
];

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function ArtPath() {
  const navigate = useNavigate();

  const [plan, setPlan] = useState(() => ({
    ...DEFAULT_PLAN,
    ...readJSON("artMentorPlan", {}),
  }));

  const [saved, setSaved] = useState(false);

  const progress = useMemo(
    () => readJSON("artMentorProgress", {}),
    []
  );

  const completed = Math.max(
    0,
    Number(progress.completedMissions || 0)
  );

  const completedLessons = readJSON(
    "artMentorCompletedLessons",
    []
  );

  const totalCompleted =
    completed +
    (Array.isArray(completedLessons) ? completedLessons.length : 0);

  const currentStageIndex = Math.min(
    Math.floor(totalCompleted / 3),
    STAGES.length - 1
  );

  const currentStage = STAGES[currentStageIndex];
  const weeklyMinutes =
    Number(plan.minutesPerDay) * Number(plan.daysPerWeek);

  useEffect(() => {
    const refresh = () => {
      setPlan({
        ...DEFAULT_PLAN,
        ...readJSON("artMentorPlan", {}),
      });
    };

    window.addEventListener("storage", refresh);
    window.addEventListener("art-mentor-data-changed", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("art-mentor-data-changed", refresh);
    };
  }, []);

  function updatePlan(key, value) {
    setPlan((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  function savePlan(event) {
    event.preventDefault();

    localStorage.setItem(
      "artMentorPlan",
      JSON.stringify({
        ...plan,
        updatedAt: new Date().toISOString(),
      })
    );

    setSaved(true);
    window.dispatchEvent(new Event("art-mentor-data-changed"));
  }

  return (
    <div className="journey-page">
      {/* TOP STUDIO BANNER */}
      <header className="journey-hero">
        <div className="journey-hero-copy">
          <span className="journey-eyebrow">
            YOUR PERSONAL ART LEARNING JOURNEY
          </span>
          <h1>My Learning Journey</h1>
          <p>
            Follow a clear, step-by-step roadmap while tailoring a daily
            practice rhythm that actually fits your week.
          </p>
        </div>

        <div className="journey-metrics">
          <div className="journey-metric-tile">
            <span>Missions Done</span>
            <strong>{completed}</strong>
            <small>{totalCompleted} total steps</small>
          </div>

          <div className="journey-metric-tile">
            <span>Current Stage</span>
            <strong>
              {currentStageIndex + 1} / {STAGES.length}
            </strong>
            <small>In progress</small>
          </div>

          <div className="journey-metric-tile">
            <span>Weekly Pace</span>
            <strong>{weeklyMinutes}m</strong>
            <small>
              {plan.daysPerWeek}d × {plan.minutesPerDay}m
            </small>
          </div>
        </div>
      </header>

      {/* TWO-COLUMN WORKBENCH */}
      <div className="journey-workbench">
        {/* LEFT COLUMN: CURRICULUM TIMELINE */}
        <section className="journey-roadmap-card">
          <div className="journey-section-top">
            <div>
              <span className="journey-eyebrow">YOUR ROADMAP</span>
              <h2>What you'll learn</h2>
              <p>
                Each stage builds on the previous one. Revisit earlier
                foundations anytime you need a refresher.
              </p>
            </div>
            <span className="journey-progress-pill">
              Stage {currentStageIndex + 1} Active
            </span>
          </div>

          <ol className="journey-timeline">
            {STAGES.map((stage, index) => {
              const isComplete = index < currentStageIndex;
              const isCurrent = index === currentStageIndex;

              return (
                <li
                  key={stage.title}
                  className={`journey-stage${isCurrent ? " is-current" : ""}${isComplete ? " is-complete" : ""}`}
                >
                  <span className="journey-stage-badge">
                    {isComplete ? "✓" : String(index + 1).padStart(2, "0")}
                  </span>

                  <div>
                    <div className="journey-stage-head">
                      <h3>{stage.title}</h3>
                      <span className="journey-state-tag">
                        {isComplete
                          ? "Completed"
                          : isCurrent
                            ? "Current Stage"
                            : "Up Next"}
                      </span>
                    </div>

                    <p className="journey-stage-desc">
                      {stage.description}
                    </p>

                    <div className="journey-skill-chips">
                      {stage.skills.map((skill) => (
                        <span className="journey-skill-chip" key={skill}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="journey-cta-bar">
            <p>
              <strong>Up next: {currentStage.title}</strong>
              Practice your active focus with a guided studio exercise.
            </p>

            <button
              type="button"
              className="journey-primary-btn"
              onClick={() => navigate("/mission")}
            >
              Go to Today's Mission →
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: PERSONAL ROUTINE PLANNER */}
        <form className="journey-planner-card" onSubmit={savePlan}>
          <div className="journey-planner-header">
            <span className="journey-eyebrow">YOUR PERSONAL ROUTINE</span>
            <h2>Make this journey yours</h2>
            <p>
              Pick a realistic pace. Adjust it anytime your schedule shifts.
            </p>
          </div>

          <label className="journey-field">
            <span className="journey-field-label">
              <span>Main goal</span>
            </span>
            <select
              className="journey-select"
              value={plan.goal}
              onChange={(event) =>
                updatePlan("goal", event.target.value)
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

          <label className="journey-field">
            <span className="journey-field-label">
              <span>Primary focus</span>
            </span>
            <select
              className="journey-select"
              value={plan.focus}
              onChange={(event) =>
                updatePlan("focus", event.target.value)
              }
            >
              <option>Drawing fundamentals</option>
              <option>Hand control</option>
              <option>Observation</option>
              <option>Linework</option>
              <option>Shapes and proportions</option>
              <option>Shading and light</option>
              <option>Perspective</option>
              <option>Brush control</option>
              <option>Colour theory</option>
            </select>
          </label>

          <div className="journey-field">
            <div className="journey-field-label">
              <span>Daily session length</span>
              <span>{plan.minutesPerDay} min</span>
            </div>
            <div className="journey-pill-grid">
              {MINUTE_OPTIONS.map((mins) => (
                <button
                  type="button"
                  key={mins}
                  className={`journey-choice-pill${Number(plan.minutesPerDay) === mins ? " is-selected" : ""}`}
                  onClick={() => updatePlan("minutesPerDay", mins)}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="journey-field">
            <div className="journey-field-label">
              <span>Practice days per week</span>
              <span>
                {plan.daysPerWeek} {plan.daysPerWeek === 1 ? "day" : "days"}
              </span>
            </div>
            <div className="journey-days-grid">
              {DAY_OPTIONS.map((days) => (
                <button
                  type="button"
                  key={days}
                  className={`journey-choice-pill${Number(plan.daysPerWeek) === days ? " is-selected" : ""}`}
                  onClick={() => updatePlan("daysPerWeek", days)}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>

          <div className="journey-pace-summary">
            <span>Weekly studio commitment</span>
            <strong>{weeklyMinutes} mins / week</strong>
          </div>

          <button type="submit" className="journey-primary-btn">
            Save my learning journey
          </button>

          <div className="journey-save-note" role="status">
            {saved ? "✓ Your learning routine has been saved." : ""}
          </div>
        </form>
      </div>
    </div>
  );
}
