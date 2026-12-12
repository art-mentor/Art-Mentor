import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const filters = [
  { label: "All work", value: "all" },
  { label: "Guides", value: "guide" },
  { label: "Comparisons", value: "compare" },
  { label: "Reviews", value: "review" },
  { label: "Other", value: "other" },
];

function getCategory(artwork) {
  const source = String(
    artwork.type || artwork.category || artwork.source || artwork.tool || ""
  ).toLowerCase();

  if (source.includes("guide")) return "guide";
  if (source.includes("compare")) return "compare";
  if (source.includes("review") || source.includes("assessment") || artwork.analysis) return "review";
  return "other";
}

function getCategoryLabel(category) {
  if (category === "guide") return "Guide";
  if (category === "compare") return "Comparison";
  if (category === "review") return "Review";
  return "Artwork";
}

export default function DashboardRecentWork({ artworks = [] }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    const sorted = [...artworks].sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return sorted.filter((artwork) => {
      return filter === "all" || getCategory(artwork) === filter;
    }).slice(0, 6);
  }, [artworks, filter]);

  return (
    <section className="dashboard-recent-work">
      <div className="dashboard-section-heading dashboard-recent-heading">
        <div>
          <p className="dashboard-label">YOUR SKETCHBOOK</p>
          <h2>Recent studies</h2>
          <p className="dashboard-recent-subtitle">
            Revisit the artwork and learning records you've saved.
          </p>
        </div>
        <button type="button" className="dashboard-view-all" onClick={() => navigate("/sketchbook")}>
          Open sketchbook <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="dashboard-work-filters" aria-label="Filter saved work">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            className={filter === item.value ? "dashboard-work-filter active" : "dashboard-work-filter"}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="dashboard-work-empty">
          <span aria-hidden="true">✎</span>
          <div>
            <strong>{artworks.length ? "Nothing in this filter yet." : "Your recent studies will live here."}</strong>
            <p>
              {artworks.length
                ? "Try another category to see your saved work."
                : "Save artwork in your sketchbook to see its preview here."}
            </p>
          </div>
          <button type="button" onClick={() => navigate("/sketchbook")}>
            Open sketchbook
          </button>
        </div>
      ) : (
        <div className="dashboard-work-grid">
          {filtered.map((artwork) => {
            const category = getCategory(artwork);

            return (
              <article className="dashboard-work-card" key={artwork.id}>
                {artwork.image ? (
                  <img
                    src={artwork.image}
                    alt={artwork.title || "Saved artwork"}
                    loading="lazy"
                  />
                ) : (
                  <div className="dashboard-work-placeholder">Artwork preview unavailable</div>
                )}
                <div className="dashboard-work-card-copy">
                  <span>{getCategoryLabel(category)}</span>
                  <strong>{artwork.title || "Untitled artwork"}</strong>
                  <small>
                    {artwork.createdAt
                      ? new Date(artwork.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Saved artwork"}
                  </small>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}