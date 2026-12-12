
import { Link } from "react-router-dom";
import "../styles/howItWorks.css";

const steps = [
  {
    number: "01",
    title: "Start with where you are",
    description:
      "Tell Art Mentor about your interests and experience. You don't need to know all the right words or have a perfect portfolio.",
    symbol: "◌",
    label: "YOUR STARTING POINT",
  },
  {
    number: "02",
    title: "Choose something to work on",
    description:
      "Build your foundation, explore a specific skill, or spend time understanding an artwork you're working on.",
    symbol: "✎",
    label: "YOUR PRACTICE",
  },
  {
    number: "03",
    title: "Learn, practise, reflect",
    description:
      "Use guided steps to practise with intention, notice what is changing, and decide what you want to explore next.",
    symbol: "✳",
    label: "YOUR PROGRESS",
  },
];

export default function HowItWorks() {
  return (
    <section className="am-how section-shell" id="how-it-works">
      <div className="how-intro">
        <div className="landing-section-heading">
          <span className="eyebrow">A GENTLER WAY TO LEARN</span>
          <h2>
            You don't need
            <br />
            <span>the whole plan.</span>
          </h2>
          <p>
            You only need a good next step. Art Mentor helps make that step
            easier to find.
          </p>
        </div>

        <Link className="how-text-link" to="/signup">
          Find your first step <span aria-hidden="true">↗</span>
        </Link>
      </div>

      <div className="am-steps">
        {steps.map((step, index) => (
          <article className="am-step" key={step.number}>
            <div className="step-visual">
              <span className="step-index">{step.number}</span>
              <span className={`step-illustration step-art-${index + 1}`}>
                {step.symbol}
              </span>
              <span className="step-label">{step.label}</span>
            </div>

            <div className="step-copy">
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
