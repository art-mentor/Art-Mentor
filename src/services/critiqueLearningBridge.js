
import { artMentorStore } from "./artMentorStore";
import { createPersonalizedPath } from "./personalization";

export function saveCritiqueAndUpdatePath(analysis, artwork = {}) {
  if (!analysis || typeof analysis !== "object") {
    throw new Error("A valid artwork analysis is required.");
  }

  if (analysis.isArtwork === false) {
    throw new Error(
      "This image was not identified as artwork. Please upload your artwork."
    );
  }

  const improvements = Array.isArray(analysis.improvements)
    ? analysis.improvements
        .filter(Boolean)
        .map((item) =>
          typeof item === "string"
            ? { area: item, observation: "", exercise: "" }
            : {
                area: String(item.area || "General practice"),
                observation: String(item.observation || ""),
                whyItMatters: String(item.whyItMatters || ""),
                exercise: String(item.exercise || ""),
              }
        )
    : [];

  const critique = {
    id: globalThis.crypto?.randomUUID?.() ?? `critique-${Date.now()}`,
    artworkTitle: artwork.title || "Artwork review",
    createdAt: new Date().toISOString(),
    artworkType: analysis.artworkType || "Unspecified",
    medium: analysis.medium || artwork.medium || "Unspecified",
    observations: Array.isArray(analysis.observations)
      ? analysis.observations
      : [],
    strengths: Array.isArray(analysis.strengths)
      ? analysis.strengths
      : [],
    improvements,
    overallThought: analysis.overallThought || "",
    nextMission: analysis.nextMission || null,
  };

  const savedArtwork = artwork.image
    ? artMentorStore.saveArtwork({
        ...artwork,
        analysis: critique,
      })
    : null;

  artMentorStore.saveReflection({
    artworkId: savedArtwork?.id || artwork.id || null,
    type: "ai-critique",
    critique,
  });

  const path = createPersonalizedPath({
    weaknesses: improvements.map((item) => item.area),
    improvements,
    summary: critique.overallThought,
  });

  return {
    critique,
    artwork: savedArtwork,
    learningPath: path,
  };
}
