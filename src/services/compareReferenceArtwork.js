
import { MENTOR_API_URL } from "./apiConfig";

const API_URL = MENTOR_API_URL;
const MAX_ANALYSIS_SIDE = 1440;
const WEBP_QUALITY = 0.86;

function getMimeType(dataUrl) {
  if (dataUrl.startsWith("data:image/png")) return "image/png";
  if (dataUrl.startsWith("data:image/webp")) return "image/webp";
  return "image/jpeg";
}

function getArtistContext() {
  const read = (key, fallback = {}) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  };

  return {
    name: localStorage.getItem("artMentorName") || "Artist",
    startingLevel:
      localStorage.getItem("artMentorStartingLevel") || "beginner",
    progress: read("artMentorProgress", {}),
  };
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("An uploaded image could not be prepared."));

    image.src = dataUrl;
  });
}

async function prepareImageForAnalysis(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) {
    throw new Error(
      "One of your uploaded images is invalid. Please upload it again."
    );
  }

  try {
    const image = await loadImage(dataUrl);

    const longestSide = Math.max(
      image.naturalWidth,
      image.naturalHeight
    );

    if (
      longestSide <= MAX_ANALYSIS_SIDE &&
      dataUrl.length < 1_500_000
    ) {
      return dataUrl;
    }

    const scale = Math.min(1, MAX_ANALYSIS_SIDE / longestSide);

    const canvas = document.createElement("canvas");

    canvas.width = Math.max(
      1,
      Math.round(image.naturalWidth * scale)
    );

    canvas.height = Math.max(
      1,
      Math.round(image.naturalHeight * scale)
    );

    const context = canvas.getContext("2d");

    if (!context) return dataUrl;

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const compressed = canvas.toDataURL(
      "image/webp",
      WEBP_QUALITY
    );

    return compressed.startsWith("data:image/webp")
      ? compressed
      : dataUrl;
  } catch {
    return dataUrl;
  }
}

async function toImagePayload(dataUrl) {
  const prepared = await prepareImageForAnalysis(dataUrl);

  return {
    data: prepared,
    mimeType: getMimeType(prepared),
  };
}

export async function compareReferenceArtwork(
  referenceImage,
  drawingImage,
  comparisonContext = {}
) {
  if (!referenceImage || !drawingImage) {
    throw new Error(
      "Please upload both the reference and your drawing."
    );
  }

  const [original, completed, previous] = await Promise.all([
    toImagePayload(referenceImage),
    toImagePayload(drawingImage),
    comparisonContext.previousDrawing
      ? toImagePayload(comparisonContext.previousDrawing)
      : Promise.resolve(null),
  ]);

  let response;

  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mode: "referenceCompare",
        images: {
          original,
          completed,
          ...(previous ? { previous } : {}),
        },
        context: {
          ...getArtistContext(),
          primaryFocus:
            comparisonContext.primaryFocus || "overall",
          drawingStyle: comparisonContext.drawingStyle || "",
          additionalNotes:
            comparisonContext.additionalNotes || "",
          previousVersionNumber:
            comparisonContext.previousVersionNumber || null,
          previousReview:
            comparisonContext.previousReview || null,
          page: "compare-my-drawing",
        },
      }),
    });
  } catch {
    throw new Error(
      "Cannot connect to Art Mentor. Please check that the API server is running."
    );
  }

  const responseText = await response.text();

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data.error || "The comparison could not be completed."
    );
  }

  const review = data.review;

  if (
    !review ||
    typeof review.summary !== "string" ||
    !Array.isArray(review.priorities)
  ) {
    throw new Error(
      "Art Mentor returned an incomplete comparison. Please try again."
    );
  }

  return {
    summary: review.summary,

    strengths: Array.isArray(review.strengths)
      ? review.strengths
      : [],

    priorities: review.priorities,

    why: typeof review.why === "string" ? review.why : "",

    nextSteps: Array.isArray(review.nextSteps)
      ? review.nextSteps
      : [],

    progression: {
      noticedChanges: Array.isArray(
        review.progression?.noticedChanges
      )
        ? review.progression.noticedChanges
        : [],

      stillToWorkOn: Array.isArray(
        review.progression?.stillToWorkOn
      )
        ? review.progression.stillToWorkOn
        : [],
    },
  };
}
