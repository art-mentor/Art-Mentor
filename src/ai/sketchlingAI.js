const API_URL = "/api/mentor";

function getStoredJSON(key, fallback = {}) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getMimeType(dataUrl) {
  if (dataUrl?.startsWith("data:image/png")) return "image/png";
  if (dataUrl?.startsWith("data:image/webp")) return "image/webp";
  return "image/jpeg";
}

function getArtistContext() {
  const profile = getStoredJSON("artistProfile", {});
  const reflection = getStoredJSON("artworkReflection", {});
  const memory = getStoredJSON("artistMemory", {});
  const progress = getStoredJSON("artMentorProgress", {});

  return {
    name:
      localStorage.getItem("artMentorName") ||
      localStorage.getItem("artistName") ||
      "Artist",
    profile,
    intention: reflection.intention || "",
    proudOf: Array.isArray(reflection.proudOf)
      ? reflection.proudOf
      : [],
    difficult: Array.isArray(reflection.difficult)
      ? reflection.difficult
      : [],
    memory,
    progress,
    startingLevel:
      localStorage.getItem("artMentorStartingLevel") || "",
  };
}

async function postToMentor(payload) {
  let response;

  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Sketchling couldn't connect. Check that the Art Mentor API is running, then try again."
    );
  }

  const raw = await response.text();
  let data;

  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(
      `The server returned an unreadable response (HTTP ${response.status}). Check the API terminal for errors.`
    );
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.error ||
        `Sketchling couldn't complete that request (HTTP ${response.status}).`
    );
  }

  return data;
}

function imagePayload(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) {
    throw new Error("Please upload a valid image first.");
  }

  return {
    data: dataUrl,
    mimeType: getMimeType(dataUrl),
  };
}

/* Ask Sketchling — used by the floating mentor and other pages. */
export async function askSketchling(question, pageContext = {}) {
  if (!question?.trim()) {
    throw new Error("Please write a question first.");
  }

  const data = await postToMentor({
    mode: "question",
    question: question.trim(),
    context: {
      ...getArtistContext(),
      page: pageContext.page || "unknown",
      pageContext: pageContext.pageContext || "",
      currentStep: pageContext.currentStep || null,
      currentLesson: pageContext.currentLesson || null,
      guide: pageContext.guide || null,
    },
  });

  if (!data.answer) {
    throw new Error("Sketchling didn't return an answer.");
  }

  return data.answer;
}

/* Existing artwork feedback workflow. */
export async function analyzeArtwork(imageDataUrl, reflection = {}) {
  const data = await postToMentor({
    mode: "feedback",
    image: imagePayload(imageDataUrl),
    context: {
      ...getArtistContext(),
      intention: reflection.intention || "",
      proudOf: reflection.proudOf || [],
      difficult: reflection.difficult || [],
    },
  });

  if (!data.analysis) {
    throw new Error("Sketchling didn't return an artwork analysis.");
  }

  return data.analysis;
}

/* Existing mission comparison workflow — intentionally preserved. */
export async function compareArtwork(
  originalImage,
  completedImage,
  comparisonContext = {}
) {
  const data = await postToMentor({
    mode: "referenceCompare",
    images: {
      original: imagePayload(originalImage),
      completed: imagePayload(completedImage),
    },
    context: {
      ...getArtistContext(),
      primaryFocus: comparisonContext.primaryFocus || "overall",
      profile: comparisonContext.profile || getArtistContext().profile,
      progress: comparisonContext.progress || {},
      previousAnalysis: comparisonContext.previousAnalysis || null,
    },
  });

  if (!data.review) {
    throw new Error("Sketchling didn't return a comparison.");
  }

  return data.review;
}

/* Feature 1: turn one reference image into a drawing lesson. */
export async function generateArtworkGuide(referenceImage, context = {}) {
  const data = await postToMentor({
    mode: "teach",
    image: imagePayload(referenceImage),
    context: {
      ...getArtistContext(),
      ...context,
    },
  });

  if (!data.guide || !Array.isArray(data.guide.steps)) {
    throw new Error("Sketchling couldn't create the drawing lesson.");
  }

  if (data.guide.steps.length < 4) {
    throw new Error(
      "The drawing lesson was incomplete. Please try generating it again."
    );
  }

  return data.guide;
}

/* Feature 1 checkpoint: compare current work with the reference and lesson step. */
export async function checkStepReadiness(
  referenceImage,
  drawingImage,
  step,
  previousSteps = [],
  lesson = {}
) {
  const data = await postToMentor({
    mode: "readiness",
    image: imagePayload(referenceImage),
    images: {
      drawing: imagePayload(drawingImage),
    },
    context: {
      ...getArtistContext(),
      lesson: {
        title: lesson.title || "",
        subject: lesson.subject || "",
        constructionMethod: lesson.constructionMethod || "",
      },
      step,
      previousSteps,
    },
  });

  if (!data.readiness) {
    throw new Error("Sketchling couldn't check this drawing step.");
  }

  return data.readiness;
}