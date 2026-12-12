
import "../styles/features.css";

const features = [
  {
    number: "01",
    symbol: "⌁",
    title: "Understand the fundamentals",
    description:
      "Explore shapes, proportions, shading, perspective, colour, and composition instead of guessing your way through them.",
    className: "feature-lavender",
    tag: "BUILD YOUR FOUNDATION",
  },
  {
    number: "02",
    symbol: "✳",
    title: "Get guidance that makes sense",
    description:
      "Work through your questions and artwork with guidance designed to help you understand what to practise next.",
    className: "feature-peach",
    tag: "LEARN WITH PURPOSE",
  },
  {
    number: "03",
    symbol: "↗",
    title: "Follow your own learning path",
    description:
      "Start where you are, focus on the skills you need, and move forward through manageable learning steps.",
    className: "feature-blue",
    tag: "GROW AT YOUR PACE",
  },
  {
    number: "04",
    symbol: "◌",
    title: "Make practice feel possible",
    description:
      "Turn an overwhelming goal into a small, meaningful practice session you can actually fit into your day.",
    className: "feature-cream",
    tag: "ONE STEP AT A TIME",
  },
];

export default function Features() {
  return (
    <section className="am-features section-shell" id="features">
      <div className="landing-section-heading features-heading">
        <span className="eyebrow">MORE THAN MAKING MARKS</span>
        <h2>
          Learn the art behind
          <br />
          <span>your artwork.</span>
        </h2>
        <p>
          Creativity is personal. Learning the fundamentals gives you more
          ways to express it.
        </p>
      </div>

      <div className="am-feature-grid">
        {features.map((feature) => (
          <article
            className={`am-feature-card ${feature.className}`}
            key={feature.number}
          >
            <div className="feature-card-top">
              <span className="feature-number">{feature.number}</span>
              <span className="feature-symbol" aria-hidden="true">
                {feature.symbol}
              </span>
            </div>

            <span className="feature-tag">{feature.tag}</span>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <div className="feature-card-line" />
          </article>
        ))}
      </div>

      <div className="features-bottom-note">
        <span aria-hidden="true">✦</span>
        <p>
          The goal isn't to make every artwork perfect. It's to help you
          understand your art a little better every time.
        </p>
      </div>
    </section>
  );
}
