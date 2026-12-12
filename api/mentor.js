import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

dotenv.config({ path: "api/.env.local" });

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI_API_KEY was not found in api/.env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

app.use(cors());
app.use(express.json({ limit: "30mb" }));

// Model configuration
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

const PERSONALITY = `
You are Sketchling, the personal art mentor inside Art Mentor.

Your personality is observant, warm, playful, patient, honest and direct.
You pay attention to the artist's actual work. Never give empty praise.
If something needs improvement, explain it kindly and specifically.
If something is strong, explain what makes it successful.

Never guilt an artist for taking breaks.
Never use streaks or missed days to pressure an artist.
Never invent details that cannot be seen in an image.
Respect different art styles, mediums and interpretations.
Do not demand an exact copy of a reference.
`;

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function artistContext(context = {}) {
  const profile = context.profile || {};
  const memory = context.memory || {};

  return `
ARTIST CONTEXT

Name: ${context.name || "Artist"}
Starting level: ${context.startingLevel || "Not specified"}
Art forms: ${safeArray(profile.artTypes).join(", ") || "Not specified"}
Mediums: ${safeArray(profile.mediums).join(", ") || "Not specified"}
Goals: ${safeArray(profile.goals).join(", ") || "Not specified"}
Proud of: ${safeArray(context.proudOf).join(", ") || "Not specified"}
Finds difficult: ${safeArray(context.difficult).join(", ") || "Not specified"}
Previous strengths: ${safeArray(memory.strengths).join(", ") || "None recorded"}
Previous weaknesses: ${safeArray(memory.weaknesses).join(", ") || "None recorded"}
`;
}

function imageData(image) {
  if (!image?.data || typeof image.data !== "string") return null;

  const raw = image.data;
  const comma = raw.indexOf(",");

  const base64 =
    raw.startsWith("data:") && comma >= 0
      ? raw.slice(comma + 1)
      : raw;

  const detectedMime = raw.startsWith("data:")
    ? raw.slice(5, raw.indexOf(";"))
    : null;

  return {
    mimeType: image.mimeType || detectedMime || "image/jpeg",
    data: base64,
  };
}

function requireImage(image, message) {
  if (!image?.data || typeof image.data !== "string") {
    const error = new Error(message);
    error.status = 400;
    throw error;
  }
}

// ============================================================
// GEMINI RETRY AND FALLBACK
// ============================================================

function getGeminiStatus(error) {
  const direct = Number(
    error?.status ??
    error?.statusCode ??
    error?.response?.status
  );

  if (Number.isFinite(direct) && direct >= 400 && direct <= 599) {
    return direct;
  }

  const message = `${error?.message || ""} ${error?.code || ""}`;

  if (/RESOURCE_EXHAUSTED|rate.?limit|\b429\b/i.test(message)) return 429;

  if (
    /DEADLINE_EXCEEDED|timed out|timeout|aborterror|aborted|\b504\b/i.test(
      message
    )
  ) {
    return 504;
  }

  if (
    /UNAVAILABLE|high demand|overload|ECONNRESET|ECONNREFUSED|EAI_AGAIN|fetch failed|network error|socket hang up|\b503\b/i.test(
      message
    )
  ) {
    return 503;
  }

  if (/\b502\b|bad gateway/i.test(message)) return 502;
  if (/\b500\b|INTERNAL/i.test(message)) return 500;
  if (/NOT_FOUND|model .*not found|\b404\b/i.test(message)) return 404;

  return null;
}

