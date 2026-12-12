import { useNavigate } from "react-router-dom";
import "../styles/howToUse.css";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Set your pace",
    text: "Pick a realistic daily time and weekly rhythm in My Learning Journey.",
  },
  {
    step: "02",
    title: "Draw with structure",
    text: "Use Daily Mission for quick habit reps or Artwork Guide to break down a reference.",
  },
  {
    step: "03",
    title: "Spot blind spots",
    text: "Upload your sketch to Compare My Drawing to catch proportion and value shifts early.",
  },
];

const FEATURE_GUIDES = [
  {
    badge: "Roadmap & Routine",
    title: "My Learning Journey",
    whenToUse: "When you want structure, direction, or a realistic practice schedule.",
    ctaLabel: "Open Learning Journey",
    to: "/art-path",
    steps: [
      "Check your current stage across the 5 core drawing fundamentals.",
      "Choose your daily minutes and practice days per week.",
      "Save your routine so your weekly target stays visible.",
    ],
  },
  {
    badge: "Daily Habit",
    title: "Daily Mission",
    whenToUse: "When you have 5–20 minutes and want a focused exercise without overthinking.",
    ctaLabel: "Start Daily Mission",
    to: "/mission",
    steps: [
      "Open today's guided prompt tailored to your current stage.",
      "Sketch loosely first and focus on the prompt's main skill.",
      "Mark it complete to build steady momentum over time.",
    ],
  },
  {
    badge: "Step-by-Step Breakdown",
    title: "Artwork Guide",
    whenToUse: "Before starting a drawing from a photo, character, or study reference.",
    ctaLabel: "Open Artwork Guide",
    to: "/artwork-guide",
    steps: [
      "Upload a clear reference image (JPG, PNG, or WEBP).",
      "Follow the construction steps from big shapes and angles to finer details.",
      "Use step checkpoints to verify proportions before moving on.",
    ],
  },
  {
    badge: "Side-by-Side Critique",
    title: "Compare My Drawing",
    whenToUse: "After a sketch feels slightly 'off' and you want objective feedback.",
    ctaLabel: "Compare a Drawing",
    to: "/compare-my-drawing",
    steps: [
      "Upload your reference image and your drawing attempt.",
      "Pick a focus (Proportions, Values & shading, or Overall review).",
      "Use Side by side or Ghost overlay to inspect alignment, then save new versions as you improve.",
    ],
  },
  {
    badge: "Reflection & Archive",
    title: "Artwork Journal & Insights",
    whenToUse: "When you want to reflect on what felt tricky or review your progress over time.",
    ctaLabel: "Open Artwork Journal",
    to: "/artwork-journal",
    steps: [
      "Log reflections on what went well and what felt challenging.",
      "Revisit past notes to see patterns in your growth.",
      "Check Progress & Insights to keep your practice balanced.",
    ],
  },
];

const STUDIO_TIPS = [
  "Take flat, evenly lit photos of traditional sketches so shadows from your phone or lamp don't confuse value checks.",
  "Block in big proportions and main angles lightly first—fixing a tilt early saves heavy erasing later.",
  "Use Sketchling (the floating studio buddy) anytime you get stuck on a step or want a quick explanation.",
];

export default function HowToUse() {
  const navigate = useNavigate();

  return (
    <div className="htu-page">
      <header className="htu-hero">
        <span className="htu-eyebrow">STUDIO GUIDE</span>
        <h1>How to use <span>Art Mentor</span></h1>
        <p>
          Every tool in the studio has a specific job. Use this quick guide to
          pick the right feature for what you are working on right now.
        </p>

        <div className="htu-workflow-grid">
          {WORKFLOW_STEPS.map((item) => (
            <div className="htu-workflow-card" key={item.step}>
              <span className="htu-workflow-num">{item.step}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </header>

      <section className="htu-section" aria-label="Feature guides">
        <div className="htu-section-head">
          <span className="htu-eyebrow">TOOLS & WORKFLOWS</span>
          <h2>What each feature does best</h2>
        </div>

        <div className="htu-cards-grid">
          {FEATURE_GUIDES.map((guide) => (
            <article className="htu-feature-card" key={guide.title}>
              <div className="htu-card-top">
                <span className="htu-pill">{guide.badge}</span>
                <h3>{guide.title}</h3>
                <p className="htu-when">{guide.whenToUse}</p>
              </div>

              <ol className="htu-steps-list">
                {guide.steps.map((stepText, idx) => (
                  <li key={idx}>{stepText}</li>
                ))}
              </ol>

              <button
                type="button"
                className="htu-action-btn"
                onClick={() => navigate(guide.to)}
              >
                {guide.ctaLabel} →
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="htu-tips-box" aria-label="Tips for best results">
        <div>
          <span className="htu-eyebrow">GOOD HABITS</span>
          <h2>Quick tips for better feedback</h2>
        </div>
        <ul className="htu-tips-list">
          {STUDIO_TIPS.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
