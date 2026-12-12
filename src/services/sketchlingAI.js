
const API_URL = "/api/mentor";

const GUIDE_TIMEOUT_MS = 105_000;
const CHECKPOINT_TIMEOUT_MS = 40_000;

/* =========================================================
   STORAGE HELPERS
========================================================= */

function getStoredJSON(key, fallback = {}) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getMimeType(imageDataUrl) {
  if (!imageDataUrl || typeof imageDataUrl !== "string") {
    return "image/jpeg";
  }

  const match = imageDataUrl.match(
    /^data:(image\/[a-zA-Z0-9.+-]+);base64,/
  );

  return match?.[1] || "image/jpeg";
}

function toImagePayload(dataUrl) {
  if (
    !dataUrl ||
    typeof dataUrl !== "string" ||
    !dataUrl.startsWith("data:image/")
  ) {
    throw new Error(
      "An image is missing or has an invalid format. Please upload it again."
    );
  }

  return {
    data: dataUrl,
    mimeType: getMimeType(dataUrl),
  };
}

/* =========================================================
   ARTIST CONTEXT
========================================================= */

function getArtistContext() {
  const profile = getStoredJSON("artistProfile", {});
  const reflection = getStoredJSON("artworkReflection", {});

  const memory = getStoredJSON("artistMemory", {
    uploads: 0,
    strengths: [],
    weaknesses: [],
    lastMission: null,
  });

  const progress = getStoredJSON("artMentorProgress", {
    completedMissions: 0,
    xp: 0,
    streak: 0,
    currentMission: 1,
  });

  return {
    name: localStorage.getItem("artistName") || "Artist",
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
  };
}

/* =========================================================
   REQUEST + RESPONSE HELPERS
========================================================= */

async function readResponse(response) {
  const text = await response.text();

  let data;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    const parseError = new Error(
      `Art Mentor received an unreadable server response (HTTP ${response.status}).`
    );

    parseError.status = response.status;

    throw parseError;
  }

  if (!response.ok || data.success === false) {
    const requestError = new Error(
      data.error ||
        `Art Mentor couldn't complete that request (HTTP ${response.status}).`
    );

    requestError.status = response.status;
    requestError.code = data.code || "REQUEST_FAILED";
    requestError.retryable = Boolean(data.retryable);
    requestError.retryAfterSeconds = data.retryAfterSeconds || null;

    throw requestError;
  }

  return data;
}

async function postJSON(
  body,
  timeoutMs = 20_000,
  customSignal
) {
  const controller = new AbortController();

  let timedOut = false;

  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();

  if (customSignal) {
    if (customSignal.aborted) {
      controller.abort();
    } else {
      customSignal.addEventListener(
        "abort",
        forwardAbort,
        { once: true }
      );
    }
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(body),
      signal: controller.signal,
    });

    return await readResponse(response);
  } catch (error) {
    if (timedOut) {
      const timeoutError = new Error(
        "This is taking longer than expected. Your reference is still saved; you can try again."
      );

      timeoutError.code = "CLIENT_TIMEOUT";
      timeoutError.retryable = true;

      throw timeoutError;
    }

    if (error?.name === "AbortError") {
      const cancelledError = new Error("The request was cancelled.");

      cancelledError.code = "REQUEST_CANCELLED";

      throw cancelledError;
    }

    if (error instanceof TypeError) {
      const networkError = new Error(
        "Art Mentor couldn't reach the server. Check your connection. Your reference is still saved."
      );

      networkError.code = "NETWORK_ERROR";
      networkError.retryable = true;

      throw networkError;
    }

    throw error;
  } finally {
    window.clearTimeout(timer);

    customSignal?.removeEventListener(
      "abort",
      forwardAbort
    );
  }
}

/* =========================================================
   ASK SKETCHLING
========================================================= */

export async function askSketchling(
  question,
  pageContext = {}
) {
  if (!question?.trim()) {
    throw new Error("Please ask Sketchling a question.");
  }

  const data = await postJSON(
    {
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
    },
    30_000
  );

  if (!data.answer) {
    throw new Error("Sketchling didn't return an answer.");
  }

  return data.answer;
}

/* =========================================================
   ARTWORK ANALYSIS
========================================================= */

export async function analyzeArtwork(
  imageDataUrl,
  reflection = {}
) {
  const image = toImagePayload(imageDataUrl);

  const data = await postJSON(
    {
      mode: "feedback",

      image,

      context: {
        ...getArtistContext(),

        intention: reflection.intention || "",

        proudOf: Array.isArray(reflection.proudOf)
          ? reflection.proudOf
          : [],

        difficult: Array.isArray(reflection.difficult)
          ? reflection.difficult
          : [],
      },
    },
    45_000
  );

  if (!data.analysis) {
    throw new Error("Sketchling didn't return an artwork analysis.");
  }

  return data.analysis;
}

/* =========================================================
   COMPARE ORIGINAL + COMPLETED ARTWORK
========================================================= */

export async function compareArtwork(
  originalImage,
  completedImage,
  missionContext = {}
) {
  const original = toImagePayload(originalImage);
  const completed = toImagePayload(completedImage);

  const data = await postJSON(
    {
      mode: "compare",

      images: {
        original,
        completed,
      },

      context: {
        ...getArtistContext(),

        mission: missionContext.mission || null,

        primaryFocus: missionContext.primaryFocus || null,

        previousAnalysis:
          missionContext.previousAnalysis || null,

        progress: missionContext.progress || {},
      },
    },
    45_000
  );

  if (!data.review) {
    throw new Error("Sketchling didn't return a progress review.");
  }

  return data.review;
}

/* =========================================================
   ARTWORK GUIDE
========================================================= */

export async function generateArtworkGuide(
  referenceImage,
  context = {},
  options = {}
) {
  const image = toImagePayload(referenceImage);

  const requestBody = {
    mode: "teach",

    image,

    context: {
      ...getArtistContext(),

      ...context,

      maxSteps: Math.min(
        7,
        Math.max(4, Number(context.maxSteps) || 7)
      ),
    },
  };

  // The backend owns retry and fallback logic.
  // Do not retry the whole browser request: the original server
  // request may still be processing.

  const data = await postJSON(
    requestBody,
    GUIDE_TIMEOUT_MS,
    options.signal
  );

  if (
    !data?.guide ||
    !Array.isArray(data.guide.steps) ||
    !data.guide.steps.length
  ) {
    throw new Error("Sketchling returned an incomplete lesson.");
  }

  return data.guide;
}

/* =========================================================
   STEP READINESS CHECK
========================================================= */

export async function checkStepReadiness(
  referenceImage,
  drawingImage,
  step,
  previousSteps = [],
  lesson = {},
  options = {}
) {
  const reference = toImagePayload(referenceImage);
  const drawing = toImagePayload(drawingImage);

  if (!step || typeof step !== "object") {
    throw new Error(
      "The current lesson step is missing. Please reopen the guide."
    );
  }

  const data = await postJSON(
    {
      mode: "readiness",

      image: reference,

      images: {
        drawing,
      },

      context: {
        ...getArtistContext(),

        lesson: {
          title: lesson?.title || null,

          subject: lesson?.subject || null,

          constructionMethod:
            lesson?.constructionMethod || null,
        },

        step,

        previousSteps: Array.isArray(previousSteps)
          ? previousSteps
          : [],
      },
    },
    CHECKPOINT_TIMEOUT_MS,
    options.signal
  );

  if (!data.readiness) {
    throw new Error(
      "Sketchling couldn't return checkpoint feedback."
    );
  }

  return data.readiness;
}