function isRetryableGeminiError(error) {
  return [408, 429, 500, 502, 503, 504].includes(
    getGeminiStatus(error)
  );
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function askGemini(prompt, images = [], json = true) {
  const parts = [{ text: prompt }];

  for (const image of images.filter(Boolean)) {
    const cleaned = imageData(image);

    if (!cleaned?.data) continue;

    parts.push({
      inlineData: {
        mimeType: cleaned.mimeType,
        data: cleaned.data,
      },
    });
  }

  const models = [
    ...new Set([MODEL, FALLBACK_MODEL].filter(Boolean)),
  ];

  if (!models.length) {
    const error = new Error("No Gemini model is configured.");
    error.status = 500;
    throw error;
  }

  let lastError = null;

  // The backend owns retry and fallback logic.
  // The browser sends one request instead of repeating the whole request.

  for (let modelIndex = 0; modelIndex < models.length; modelIndex += 1) {
    const model = models[modelIndex];
    const attempts = modelIndex === 0 ? 2 : 1;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        console.info(
          `[Sketchling] ${model}: attempt ${attempt + 1}/${attempts}`
        );

        const config = {
          temperature: 0.35,

          httpOptions: {
            timeout: 30_000,

            retryOptions: {
              attempts: 1,
            },
          },
        };

        if (json) {
          config.responseMimeType = "application/json";
        }

        const result = await ai.models.generateContent({
          model,
          contents: [{ role: "user", parts }],
          config,
        });

        const responseText = result.text?.trim() || "";

        if (!responseText) {
          const emptyResponseError = new Error(
            `Gemini (${model}) returned an empty response.`
          );

          emptyResponseError.status = 502;
          throw emptyResponseError;
        }

        if (model !== MODEL) {
          console.warn(
            `[Sketchling] Recovered using fallback model: ${model}`
          );
        }

        return responseText;
      } catch (error) {
        lastError = error;

        const status = getGeminiStatus(error);
        const retryable = isRetryableGeminiError(error);

        console.error(
          `[Sketchling] Request failed: model=${model}, status=${status || "unknown"}`,
          error?.message || error
        );

        // Invalid credentials and malformed requests are not transient.
        // A missing model may still be recoverable through the fallback.

        if (!retryable && status !== 404) {
          throw error;
        }

        // Retry the primary model once for temporary failures.

        if (retryable && attempt + 1 < attempts) {
          await wait(1000 * (attempt + 1));
          continue;
        }

        // Move to the fallback model after the primary model is exhausted.

        break;
      }
    }
  }

  const status = getGeminiStatus(lastError) || 503;

  const unavailable = new Error(
    status === 429
      ? "Sketchling has reached the AI service usage limit for now."
      : [408, 504].includes(status)
        ? "The AI service took too long to respond."
        : status === 404
          ? "The configured AI model could not be found."
          : "Sketchling's AI service is temporarily unavailable."
  );

  unavailable.status = status;
  unavailable.cause = lastError;

  throw unavailable;
}

// ============================================================
// JSON PARSING
// ============================================================

function parseGeminiJSON(raw) {
  const cleaned = String(raw || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");

    if (first < 0 || last <= first) {
      throw new Error("The AI response did not contain valid JSON.");
    }

    return JSON.parse(cleaned.slice(first, last + 1));
  }
}

// ============================================================
// ERROR RESPONSE
// ============================================================

function errorResponse(res, error) {
  const detectedStatus = getGeminiStatus(error);
  const status = Number(error?.status) || detectedStatus || 500;

  const retryable = [
    408,
    429,
    500,
    502,
    503,
    504,
  ].includes(status);

  let code = "REQUEST_FAILED";

  let message =
    status < 500
      ? error?.message || "The request could not be completed."
      : "Sketchling could not complete that request. Your reference is safe.";

  if (status === 429) {
    code = "AI_USAGE_LIMIT";

    message =
      "Sketchling has reached the AI service usage limit for now. Your reference is safe; please try again later.";
  } else if ([408, 504].includes(status)) {
    code = "AI_TIMEOUT";

    message =
      "The AI service took too long to respond. Your reference is safe; you can try again.";
  } else if ([500, 502, 503].includes(status)) {
    code = "AI_TEMPORARILY_UNAVAILABLE";

    message =
      "Sketchling's AI service is temporarily unavailable. Your reference is safe; please try again shortly.";
  } else if ([401, 403, 404].includes(status)) {
    code = "AI_CONFIGURATION";

    message =
      "The AI service configuration needs attention. Your reference is safe.";
  }

  console.error(
    `[Art Mentor API] ${code} (HTTP ${status}):`,
    error?.cause || error
  );

  if (retryable) {
    res.set("Retry-After", "3");
  }

  return res.status(status).json({
    success: false,
    code,
    retryable,
    retryAfterSeconds: retryable ? 3 : null,
    error: message,
  });
}

