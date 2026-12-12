
import "../styles/features.css";

const features = [
  {
    number: "01",
    icon: "◎",
    title: "A path shaped around you",
    description:
      "Explore lessons and practice ideas that connect with your interests and the skills you want to develop.",
    style: "lilac",
  },
  {
    number: "02",
    icon: "✳",
    title: "Understand your artwork",
    description:
      "Build your understanding of proportions, shapes, shading, perspective, colour, and composition.",
    style: "peach",
  },
  {
    number: "03",
    icon: "↗",
    title: "Keep making progress",
    description:
      "Turn a big creative goal into smaller practice sessions and meaningful next steps.",
    style: "blue",
  },
];

export default function Features() {
  return (
    <section className="features section-wrap" id="features">
      <div className="features-heading">
        <p className="section-tag">A more thoughtful way to learn</p>
        <h2>
          Your art journey,
          <span> guided by curiosity.</span>
        </h2>
        <p className="features-intro">
          Learn at your own pace, strengthen the fundamentals, and discover
          what you want to create next.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <article
            className={`feature-card feature-card-${feature.style}`}
            key={feature.number}
          >
            <div className="feature-card-top">
              <span className="feature-icon" aria-hidden="true">
                {feature.icon}
              </span>
              <span className="feature-number">{feature.number}</span>
            </div>

            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <span className="feature-card-accent" aria-hidden="true" />
          </article>
        ))}
      </div>
    </section>
  );
}
