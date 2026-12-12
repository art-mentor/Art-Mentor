import { useNavigate } from "react-router-dom";

const tools = [
  {
    eyebrow: "ARTWORK GUIDE",
    title: "Teach me how to draw this.",
    description: "Turn a reference into a structured, step-by-step drawing lesson.",
    action: "Create a drawing guide",
    path: "/artwork-guide",
    symbol: "✳",
    tone: "purple",
  },
  {
    eyebrow: "COMPARE MY DRAWING",
    title: "Help me see what to improve.",
    description: "Compare your drawing with a reference and identify useful corrections.",
    action: "Compare my drawing",
    path: "/compare-my-drawing",
    symbol: "◫",
    tone: "peach",
  },
  {
    eyebrow: "ARTWORK REVIEW",
    title: "Understand your current skills.",
    description: "Get feedback on your artwork and discover what to practise next.",
    action: "Review my artwork",
    path: "/artwork-review",
    symbol: "✎",
    tone: "lavender",
  },
];

export default function DashboardQuickLinks() {
  const navigate = useNavigate();

  return (
    <section className="dashboard-tools-section">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-label">YOUR ART TOOLS</p>
          <h2>What would you like to work on?</h2>
        </div>
        <p>Choose a tool and work directly with your art.</p>
      </div>

      <div className="dashboard-grid dashboard-tools-grid dashboard-quick-links">
        {tools.map((tool) => (
          <button
            type="button"
            className="dashboard-panel tool-panel dashboard-tool-button"
            key={tool.path}
            onClick={() => navigate(tool.path)}
          >
            <span className="tool-panel-top">
              <span className={`panel-icon panel-icon-${tool.tone}`} aria-hidden="true">
                {tool.symbol}
              </span>
              <span className="tool-panel-arrow" aria-hidden="true">↗</span>
            </span>

            <span className="dashboard-label">{tool.eyebrow}</span>
            <strong className="dashboard-tool-title">{tool.title}</strong>
            <span className="dashboard-tool-description">{tool.description}</span>
            <span className="dashboard-link-button">
              {tool.action} <span aria-hidden="true">→</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}