// ============================================================
// HEALTH CHECK
// ============================================================

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Art Mentor backend is running.",
    geminiConfigured: Boolean(apiKey),
    model: MODEL,
    fallbackModel: FALLBACK_MODEL,
  });
});

// ============================================================
// MAIN MENTOR ENDPOINT
// ============================================================

app.post("/api/mentor", async (req, res) => {
  try {
    const {
      mode = "feedback",
      image = null,
      images = {},
      question = "",
      context = {},
    } = req.body || {};

    const artist = artistContext(context);

    // ========================================================
    // 1. CONVERSATIONAL MENTOR
    // ========================================================

    if (mode === "question") {
      if (!String(question).trim()) {
        return res.status(400).json({
          success: false,
          error: "Please write a question first.",
        });
      }

      const prompt = `
${PERSONALITY}
${artist}

The artist is speaking directly to you.

Question:
${String(question).trim()}

Page: ${context.page || "Unknown"}
Current step: ${JSON.stringify(context.currentStep || null)}
Current lesson: ${JSON.stringify(context.currentLesson || null)}

Answer the actual question. Explain art concepts clearly and practically.
Adapt your answer to the artist's known level and mediums.
Do not turn the answer into a generic motivational speech.
Return a concise, conversational answer as plain text.
`;

      const answer = await askGemini(prompt, [], false);

      if (!answer) {
        throw new Error("The mentor returned an empty answer.");
      }

      return res.json({ success: true, mode, answer });
    }

    // ========================================================
    // 2. GENERAL ARTWORK FEEDBACK
    // ========================================================

    if (mode === "feedback") {
      requireImage(image, "Please upload an artwork image.");

      const prompt = `
${PERSONALITY}
${artist}

Inspect the uploaded artwork itself. Do not give generic advice.

Artist intention: ${context.intention || "Not specified"}
Artist is proud of: ${safeArray(context.proudOf).join(", ") || "Not specified"}
Artist finds difficult: ${safeArray(context.difficult).join(", ") || "Not specified"}

Describe only visible evidence. Discuss relevant aspects such as
composition, construction, proportion, perspective, line, values,
colour, edges, depth and detail where relevant.

Return JSON:
{
  "isArtwork": true,
  "artworkType": "",
  "medium": "",
  "observations": [],
  "strengths": [],
  "improvements": [
    {
      "area": "",
      "observation": "",
      "whyItMatters": "",
      "exercise": ""
    }
  ],
  "aiGenerationAssessment": {
    "label": "uncertain",
    "confidence": 0,
    "visibleCues": []
  },
  "overallThought": "",
  "nextMission": {
    "title": "",
    "description": "",
    "duration": "20 min",
    "steps": []
  }
}

Do not claim an image is definitely AI-generated or human-made.
If it is not artwork, set isArtwork to false and explain why.
`;

      const analysis = parseGeminiJSON(
        await askGemini(prompt, [image])
      );

      if (!analysis || typeof analysis !== "object") {
        throw new Error("The artwork analysis was incomplete.");
      }

      return res.json({ success: true, mode, analysis });
    }

    // ========================================================
    // 3. ARTWORK GUIDE
    // ========================================================

    if (mode === "teach") {
      requireImage(image, "Please upload a reference image.");

      const prompt = `
${PERSONALITY}
${artist}

TASK: CREATE A SPECIFIC DRAWING LESSON FROM THE UPLOADED REFERENCE.

Study the actual image. Identify its subject, composition, large forms,
proportions, placement, overlaps, perspective, light, shadow and visible
techniques where relevant.

Do not write a generic tutorial. Every instruction must relate to the
actual image. Start with observation and large construction. Move from
large forms to smaller forms and then refinement.

Create 7–12 ordered steps, scaled to the image's complexity.

Every step must include:
- title
- phase
- construction
- instruction
- focus
- check
- whyItMatters
- estimatedMinutes
- visualGuide

VISUAL GUIDE:
Use coordinates from 0–1000. Allowed types:
circle, ellipse, line, polyline, polygon, region, label.
Only include marks that genuinely correspond to the image.
If reliable geometry cannot be created, set enabled:false and items:[].

Do not invent exact measurements. Respect stylized artwork.
If unsuitable as a drawing reference, set isSuitableReference:false.

Return JSON:
{
  "isSuitableReference": true,
  "title": "",
  "subject": "",
  "medium": "",
  "difficulty": "beginner",
  "estimatedTotalMinutes": 0,
  "overview": "",
  "materials": [],
  "constructionMethod": "",
  "importantObservations": [],
  "steps": [
    {
      "title": "",
      "phase": "foundation",
      "construction": "",
      "instruction": "",
      "focus": "",
      "check": "",
      "whyItMatters": "",
      "estimatedMinutes": 5,
      "visualGuide": {
        "enabled": false,
        "title": "",
        "items": []
      }
    }
  ],
  "commonMistakes": [],
  "finalReview": []
}
`;

      const guide = parseGeminiJSON(
        await askGemini(prompt, [image])
      );

      if (guide.isSuitableReference === false) {
        return res.status(422).json({
          success: false,
          error:
            guide.overview ||
            "This image may not be suitable as a drawing reference. Try another image.",
        });
      }

      if (!Array.isArray(guide.steps) || guide.steps.length < 4) {
        return res.status(502).json({
          success: false,
          error: "The drawing guide was incomplete. Please try again.",
        });
      }

      guide.steps = guide.steps.map((step, index) => ({
        title: String(step.title || `Step ${index + 1}`),
        phase: String(step.phase || "construction"),
        construction: String(step.construction || ""),
        instruction: String(step.instruction || ""),
        focus: String(step.focus || ""),
        check: String(step.check || ""),
        whyItMatters: String(step.whyItMatters || ""),
        estimatedMinutes: Number(step.estimatedMinutes) || 5,
        visualGuide:
          step.visualGuide && Array.isArray(step.visualGuide.items)
            ? step.visualGuide
            : { enabled: false, items: [] },
      }));

      return res.json({ success: true, mode, guide });
    }

    // ========================================================
    // 4. STEP CHECKPOINT
    // ========================================================

    if (mode === "readiness") {
      const drawing = images?.drawing;

      requireImage(image, "The original reference is missing.");
      requireImage(drawing, "Please upload your current drawing.");

      const prompt = `
${PERSONALITY}
${artist}

TASK: CHECK THE ARTIST'S CURRENT DRAWING STEP.

IMAGE 1 is the original reference.
IMAGE 2 is the artist's current drawing.

Lesson:
${JSON.stringify(context.lesson || {})}

Current step:
${JSON.stringify(context.step || {})}

Previous steps:
${JSON.stringify(safeArray(context.previousSteps))}

Assess only what this step is teaching. Compare relevant forms,
placement, proportions, construction and relationships.

Do not judge an early construction sketch as a finished artwork.
Allow rough construction lines and personal style.
Do not invent errors or demand an exact copy.

Choose:
"ready" if the main goal is sufficiently established.
"almost" if the main idea is present but a correction would help.
"not_ready" if an important part needs attention first.

If the photo is unclear, say so and use "almost".

Return JSON:
{
  "status": "almost",
  "headline": "",
  "summary": "",
  "strengths": [
    { "area": "", "whatIsWorking": "" }
  ],
  "issues": [
    {
      "area": "",
      "severity": "small",
      "observation": "",
      "whyItMatters": "",
      "whatToFix": ""
    }
  ],
  "nextAction": "",
  "confidence": 0
}

Confidence is an integer from 0 to 100. Do not give a grade.
`;

      const readiness = parseGeminiJSON(
        await askGemini(prompt, [image, drawing])
      );

      if (!["ready", "almost", "not_ready"].includes(readiness.status)) {
        readiness.status = "almost";
      }

      readiness.strengths = safeArray(readiness.strengths);
      readiness.issues = safeArray(readiness.issues);
      readiness.confidence = Math.max(
        0,
        Math.min(100, Number(readiness.confidence) || 0)
      );

      return res.json({ success: true, mode, readiness });
    }

    // ========================================================
    // 5. REFERENCE VS ARTIST DRAWING
    // ========================================================

    if (mode === "referenceCompare") {
      const reference = images?.original;
      const drawing = images?.completed;
      const previousDrawing = images?.previous || null;

      requireImage(reference, "The reference image is missing.");
      requireImage(drawing, "Your drawing is missing.");

      if (previousDrawing) {
        requireImage(
          previousDrawing,
          "The previous drawing version is missing."
        );
      }

      const focus = context.primaryFocus || "overall";
      const hasPreviousVersion = Boolean(previousDrawing);
      const previousVersionNumber =
        Number(context.previousVersionNumber) || 1;

      const focusInstructions = {
        proportions: `
FOCUS MODE: PROPORTIONS ONLY.
Keep this a quick geometry check. Concentrate on relative size, height-to-width
relationships, placement, alignment, angles, spacing, silhouette, and shape
relationships. Ignore colour and detailed shading unless they make a form
impossible to understand. Keep the summary short and give only 1–3 highest-value
proportion corrections. Do not produce a comprehensive review.`,

        shading: `
FOCUS MODE: VALUES AND SHADING.
Concentrate on light direction, light/mid/dark value groups, shadow shapes,
core shadows, cast shadows, reflected light, edge softness, and whether the
forms read three-dimensionally. Do not spend the review on minor proportion
differences unless they affect the reading of light and form. Give 1–3
high-value shading corrections. Do not produce a comprehensive review.`,

        overall: `
FOCUS MODE: OVERALL REVIEW.
Give a balanced review of the most important visible differences in
construction, proportion, placement, perspective, values, shading, colour,
and details where relevant. Prioritize the changes that will make the
biggest difference first. Give 3–5 ranked corrections.`
      };

      const previousReview = context.previousReview
        ? {
            summary: context.previousReview.summary || "",
            strengths: safeArray(context.previousReview.strengths).slice(0, 4),
            priorities: safeArray(context.previousReview.priorities).slice(0, 5),
            nextSteps: safeArray(context.previousReview.nextSteps).slice(0, 4),
          }
        : null;

      const imageInstructions = hasPreviousVersion
        ? `
IMAGE 1 = THE ORIGINAL REFERENCE.
IMAGE 2 = THE ARTIST'S PREVIOUS DRAWING (VERSION ${previousVersionNumber}).
IMAGE 3 = THE ARTIST'S NEW DRAWING (VERSION ${previousVersionNumber + 1}).

Compare all three images. The reference is the target for learning, while
IMAGE 2 and IMAGE 3 show the artist's progress.`
        : `
IMAGE 1 = THE ORIGINAL REFERENCE.
IMAGE 2 = THE ARTIST'S FIRST DRAWING ATTEMPT.

Compare the reference with the artist's first attempt.`;

      const progressionInstructions = hasPreviousVersion
        ? `
PROGRESS TRACKING IS REQUIRED.
Look directly at IMAGE 2 and IMAGE 3 and identify only changes that are
visibly supported. Mention specific areas where the new version is closer
to the reference, where a change helped, and where a change may have made
something less accurate. Do not claim improvement if you cannot see it.
Use the previous review as context, not as proof that a correction was made.

Previous feedback:
${JSON.stringify(previousReview)}

Return 1–4 concise "noticedChanges" and 1–3 "stillToWorkOn" items.
If no reliable change is visible, say that honestly in noticedChanges.`
        : `
This is the first saved version, so there is no previous attempt to compare.
Return an empty noticedChanges array and an empty stillToWorkOn array.`;

      const prompt = `
${PERSONALITY}
${artist}

TASK: COMPARE THE ARTIST'S DRAWING WITH THE REFERENCE AND, WHEN AVAILABLE,
TRACK WHAT CHANGED FROM THE PREVIOUS VERSION.

${imageInstructions}

${focusInstructions[focus] || focusInstructions.overall}

This is an educational comparison, NOT a grade or contest.
Do not return a numerical score.

Inspect only features actually visible in the images.
Do not invent measurements or hidden details.
Account for different crops, rotation, camera angle, lighting,
paper placement and image quality.

For every correction, explain:
1. What is visible in the reference.
2. What is visible in the current drawing.
3. Why the difference matters.
4. Exactly what the artist can try.

Do not mistake a deliberate stylistic choice for an error.
If the images show different subjects, say so.
If they are too unclear to compare, state that limitation.

${progressionInstructions}

Return JSON in this exact structure:
{
  "summary": "",
  "strengths": [""],
  "priorities": [
    {
      "area": "",
      "referenceObservation": "",
      "drawingObservation": "",
      "whyItMatters": "",
      "correction": ""
    }
  ],
  "why": "",
  "nextSteps": [""],
  "progression": {
    "noticedChanges": [""],
    "stillToWorkOn": [""]
  }
}

Keep the response focused on the selected mode. Do not add a score.
`;

      const comparisonImages = hasPreviousVersion
        ? [reference, previousDrawing, drawing]
        : [reference, drawing];

      const review = parseGeminiJSON(
        await askGemini(prompt, comparisonImages)
      );

      if (
        typeof review.summary !== "string" ||
        !review.summary.trim() ||
        !Array.isArray(review.priorities) ||
        review.priorities.length === 0
      ) {
        return res.status(502).json({
          success: false,
          error: "The comparison was incomplete. Please try again.",
        });
      }

      review.strengths = safeArray(review.strengths);
      review.priorities = safeArray(review.priorities);
      review.nextSteps = safeArray(review.nextSteps);
      review.progression = {
        noticedChanges: safeArray(review.progression?.noticedChanges),
        stillToWorkOn: safeArray(review.progression?.stillToWorkOn),
      };

      return res.json({ success: true, mode, review });
    }

    // ========================================================
    // 6. EXISTING MISSION COMPARISON
    // ========================================================

    if (mode === "compare") {
      const original = images?.original;
      const completed = images?.completed;

      requireImage(original, "The original artwork is missing.");
      requireImage(completed, "The completed artwork is missing.");

      const prompt = `
${PERSONALITY}
${artist}

Compare IMAGE 1 (the original artwork) and IMAGE 2 (the completed
practice mission). Evaluate what changed in relation to the mission.

Mission:
${JSON.stringify(context.mission || null)}

Primary focus:
${JSON.stringify(context.primaryFocus || null)}

Previous analysis:
${JSON.stringify(context.previousAnalysis || null)}

Only describe visible changes. Be honest and kind.
This is the legacy mission-review workflow and may include a progress
score from 0–100. Do not use this score in the reference comparison tool.

Return JSON:
{
  "progressScore": 0,
  "progressLabel": "",
  "sketchlingThought": "",
  "missionGoal": {
    "area": "",
    "wasPracticed": true,
    "evidence": ""
  },
  "improvements": [],
  "remainingWeaknesses": [],
  "nextFocus": {
    "area": "",
    "reason": ""
  },
  "nextMission": {
    "title": "",
    "description": "",
    "duration": "20 min",
    "steps": []
  }
}
`;

      const review = parseGeminiJSON(
        await askGemini(prompt, [original, completed])
      );

      return res.json({ success: true, mode, review });
    }

    return res.status(400).json({
      success: false,
      error: "Unknown Art Mentor request.",
    });

  } catch (error) {
    return errorResponse(res, error);
  }
});

// ============================================================
// START SERVER
// ============================================================

app.listen(PORT, () => {
  console.log("----------------------------------------");
  console.log("ART MENTOR BACKEND");
  console.log("----------------------------------------");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Gemini configured: ${Boolean(apiKey)}`);
  console.log(`Primary model: ${MODEL}`);
  console.log(`Fallback model: ${FALLBACK_MODEL}`);
  console.log("----------------------------------------");
});