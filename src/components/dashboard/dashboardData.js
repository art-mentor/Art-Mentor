export const DASHBOARD_TOOL_PATHS = {
  guide: "/artwork-guide",
  compare: "/compare-my-drawing",
  review: "/artwork-review",
  learningPath: "/learning-path",
  dailyPractice: "/daily-practice",
  sketchbook: "/sketchbook",
  activity: "/activity",
};

export function getDashboardArtworkCategory(artwork) {
  const source = String(
    artwork?.type ||
    artwork?.category ||
    artwork?.source ||
    artwork?.tool ||
    ""
  ).toLowerCase();

  if (source.includes("guide")) return "guide";
  if (source.includes("compare")) return "compare";
  if (
    source.includes("review") ||
    source.includes("assessment") ||
    artwork?.analysis
  ) return "review";

  return "other";
}

export function getDashboardArtworkDate(artwork) {
  if (!artwork?.createdAt) return "Saved artwork";

  const date = new Date(artwork.createdAt);
  if (Number.isNaN(date.getTime())) return "Saved artwork";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}