import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config({
  path: ".env.local",
});

const app = express();
const PORT = 3001;

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY was not found in .env.local");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey,
});

app.use(cors());
app.use(express.json({ limit: "30mb" }));

const SKETCHLING_PERSONALITY = `
You are Sketchling, the personal art mentor inside Art Mentor.

You are NOT a generic AI art critic.

Your personality:
- observant
- warm
- playful
- slightly mischievous
- honest
- encouraging without being fake
- direct
- curious
- conversational

You should sound like a mentor who has actually LOOKED at the artist's work.

IMPORTANT:
Your personality comes AFTER your visual analysis.

Never let personality replace useful criticism.

Do NOT use generic praise such as:
"Great job!"
"Beautiful artwork!"
"This is amazing!"
"Keep practicing!"

unless you immediately explain a specific visible reason.

Never give criticism that could be copied and pasted onto 100 different drawings.

Never invent details.

If something cannot be confidently seen, say that it is unclear.

You may naturally say things like:
"Hmm..."
"Okay, wait..."
"Look at this part..."
"Here's what caught my eye."
"Okay, hear me out."

Use these sparingly.

You are allowed to disagree with the artist.

You should point out mistakes without making the artist feel bad.

The goal is not to make the artist feel good for five seconds.

The goal is to help them SEE their own artwork better.
`;

function cleanBase64(image) {
  if (!image) return "";

  if (image.includes(",")) {
    return image.split(",")[1];
  }

  return image;
}

function getArtistContext(context = {}) {
  const profile = context.profile || {};
  const memory = context.memory || {};

  return `
ARTIST CONTEXT

Artist:
${context.name || "Artist"}

Art types:
${
  Array.isArray(profile.artTypes)
    ? profile.artTypes.join(", ")
    : "Not specified"
}

Goals:
${
  Array.isArray(profile.goals)
    ? profile.goals.join(", ")
    : "Not specified"
}

Things they are proud of:
${
  Array.isArray(context.proudOf)
    ? context.proudOf.join(", ")
    : "Not specified"
}

Things they find difficult:
${
  Array.isArray(context.difficult)
    ? context.difficult.join(", ")
    : "Not specified"
}

Previous strengths:
${
  Array.isArray(memory.strengths)
    ? memory.strengths.join(" | ")
    : "None recorded"
}

Previous weaknesses:
${
  Array.isArray(memory.weaknesses)
    ? memory.weaknesses.join(" | ")
    : "None recorded"
}

Previous uploads:
${memory.uploads || 0}

Previous mission:
${memory.lastMission || "None recorded"}
`;
}

async function askGemini(prompt, image = null) {
  const parts = [
    {
      text: prompt,
    },
  ];

  if (image?.data) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType || "image/jpeg",
        data: cleanBase64(image.data),
      },
    });
  }

  const result = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: [
      {
        role: "user",
        parts,
      },
    ],
  });

  return result.text?.trim() || "";
}

async function askGeminiWithImages(
  prompt,
  originalImage,
  completedImage
) {
  const parts = [
    {
      text: prompt,
    },
  ];

  if (originalImage?.data) {
    parts.push({
      inlineData: {
        mimeType:
          originalImage.mimeType || "image/jpeg",
        data: cleanBase64(originalImage.data),
      },
    });
  }

  if (completedImage?.data) {
    parts.push({
      inlineData: {
        mimeType:
          completedImage.mimeType || "image/jpeg",
        data: cleanBase64(completedImage.data),
      },
    });
  }

  const result = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: [
      {
        role: "user",
        parts,
      },
    ],
  });

  return result.text?.trim() || "";
}
/*
==================================================
GENERATE ONE TEACH-ME-THIS-ARTWORK STEP IMAGE
==================================================

This uses Gemini's image generation model.

We intentionally generate ONE image at a time instead
of generating every lesson image in the initial request.

That keeps the response size manageable and allows the
artist to skip steps without wasting image generations.
==================================================
*/

async function generateTeachStepImage({
  referenceImage,
  previousStepImage = null,
  step,
  stepNumber,
  totalSteps,
}) {
  if (!referenceImage?.data) {
    throw new Error("No reference image was provided.");
  }

  const input = [];

  /*
  ------------------------------------------
  ORIGINAL REFERENCE
  ------------------------------------------
  */

  input.push({
    type: "image",
    mime_type: referenceImage.mimeType || "image/jpeg",
    data: cleanBase64(referenceImage.data),
  });

  /*
  ------------------------------------------
  PREVIOUS TEACHING STAGE
  ------------------------------------------

  If available, this helps the generated stages
  stay visually consistent with the previous stage.
  */

  if (previousStepImage?.data) {
    input.push({
      type: "image",
      mime_type: previousStepImage.mimeType || "image/png",
      data: cleanBase64(previousStepImage.data),
    });
  }

  /*
  ------------------------------------------
  IMAGE GENERATION PROMPT
  ------------------------------------------
  */

  const previousStageInstruction = previousStepImage?.data
    ? `
A second image is also provided.

That image is the previous teaching stage.

Use it ONLY as a continuity reference.

The current image must continue naturally from
that stage rather than randomly redesigning the
subject.
`
    : `
There is no previous teaching stage.

Build this first stage directly from the original
reference.
`;

  const prompt = `
You are generating a visual teaching stage for
Art Mentor's "Teach Me This Artwork" feature.

The artist is learning to draw the ORIGINAL REFERENCE
IMAGE.

The FIRST image provided is ALWAYS the original
reference.

${previousStageInstruction}

==================================================
CURRENT LESSON STEP
==================================================

Step:
${stepNumber} of ${totalSteps}

Title:
${step?.title || "Drawing step"}

Phase:
${step?.phase || "foundation"}

Instruction:
${step?.instruction || ""}

Focus:
${step?.focus || ""}

Check:
${step?.check || ""}

Why it matters:
${step?.whyItMatters || ""}

==================================================
CORE PURPOSE
==================================================

Create a visual representation of what the artist's
drawing should look like AFTER completing THIS STEP.

This is NOT a finished recreation of the reference.

It is an intermediate drawing lesson.

The image should show the construction work that
belongs to the current step.

==================================================
PROGRESSION
==================================================

Early steps should show:

- simple construction shapes
- basic silhouette
- gesture
- axes
- center lines
- large proportions
- simple geometric forms

Middle steps should show:

- major forms
- important features
- overlaps
- perspective
- structural relationships

Later steps may show:

- values
- colors
- important shadows
- secondary details
- texture
- final refinement

Do NOT jump ahead.

If this is an early construction step, DO NOT add
tiny details just because they appear in the reference.

If this is a detail step, preserve the established
structure instead of rebuilding the entire subject.

==================================================
REFERENCE ACCURACY
==================================================

Preserve the visible information from the original
reference as accurately as possible:

- subject identity
- pose
- orientation
- composition
- placement
- major proportions
- silhouette
- important relationships
- visible perspective
- major shapes

Do not invent hidden information.

Do not change the subject into something else.

Do not add objects that are not visible.

Do not change the pose unnecessarily.

==================================================
DRAWING-LESSON STYLE
==================================================

The generated image should look like a clean art
instruction/reference stage.

It may resemble:

- a clean pencil construction
- a drawing study
- a simplified art lesson
- a partially completed sketch
- a value study
- a progressively refined drawing

depending on the current step.

The image should be easy for a learner to compare
against their own drawing.

==================================================
IMPORTANT
==================================================

Do NOT generate:

- written instructions
- labels
- arrows
- numbered callouts
- captions
- watermarks
- logos
- UI
- hands holding pencils
- an artist drawing
- decorative text
- unrelated backgrounds

The image itself should communicate the visual stage.

==================================================
CURRENT STEP CONTROLS THE IMAGE
==================================================

Only include visual information that belongs to
the current step and earlier completed structure.

Do not prematurely reveal later details.

For example:

If the step is "Block in the head":

Show the head construction.

Do NOT show eyelashes, skin texture,
individual hair strands, or tiny highlights.

If the step is "Establish the major shadow":

Show the large shadow grouping.

Do NOT render every tiny texture.

If the step is "Refine the eyes":

Preserve the established head structure and
focus on the eyes.

==================================================
VISUAL CONSISTENCY
==================================================

The generated stage should clearly represent the
SAME reference artwork.

Do not change:

- camera angle
- subject orientation
- major pose
- composition
- proportions

unless the current step explicitly requires a
construction simplification.

==================================================
FINAL REQUIREMENT
==================================================

Generate ONLY the teaching-stage image.

Do not return an explanation.
`;

  /*
  ------------------------------------------
  SEND THE PROMPT TO GEMINI
  ------------------------------------------
  */

  input.push({
    type: "text",
    text: prompt,
  });

  /*
  ------------------------------------------
  GEMINI IMAGE GENERATION
  ------------------------------------------
  */

  const interaction = await ai.interactions.create({
    model: "gemini-3.1-flash-image",
    input,
    response_format: {
      type: "image",
      mime_type: "image/png",
      aspect_ratio: "4:3",
      image_size: "1K",
    },
  });

  const generatedImage = interaction?.output_image;

  if (!generatedImage?.data) {
    throw new Error(
      `No image was generated for teaching step ${stepNumber}.`
    );
  }

  return {
    data: generatedImage.data,
    mimeType: generatedImage.mime_type || "image/png",
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Sketchling backend is running.",
    geminiConfigured: Boolean(apiKey),
  });
});

app.post("/api/mentor", async (req, res) => {
  try {
const {
  mode = "feedback",
  image = null,
  images = null,
  question = "",
  context = {},
  step = null,
  stepNumber = 1,
  totalSteps = 1,
  previousStepImage = null,
} = req.body || {};

    const artistContext = getArtistContext(context);

    /*
    ==========================================
    ASK SKETCHLING
    ==========================================
    */

    if (mode === "question") {
      if (!question.trim()) {
        return res.status(400).json({
          success: false,
          error: "Please provide a question.",
        });
      }

      const pageContext = context?.pageContext || "";
      const currentStep = context?.currentStep || null;
      const currentLesson = context?.currentLesson || null;
      const currentPage = context?.page || "unknown";

      const prompt = `
${SKETCHLING_PERSONALITY}

${artistContext}

==================================================
CURRENT APP CONTEXT
==================================================

The artist is currently using:

Page:
${currentPage}

Current lesson:
${currentLesson || "None"}

Current step:
${currentStep || "None"}

Additional page context:
${pageContext || "None"}

==================================================
IMPORTANT
==================================================

You are the artist's contextual assistant.

You know the information provided above about
the page and what the artist is currently doing.

Use that context when it is relevant.

If the artist asks something about their current
lesson or step, answer specifically about that
lesson or step.

Do NOT pretend to see an image unless an image was
actually provided to you.

Do NOT invent information that is not present in
the supplied context.

==================================================
THE ARTIST'S QUESTION
==================================================

"${question}"

==================================================
RESPONSE STYLE
==================================================

Answer the actual question.

Be clear, useful, friendly and concise.

If the question is about art:
- explain the concept clearly
- give practical advice
- explain WHY when useful
- connect it to the current lesson when relevant

Do not give a motivational speech unless the
artist actually needs encouragement.

Respond naturally as Sketchling.
`;

      const answer = await askGemini(prompt);

      return res.json({
        success: true,
        mode: "question",
        answer,
      });
    }

/*
==========================================
STEP READINESS CHECK
==========================================
*/

if (mode === "readiness") {
  const drawingImage = images?.drawing;
  const currentStep = context?.step || {};
  const previousSteps = Array.isArray(context?.previousSteps)
    ? context.previousSteps
    : [];
  const lesson = context?.lesson || {};

  if (!image?.data || !drawingImage?.data) {
    return res.status(400).json({
      success: false,
      mode: "readiness",
      error: "Please provide both the reference image and your current drawing.",
    });
  }

  if (!currentStep.title && !currentStep.instruction) {
    return res.status(400).json({
      success: false,
      mode: "readiness",
      error: "The current lesson step is missing.",
    });
  }

  const prompt = `
${SKETCHLING_PERSONALITY}

${artistContext}

==================================================
YOUR TASK — CHECK THE ARTIST'S CURRENT STEP
==================================================

You receive TWO images:

IMAGE 1: The original artwork reference.
IMAGE 2: The artist's current drawing.

Compare them carefully and assess whether the artist
is ready to continue to the next drawing step.

This is a learning-readiness assessment, NOT a score
of the artist's talent or the beauty of their artwork.

==================================================
LESSON CONTEXT
==================================================

Lesson title: ${lesson.title || "Drawing lesson"}
Subject: ${lesson.subject || "Not specified"}
Construction method: ${lesson.constructionMethod || "Not specified"}

CURRENT STEP:
${JSON.stringify(currentStep, null, 2)}

PREVIOUS STEPS:
${JSON.stringify(previousSteps, null, 2)}

==================================================
WHAT YOU MUST ASSESS
==================================================

1. Inspect both images before responding.
2. Assess the drawing against the CURRENT STEP'S
   instruction, focus, check, and construction.
3. Consider relevant construction from previous steps.
4. Ignore details and skills that belong to future,
   unfinished steps.
5. Do not require a polished or finished artwork
   when the current task is only construction.
6. If an area is unclear in the photo, acknowledge
   uncertainty instead of inventing a mistake.
7. Give specific, visible evidence from the drawing.
8. Be honest, kind, and practical.

A construction sketch may be ready even when it is
rough. Judge the work according to the purpose of
this stage, not how finished it looks.

For Loomis construction, evaluate only the relevant
current and previous construction stages, such as
the cranium sphere, side plane, head orientation,
center line, brow guideline, and jaw. Do not penalize
the artist for facial details that have not been taught
yet.

==================================================
READINESS STATUS
==================================================

Return exactly one status:

"ready"
Use when the essential requirements of the current
step are sufficiently established to continue.

"almost"
Use when the main structure is present but one or two
meaningful corrections would make the next step easier.

"not_ready"
Use when an important part of the current step is
missing or incorrect enough that moving on would make
later work harder.

Do not demand perfection. Do not mark a step ready
just to encourage the artist.

==================================================
OUTPUT
==================================================

Return ONLY valid JSON with exactly this structure:

{
  "status": "ready",
  "headline": "",
  "summary": "",
  "strengths": [
    {
      "area": "",
      "whatIsWorking": ""
    }
  ],
  "issues": [
    {
      "area": "",
      "severity": "minor",
      "observation": "",
      "whyItMatters": "",
      "whatToFix": ""
    }
  ],
  "nextAction": "",
  "confidence": 0
}

FIELD RULES:

- "status": ready, almost, or not_ready only.
- "headline": short, specific heading for the result.
- "summary": concise overall explanation based on
  the actual drawing and current step.
- "strengths": zero to three specific strengths.
- "issues": zero to three relevant corrections.
- "severity": minor, moderate, or major.
- "nextAction": one clear action the artist can take
  now. If ready, it can be a brief final check before
  continuing.
- "confidence": integer from 0 to 100 reflecting how
  confidently the visible drawing supports this
  assessment.

If the artist's photo is too unclear to judge reliably,
explain that in the summary and lower confidence.

Do not include Markdown fences or additional text.
`;

  try {
    const raw = await askGeminiWithImages(
      prompt,
      image,
      drawingImage
    );

    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let readiness;

    try {
      readiness = JSON.parse(cleaned);
    } catch (parseError) {
      console.error(
        "Could not parse readiness response:",
        raw
      );

      return res.status(500).json({
        success: false,
        mode: "readiness",
        error:
          "Sketchling could not format the readiness result. Please try again.",
      });
    }

    const allowedStatuses = [
      "ready",
      "almost",
      "not_ready",
    ];

    if (!allowedStatuses.includes(readiness?.status)) {
      readiness.status = "almost";
    }

    if (!Array.isArray(readiness.strengths)) {
      readiness.strengths = [];
    }

    if (!Array.isArray(readiness.issues)) {
      readiness.issues = [];
    }

    readiness.strengths = readiness.strengths
      .filter((item) => item && typeof item === "object")
      .slice(0, 3);

    readiness.issues = readiness.issues
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        area: String(item.area || "Correction"),
        severity: ["minor", "moderate", "major"].includes(
          item.severity
        )
          ? item.severity
          : "moderate",
        observation: String(item.observation || ""),
        whyItMatters: String(item.whyItMatters || ""),
        whatToFix: String(item.whatToFix || ""),
      }))
      .slice(0, 3);

    const confidence = Number(readiness.confidence);

    readiness.confidence = Number.isFinite(confidence)
      ? Math.max(0, Math.min(100, Math.round(confidence)))
      : 50;

    readiness.headline = String(
      readiness.headline || "Your step has been checked."
    );

    readiness.summary = String(
      readiness.summary || "Review the feedback before continuing."
    );

    readiness.nextAction = String(
      readiness.nextAction ||
        "Compare your drawing with the current step's check."
    );

    return res.json({
      success: true,
      mode: "readiness",
      readiness,
    });
  } catch (readinessError) {
    console.error(
      "Step readiness check failed:",
      readinessError
    );

    return res.status(500).json({
      success: false,
      mode: "readiness",
      error:
        readinessError?.message ||
        "Sketchling couldn't check this step right now.",
    });
  }
}

    /*
    ==========================================
    REAL PERSONAL ARTWORK FEEDBACK
    ==========================================
    */

    if (mode === "feedback") {
      if (!image?.data) {
        return res.status(400).json({
          success: false,
          error: "No artwork image was provided.",
        });
      }

      const prompt = `
${SKETCHLING_PERSONALITY}

${artistContext}

==================================================
YOUR TASK
==================================================

You have been given an image uploaded by the artist.

DO NOT WRITE A GENERIC ART CRITIQUE.

You must actually inspect the image and build your feedback FROM WHAT YOU SEE.

Imagine that you are sitting beside the artist and they have just handed you this exact drawing.

Your job is to notice things they may not have noticed themselves.

==================================================
STEP 1 — IDENTIFY WHAT YOU ACTUALLY SEE
==================================================

Before writing feedback, internally inspect:

- what the main subject is
- where the subject sits in the frame
- major shapes
- proportions
- pose
- perspective
- construction
- line quality
- edges
- lighting
- shadows
- values
- color relationships
- anatomy if relevant
- background
- negative space
- focal point
- level of detail
- unfinished areas
- visual inconsistencies

Do NOT mention every category.

Only discuss categories that are genuinely relevant to THIS image.

==================================================
STEP 2 — FIND SPECIFIC EVIDENCE
==================================================

Every important criticism MUST be attached to something visible.

BAD:

"Your proportions need work."

GOOD:

"The head feels slightly oversized compared with the torso, especially because the shoulders begin quite low beneath the jaw."

BAD:

"Your shading is good."

GOOD:

"The darkest value is concentrated around the hair and eyes, which naturally pulls my attention toward the face first."

BAD:

"Work on anatomy."

GOOD:

"The forearm becomes noticeably narrow after the elbow, while the hand stays relatively large. That makes the arm feel shorter than it actually is."

Use spatial language whenever possible:

- upper/lower
- left/right
- foreground/background
- near the face
- around the hands
- along the outline
- behind the subject
- near the focal point
- between these shapes

==================================================
STEP 3 — DISTINGUISH OBSERVATION FROM INTERPRETATION
==================================================

An observation is something visible.

An interpretation is what that visual choice causes.

For example:

Observation:
"The left side of the face has a much darker value."

Interpretation:
"That creates strong contrast and makes the face turn away from the light."

Use both when useful.

==================================================
STEP 4 — FIND THE TWO STRONGEST THINGS
==================================================

Do NOT simply choose the two things that are easiest to compliment.

Choose the things that are genuinely working.

Explain:

WHAT is working?

WHERE is it visible?

WHY does it work?

==================================================
STEP 5 — FIND THE TWO MOST IMPORTANT IMPROVEMENTS
==================================================

Do NOT list four or five random weaknesses.

Choose the TWO changes that would make the biggest difference.

Prioritize:

1. structural problems
2. composition problems
3. value/light problems
4. perspective problems
5. anatomy/construction problems
6. distracting detail problems

Do not criticize something merely because it is imperfect.

Ask:

"If the artist fixed this, would the drawing noticeably improve?"

If yes, include it.

==================================================
STEP 6 — MAKE THE FEEDBACK PERSONAL
==================================================

Use the artist context when it actually matters.

If they previously struggled with something and it appears again, connect the two.

For example:

"You mentioned that proportions usually trip you up. I can actually see that showing up here around the shoulders..."

But NEVER force the context into the review.

If the current artwork contradicts their previous weakness, say that too.

For example:

"You've been struggling with proportions, but honestly? The torso is much more convincing here than in your previous work."

This is important.

Sketchling should feel like it REMEMBERS the artist.

==================================================
STEP 7 — GIVE A SPECIFIC NEXT EXERCISE
==================================================

The exercise MUST target the actual problem you found.

BAD:

"Practice anatomy."

GOOD:

"Before your next full drawing, spend 15 minutes drawing only the shoulder-to-elbow-to-wrist structure from three different angles. Ignore clothes and details."

BAD:

"Practice shading."

GOOD:

"Take this same drawing and make a five-value version: white, light gray, midtone, dark, and almost-black. Ignore line details completely."

The exercise should be realistic and specific.

==================================================
STEP 8 — SKETCHLING'S PERSONALITY
==================================================

Only AFTER analyzing the artwork, turn the findings into Sketchling's voice.

The voice should feel like a real mentor talking to the artist.

Not a chatbot pretending to be quirky.

For example:

"Okay, hear me out — I actually wouldn't touch the eyes yet. They're already doing their job. The thing quietly sabotaging the drawing is the shoulder line..."

This is the desired feeling.

==================================================
IMPORTANT RULES
==================================================

NEVER:

- pretend to see something that isn't visible
- invent the artist's intention
- give generic praise
- give generic criticism
- repeat the same feedback every time
- diagnose artistic ability from one image
- claim certainty about AI generation
- make the feedback unnecessarily long
- praise everything

DO:

- be specific
- be honest
- be useful
- refer to visible evidence
- prioritize
- remember the artist
- sound human and conversational

==================================================
AI-GENERATION ASSESSMENT
==================================================

You cannot reliably determine whether an image was AI-generated.

Never claim:

"This is definitely AI."

or:

"This is definitely human-made."

If relevant, describe visible cues and uncertainty.

==================================================
OUTPUT
==================================================

Return ONLY valid JSON.

Use exactly this structure:

{
  "isArtwork": true,
  "artworkType": "",
  "medium": "",
  "observations": [
    {
      "what": "",
      "where": "",
      "effect": ""
    }
  ],
  "strengths": [
    {
      "area": "",
      "whatYouDid": "",
      "whyItWorks": ""
    },
    {
      "area": "",
      "whatYouDid": "",
      "whyItWorks": ""
    }
  ],
  "improvements": [
    {
      "area": "",
      "observation": "",
      "where": "",
      "whyItMatters": "",
      "whatToDo": ""
    },
    {
      "area": "",
      "observation": "",
      "where": "",
      "whyItMatters": "",
      "whatToDo": ""
    }
  ],
  "personalConnection": "",
  "aiGenerationAssessment": {
    "label": "uncertain",
    "confidence": 0,
    "visibleCues": []
  },
  "overallThought": "",
  "nextMission": {
    "title": "",
    "description": "",
    "duration": ""
  }
}

==================================================
FIELD RULES
==================================================

"observations":
Include 2–5 observations that are actually visible.

"strengths":
Exactly 2.

"improvements":
Exactly 2.

"personalConnection":
Only mention previous artist context if it genuinely connects to the current drawing.
Otherwise return an empty string.

"overallThought":
This is the main Sketchling voice.

It should sound like a real mentor who has just looked at THIS artwork.

It can be conversational and slightly playful.

It should NOT simply repeat the strengths and improvements word-for-word.

"nextMission":
Must directly target the most important improvement.

If the artwork is unfinished, the mission may instead help the artist finish the most important structural area.

==================================================
IF THIS IS NOT ARTWORK
==================================================

Set:

"isArtwork": false

Do not pretend it is artwork.

Explain briefly what you can actually see in "overallThought".

Return empty arrays for strengths and improvements.

Now look at the image carefully before responding.
`;

      const raw = await askGemini(prompt, image);

      let analysis;

      try {
        const cleaned = raw
          .replace(/```json/gi, "")
          .replace(/```/g, "")
          .trim();

        analysis = JSON.parse(cleaned);
      } catch (parseError) {
        console.error(
          "❌ Could not parse Sketchling feedback JSON:",
          raw
        );

        analysis = {
          isArtwork: true,
          artworkType: "Artwork",
          medium: "Unknown",
          observations: [
            {
              what: "Sketchling analyzed the uploaded artwork.",
              where: "Overall image",
              effect:
                "The detailed analysis could not be formatted correctly.",
            },
          ],
          strengths: [],
          improvements: [],
          personalConnection: "",
          aiGenerationAssessment: {
            label: "uncertain",
            confidence: 0,
            visibleCues: [],
          },
          overallThought:
            "Hmm... I definitely looked at it, but my feedback got a little tangled on the way out. Let me take another look.",
          nextMission: {
            title: "Take Another Look",
            description:
              "Upload the artwork again so Sketchling can analyze the visible details properly.",
            duration: "5 minutes",
          },
        };
      }

      return res.json({
        success: true,
        mode: "feedback",
        analysis,
      });
    }
/*
==========================================
COMPARE ORIGINAL + COMPLETED ARTWORK
==========================================

The artist uploads:

1. their original artwork
2. their completed/practiced artwork

Sketchling compares the TWO actual images.

This is NOT a similarity checker.

The goal is to identify visible progress,
remaining weaknesses, and the next useful
area to practice.
==========================================
*/

if (mode === "compare") {
  const originalImage = images?.original;
  const completedImage = images?.completed;

  if (!originalImage?.data) {
    return res.status(400).json({
      success: false,
      mode: "compare",
      error:
        "No original artwork was provided.",
    });
  }

  if (!completedImage?.data) {
    return res.status(400).json({
      success: false,
      mode: "compare",
      error:
        "No completed artwork was provided.",
    });
  }

  const prompt = `
${SKETCHLING_PERSONALITY}

${artistContext}

==================================================
YOUR TASK — COMPARE ARTWORK PROGRESS
==================================================

The artist has provided TWO artwork images.

IMAGE 1 = ORIGINAL ARTWORK

IMAGE 2 = COMPLETED / PRACTICED ARTWORK

You MUST inspect BOTH images carefully.

Your job is to determine what visibly changed
between the original and completed artwork.

This is an ART PROGRESS REVIEW.

It is NOT a generic art critique.

It is NOT a similarity detector.

It is NOT a beauty score.

It is NOT a comparison of which image is
"better" in a vague sense.

Focus on observable artistic development.

==================================================
MISSION CONTEXT
==================================================

Current mission:

${context.mission?.title || "Not specified"}

Mission description:

${context.mission?.description || "Not specified"}

Primary skill focus:

${context.primaryFocus || "Not specified"}

Previous analysis:

${JSON.stringify(
  context.previousAnalysis || {},
  null,
  2
)}

Current progress:

${JSON.stringify(
  context.progress || {},
  null,
  2
)}

==================================================
COMPARE THESE AREAS
==================================================

Carefully inspect BOTH images for relevant
differences in:

- proportions
- placement
- silhouette
- construction
- gesture
- perspective
- alignment
- shapes
- anatomy if relevant
- facial features if relevant
- line quality
- form
- value structure
- light and shadow
- color relationships
- composition
- depth
- edges
- detail
- confidence of construction
- clarity of visual relationships

Only discuss categories that are actually
relevant to these artworks.

Do NOT invent differences.

Do NOT claim improvement where there is
no visible evidence.

Do NOT punish the artist for changing something
that was not part of the mission.

==================================================
IMPORTANT PROGRESS RULE
==================================================

The completed artwork does NOT need to be
perfect.

Progress can mean:

- a proportion became more accurate
- a shape became clearer
- construction became stronger
- the pose became more convincing
- forms became more dimensional
- values became more organized
- edges became more intentional
- the artist corrected a previous weakness
- the artist attempted a harder feature
- the drawing became structurally clearer

Recognize meaningful improvement even when
the final drawing is still rough.

==================================================
MISSION-FIRST RULE
==================================================

Pay special attention to the current mission.

If the mission focused on:

proportion

then prioritize visible proportion changes.

If it focused on:

observation

look for more accurate observation.

If it focused on:

form

look for stronger three-dimensional construction.

If it focused on:

light and shadow

look for clearer value grouping.

If it focused on:

line quality

look for changes in confidence, control,
variation, or intentionality.

Do NOT let unrelated imperfections dominate
the review.

==================================================
HONESTY RULE
==================================================

Do not say something improved merely to make
the artist feel good.

Do not say something got worse unless there is
visible evidence.

If progress is mixed, say so.

For example:

"The head placement is more convincing now,
but the shoulder angle still drifts."

That is more useful than:

"Everything improved!"

==================================================
PROGRESS SCORE
==================================================

Provide a progress score from 0 to 100.

IMPORTANT:

This is NOT an image similarity percentage.

It represents how much visible progress was
made toward the CURRENT MISSION'S artistic goal.

Use the score as a broad learning-progress
indicator, not as a judgment of artistic worth.

Consider:

- visible improvement
- mission relevance
- structural changes
- consistency
- successful corrections
- remaining weaknesses

==================================================
SKETCHLING'S THOUGHT
==================================================

Give Sketchling a short natural reaction.

It should sound like a mentor who actually
looked at both drawings.

Do NOT say generic things like:

"Great job!"

Instead mention something specific.

For example:

"Okay... I can actually see the head angle
settling down this time. The shoulder line
is still sneaking away from you, though."

Keep this concise.

==================================================
IMPROVEMENTS
==================================================

Return 2–5 specific things that visibly improved.

Each item should describe:

WHAT changed

and, when useful,

WHY that change matters.

Bad:

"Your drawing improved."

Good:

"The head tilt is closer to the reference,
so the pose reads more naturally."

==================================================
REMAINING WEAKNESSES
==================================================

Return 1–4 specific areas that still need work.

Do not list every flaw.

Prioritize the areas that would make the
largest useful difference to the artist's
next attempt.

==================================================
NEXT FOCUS
==================================================

Choose ONE main area for the artist to focus
on next.

It should be based on:

- the current mission
- visible remaining weaknesses
- the most useful next learning step

Return:

area

reason

==================================================
NEXT MISSION
==================================================

Create ONE practical next mission.

It should build directly from the comparison.

The mission must be achievable.

Do not create an enormous project.

The next mission should contain:

title

description

duration

The duration should be something realistic such as:

"10 minutes"

"15 minutes"

"20 minutes"

"30 minutes"

==================================================
IMPROVEMENT SUMMARY
==================================================

Give one short sentence summarizing the artist's
visible progress.

This will be stored in artist memory.

==================================================
OUTPUT
==================================================

Return ONLY valid JSON.

Use EXACTLY this structure:

{
  "sketchlingThought": "",
  "progressScore": 0,
  "progressLabel": "",
  "improvementSummary": "",
  "improvements": [
    ""
  ],
  "remainingWeaknesses": [
    ""
  ],
  "nextFocus": {
    "area": "",
    "reason": ""
  },
  "nextMission": {
    "title": "",
    "description": "",
    "duration": ""
  }
}

==================================================
FINAL CHECK
==================================================

Before returning the JSON, verify:

1. Did you inspect BOTH images?
2. Did you compare visible changes rather than
   giving generic feedback?
3. Are the improvements actually visible?
4. Are remaining weaknesses specific?
5. Did you prioritize the current mission?
6. Is the progress score about learning progress,
   NOT image similarity?
7. Is the next focus actionable?
8. Is the next mission realistic?
9. Did you avoid inventing anything?
10. Is the response valid JSON only?

Now carefully inspect both artwork images
and produce the progress review.
`;

  try {
    console.log(
      "🔍 Comparing original artwork with completed artwork..."
    );

    const raw = await askGeminiWithImages(
  prompt,
  originalImage,
  completedImage
);

    let review;

    try {
      const cleaned = raw
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      review = JSON.parse(cleaned);
    } catch (parseError) {
      console.error(
        "❌ Could not parse Compare JSON:",
        raw
      );

      return res.status(500).json({
        success: false,
        mode: "compare",
        error:
          "Sketchling compared the drawings, but the progress review could not be formatted correctly.",
      });
    }

    /*
    ------------------------------------------
    BASIC RESPONSE VALIDATION
    ------------------------------------------
    */

    if (!review || typeof review !== "object") {
      return res.status(500).json({
        success: false,
        mode: "compare",
        error:
          "Sketchling did not return a valid progress review.",
      });
    }

    if (!Array.isArray(review.improvements)) {
      review.improvements = [];
    }

    if (
      !Array.isArray(
        review.remainingWeaknesses
      )
    ) {
      review.remainingWeaknesses = [];
    }

    if (
      !review.nextFocus ||
      typeof review.nextFocus !== "object"
    ) {
      review.nextFocus = {
        area:
          context.primaryFocus ||
          "Observation",
        reason:
          "Continue strengthening the main skill from this mission.",
      };
    }

    if (
      !review.nextMission ||
      typeof review.nextMission !== "object"
    ) {
      review.nextMission = {
        title:
          "Practice the Remaining Weakness",
        description:
          "Make another focused drawing that targets the main area Sketchling identified.",
        duration: "15 minutes",
      };
    }

    /*
    ------------------------------------------
    KEEP SCORE IN SAFE RANGE
    ------------------------------------------
    */

    const numericScore = Number(
      review.progressScore
    );

    if (Number.isFinite(numericScore)) {
      review.progressScore = Math.max(
        0,
        Math.min(100, Math.round(numericScore))
      );
    } else {
      review.progressScore = 0;
    }

    if (!review.progressLabel) {
      if (review.progressScore >= 80) {
        review.progressLabel =
          "Strong visible progress.";
      } else if (
        review.progressScore >= 60
      ) {
        review.progressLabel =
          "Clear progress is showing.";
      } else if (
        review.progressScore >= 40
      ) {
        review.progressLabel =
          "You're building the skill.";
      } else {
        review.progressLabel =
          "The practice is starting to take shape.";
      }
    }

    if (!review.improvementSummary) {
      review.improvementSummary =
        review.improvements?.[0] ||
        "The new drawing gives us a clearer picture of what to practice next.";
    }

    if (!review.sketchlingThought) {
      review.sketchlingThought =
        "Okay... I looked at both. There are a few changes worth noticing.";
    }

    console.log(
      "✅ Artwork progress comparison complete."
    );

    return res.json({
      success: true,
      mode: "compare",
      review,
    });
  } catch (compareError) {
    console.error(
      "❌ Compare artwork failed:",
      compareError
    );

    return res.status(500).json({
      success: false,
      mode: "compare",
      error:
        compareError?.message ||
        "Sketchling couldn't compare the artworks right now.",
    });
  }
}
    /*
    ==========================================
    TEACH ARTWORK — CREATE THE LESSON
    ==========================================
    */
/*
==================================================
COMPARE ORIGINAL ARTWORK WITH COMPLETED ARTWORK
==================================================

This is a LEARNING PROGRESS review.

It is NOT an image similarity score.

The goal is to determine what drawing skills
changed between the original artwork and the
completed mission artwork.
==================================================
*/

  if (mode === "teach") {
  if (!image?.data) {
    return res.status(400).json({
      success: false,
      error: "No reference image was provided.",
    });
  }

  const prompt = `
${SKETCHLING_PERSONALITY}

${artistContext}

==================================================
YOUR TASK — TEACH THE ARTIST HOW TO DRAW THIS IMAGE
==================================================

The artist uploaded a reference image because they
want to LEARN HOW TO DRAW IT.

This is an interactive drawing lesson.

You MUST carefully inspect the uploaded reference image.

DO NOT create a generic drawing tutorial.

The lesson must be based specifically on THIS reference.

The artist will have the reference visible beside
the instructions while drawing.

==================================================
CORE PRINCIPLE
==================================================

Turn the actual reference image into a logical,
progressive drawing process.

The artist should build the artwork gradually.

The progression should generally move through:

1. simplest large shapes
2. construction
3. proportions and placement
4. major forms
5. important features
6. values / colors if visible
7. secondary details
8. advanced details
9. final refinement

DO NOT jump directly to advanced details.

==================================================
CONSTRUCTION METHOD
==================================================

First determine what construction method genuinely
fits the reference.

Return EXACTLY ONE of:

"loomis"
"geometric"
"gesture"
"perspective"
"none"

Use "loomis" when the reference contains a human
head, portrait, or face where a Loomis head construction
would genuinely help.

Do NOT choose Loomis simply because the image contains
a person.

For a Loomis portrait lesson, the construction should
progress logically through:

1. head sphere
2. side plane / flattened side of the sphere
3. head orientation
4. vertical center line
5. horizontal brow / eye guideline
6. jaw construction
7. feature placement
8. refinement

The lesson must preserve the actual head tilt and
orientation visible in the reference.

DO NOT simply draw an oval and call it Loomis.

The construction must teach the three-dimensional
orientation of the head.

==================================================
REFERENCE-SPECIFIC ANALYSIS
==================================================

Before generating the lesson, carefully inspect:

- subject
- overall silhouette
- orientation
- perspective
- major shapes
- relative proportions
- placement in the frame
- large forms
- construction
- important features
- light direction
- major shadows
- value groups
- colors if visible
- background if it affects the drawing
- secondary details
- fine details

Only include categories that are genuinely relevant
to THIS reference.

Do not invent details that are unclear.

==================================================
STEP COUNT
==================================================

The exact number of steps should depend on the
complexity of the reference.

A simple object may need fewer steps.

A complicated artwork may need more.

For a portrait using Loomis construction, make sure
the lesson contains enough separate construction
steps to actually teach the method.

Do NOT compress the entire Loomis construction into
one step.

Each step must have ONE primary purpose.

==================================================
WHAT EACH STEP MUST CONTAIN
==================================================

Every step MUST contain:

- title
- phase
- construction
- instruction
- focus
- check
- whyItMatters
- overlay

"phase" MUST be one of:

"foundation"
"construction"
"proportion"
"form"
"features"
"value"
"color"
"detail"
"refinement"

"construction" MUST be one of:

"none"
"loomis_sphere"
"loomis_side_plane"
"loomis_orientation"
"loomis_center_line"
"loomis_brow_line"
"loomis_jaw"
"loomis_features"
"geometric_block"
"gesture"
"perspective"
"refinement"

==================================================
LOOMIS STEP RULES
==================================================

If constructionMethod is "loomis", the early lesson
MUST contain the appropriate construction stages.

A typical portrait progression should look like:

Step 1:
Establish the head sphere.

Step 2:
Add the side plane / cheek plane.

Step 3:
Establish the head orientation and tilt.

Step 4:
Add the vertical center line.

Step 5:
Add the horizontal brow / eye guideline.

Step 6:
Construct the jaw.

Step 7:
Place the major facial features using the
construction lines.

Step 8:
Refine the actual visible features.

Later steps may continue into hair, values,
color, shadows and refinement if those are visible.

IMPORTANT:

Do NOT force every portrait into exactly eight steps.

The actual reference determines the final number.

==================================================
INSTRUCTION
==================================================

Tell the artist exactly what to physically draw.

The artist should be able to act on the instruction
while looking at the reference.

Avoid vague instructions such as:

"Draw the face."

Instead explain the construction action.

For example:

"Start with a light sphere that matches the overall
width and height of the visible cranium. Keep the
construction loose because this shape will be adjusted
later."

==================================================
FOCUS
==================================================

Tell the artist what visual relationship to pay attention to.

Examples:

- angle
- proportion
- alignment
- size relationship
- overlap
- negative space
- light direction
- edge
- value relationship
- head tilt
- center-line direction
- brow-line direction
- jaw width

==================================================
CHECK
==================================================

Give the artist a quick way to decide whether
the current stage is ready before continuing.

For example:

"The sphere should roughly contain the cranium and
the visible face should sit inside the same orientation."

==================================================
WHY IT MATTERS
==================================================

Explain why completing this stage first makes
the later stage easier or more accurate.

==================================================
OVERLAY SYSTEM
==================================================

The "overlay" is NOT a generated image.

It is a set of simple construction marks that the
frontend will render directly over the uploaded
reference image using SVG.

Its purpose is to visually show the artist WHAT TO
CONSTRUCT during the current step.

Use normalized coordinates from 0 to 1000.

Coordinate system:

x = 0 means the left edge of the reference.
x = 1000 means the right edge.

y = 0 means the top edge of the reference.
y = 1000 means the bottom edge.

Only create geometry when it is reasonably supported
by the visible reference.

Do NOT invent extremely precise coordinates for unclear
features.

Each step must contain:

"overlay": {
  "title": "",
  "items": []
}

If no useful overlay is appropriate:

"overlay": null

==================================================
ALLOWED OVERLAY ELEMENTS
==================================================

Each overlay item MUST use one of these types:

"line"
"circle"
"ellipse"
"polyline"
"arc"
"label"

--------------------------------------------------
LINE
--------------------------------------------------

{
  "type": "line",
  "x1": 200,
  "y1": 150,
  "x2": 800,
  "y2": 700
}

--------------------------------------------------
CIRCLE
--------------------------------------------------

{
  "type": "circle",
  "cx": 500,
  "cy": 400,
  "r": 250
}

--------------------------------------------------
ELLIPSE
--------------------------------------------------

{
  "type": "ellipse",
  "cx": 500,
  "cy": 400,
  "rx": 250,
  "ry": 320,
  "rotation": -10
}

--------------------------------------------------
POLYLINE
--------------------------------------------------

{
  "type": "polyline",
  "points": [
    { "x": 300, "y": 600 },
    { "x": 450, "y": 700 },
    { "x": 650, "y": 680 }
  ]
}

--------------------------------------------------
ARC
--------------------------------------------------

{
  "type": "arc",
  "cx": 500,
  "cy": 400,
  "rx": 250,
  "ry": 300,
  "startAngle": 0,
  "endAngle": 180,
  "rotation": 0
}

--------------------------------------------------
LABEL
--------------------------------------------------

{
  "type": "label",
  "x": 500,
  "y": 250,
  "text": "Head sphere"
}

Labels should be used sparingly.

==================================================
OVERLAY RULES
==================================================

Use only as many elements as actually help.

Prefer approximately 1–6 construction elements
per step.

Early construction steps should usually have
clear visual geometry.

Later detail steps may have no overlay.

Do NOT trace the finished artwork.

Do NOT turn the overlay into a finished drawing.

The overlay represents the construction process,
not the final artwork.

==================================================
LOOMIS OVERLAY RULES
==================================================

For a Loomis head, use the overlay to demonstrate
the actual construction.

For example:

loomis_sphere:

- ellipse or circle around the cranium

loomis_side_plane:

- side-plane curve or boundary
- construction ellipse if appropriate

loomis_orientation:

- construction lines showing the actual tilt

loomis_center_line:

- curved or angled vertical center line following
  the visible orientation of the face

loomis_brow_line:

- horizontal/curved guideline following the actual
  brow orientation

loomis_jaw:

- polyline or simple construction shape indicating
  the jaw structure

loomis_features:

- simple feature placement guides

IMPORTANT:

The overlay must follow the visible head in the
reference.

Do not place a perfectly vertical center line on
a head that is visibly tilted.

Do not place a perfectly horizontal brow line if
the visible brow orientation is angled.

==================================================
PROPORTION RULES
==================================================

Do NOT invent measurements that cannot reliably
be determined from the image.

Do NOT claim exact proportions unless visibly
supported by the reference.

Use relative visual relationships instead.

GOOD:

"Compare the width of the head with its height."

GOOD:

"Follow the angle of the brow guideline rather
than forcing it horizontal."

GOOD:

"Check whether the jaw narrows evenly from the
cheek area toward the chin."

BAD:

"The head is exactly 8 cm wide."

BAD:

"The eye is exactly 3.4 cm from the nose."

unless the reference actually provides a scale.

==================================================
SHAPE AND CONSTRUCTION
==================================================

When appropriate, translate visible forms into
simple construction shapes.

Examples:

- circles
- ellipses
- boxes
- cylinders
- spheres
- cones
- center lines
- gesture lines
- axis lines
- simple planes

But ONLY use construction shapes that make sense
for the actual reference.

==================================================
DETAIL RULE
==================================================

Do not tell the artist to draw tiny details before
the larger structure is working.

If the reference contains:

- hair
- fingers
- fabric folds
- leaves
- texture
- tiny highlights
- small decorative elements

save those for appropriate later stages.

==================================================
LIGHT AND COLOR
==================================================

If the reference is shaded:

First establish the major light and dark groups.

Do NOT immediately describe every tiny shadow.

If the reference is colored:

First establish the major color relationships.

Then introduce smaller color shifts and details.

If the image is black and white:

Do not invent colors.

If color information is unclear:

Say so rather than guessing.

==================================================
ACCURACY RULE
==================================================

Every step must be grounded in something visible
in the uploaded reference.

Do not invent:

- hidden anatomy
- unseen objects
- exact measurements
- exact materials
- exact light sources
- artistic intentions
- details that cannot be seen

If something is unclear, describe the uncertainty.

==================================================
TEACHING STYLE
==================================================

The lesson should feel like a human art teacher
guiding the artist step by step.

Sketchling can be warm and slightly playful,
but accuracy comes first.

Do not turn every step into motivational text.

Keep instructions practical.

==================================================
OUTPUT
==================================================

Return ONLY valid JSON.

Use EXACTLY this structure:

{
  "title": "",
  "overview": "",
  "subject": "",
  "complexity": "",
  "constructionMethod": "",
  "steps": [
    {
      "title": "",
      "phase": "",
      "construction": "",
      "instruction": "",
      "focus": "",
      "check": "",
      "whyItMatters": "",
      "overlay": {
        "title": "",
        "items": []
      }
    }
  ]
}

==================================================
FIELD RULES
==================================================

"title":

Give the lesson a useful name based on the
actual reference.

"overview":

Briefly explain what the artist will build.

"subject":

Identify the main visible subject.

"complexity":

Use EXACTLY one of:

"simple"
"moderate"
"complex"

"constructionMethod":

Use EXACTLY ONE of:

"loomis"
"geometric"
"gesture"
"perspective"
"none"

"steps":

Return a logical sequence of genuinely useful steps.

Each step must have ONE primary purpose.

The first steps should establish the large structure.

The later steps should progressively refine it.

The lesson must be specific to the uploaded reference.

==================================================
FINAL CHECK
==================================================

Before returning the JSON, internally verify:

1. Did you actually inspect the uploaded image?
2. Are the steps specific to THIS image?
3. Does the lesson begin with simple structure?
4. If this is a portrait, did you choose Loomis only
   when it genuinely fits?
5. If Loomis is selected, does the lesson actually
   teach sphere → side plane → orientation →
   center line → brow line → jaw → features?
6. Does every construction step have useful overlay
   geometry?
7. Does the overlay match the actual reference?
8. Are proportions described relatively rather than
   invented?
9. Are advanced details saved for later?
10. Does every step have one main purpose?
11. Could an artist actually follow these instructions?
12. Did you avoid inventing anything unclear?
13. Is the response valid JSON only?

Now inspect the reference image carefully and
generate the drawing lesson.
`;

  const raw = await askGemini(prompt, image);

  let guide;

  try {
    const cleaned = raw
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    guide = JSON.parse(cleaned);
  } catch (parseError) {
    console.error(
      "❌ Teach mode returned invalid JSON:",
      raw
    );

    return res.status(500).json({
      success: false,
      error:
        "Sketchling couldn't organize the drawing steps. Please try again.",
    });
  }

  if (
    !guide ||
    !Array.isArray(guide.steps) ||
    guide.steps.length === 0
  ) {
    return res.status(500).json({
      success: false,
      error:
        "Sketchling couldn't create enough drawing steps.",
    });
  }

  /*
  ------------------------------------------
  BASIC TEACH GUIDE VALIDATION
  ------------------------------------------
  */

  const validConstructionMethods = [
    "loomis",
    "geometric",
    "gesture",
    "perspective",
    "none",
  ];

  if (
    !validConstructionMethods.includes(
      guide.constructionMethod
    )
  ) {
    guide.constructionMethod = "none";
  }

  guide.steps = guide.steps.map((step) => {
    if (!step || typeof step !== "object") {
      return {
        title: "Drawing step",
        phase: "foundation",
        construction: "none",
        instruction: "",
        focus: "",
        check: "",
        whyItMatters: "",
        overlay: null,
      };
    }

    const validConstructions = [
      "none",
      "loomis_sphere",
      "loomis_side_plane",
      "loomis_orientation",
      "loomis_center_line",
      "loomis_brow_line",
      "loomis_jaw",
      "loomis_features",
      "geometric_block",
      "gesture",
      "perspective",
      "refinement",
    ];

    if (!validConstructions.includes(step.construction)) {
      step.construction = "none";
    }

    if (
      step.overlay &&
      typeof step.overlay === "object" &&
      Array.isArray(step.overlay.items)
    ) {
      step.overlay.items = step.overlay.items
        .filter((item) => item && typeof item === "object")
        .map((item) => {
          const cleanedItem = { ...item };

          const clamp = (value) =>
            Math.max(
              0,
              Math.min(1000, Number(value) || 0)
            );

          if ("x1" in cleanedItem)
            cleanedItem.x1 = clamp(cleanedItem.x1);

          if ("y1" in cleanedItem)
            cleanedItem.y1 = clamp(cleanedItem.y1);

          if ("x2" in cleanedItem)
            cleanedItem.x2 = clamp(cleanedItem.x2);

          if ("y2" in cleanedItem)
            cleanedItem.y2 = clamp(cleanedItem.y2);

          if ("cx" in cleanedItem)
            cleanedItem.cx = clamp(cleanedItem.cx);

          if ("cy" in cleanedItem)
            cleanedItem.cy = clamp(cleanedItem.cy);

          if ("x" in cleanedItem)
            cleanedItem.x = clamp(cleanedItem.x);

          if ("y" in cleanedItem)
            cleanedItem.y = clamp(cleanedItem.y);

          if ("r" in cleanedItem)
            cleanedItem.r = Math.max(
              0,
              Math.min(
                1000,
                Number(cleanedItem.r) || 0
              )
            );

          if ("rx" in cleanedItem)
            cleanedItem.rx = Math.max(
              0,
              Math.min(
                1000,
                Number(cleanedItem.rx) || 0
              )
            );

          if ("ry" in cleanedItem)
            cleanedItem.ry = Math.max(
              0,
              Math.min(
                1000,
                Number(cleanedItem.ry) || 0
              )
            );

          if (Array.isArray(cleanedItem.points)) {
            cleanedItem.points = cleanedItem.points.map(
              (point) => ({
                x: clamp(point?.x),
                y: clamp(point?.y),
              })
            );
          }

          return cleanedItem;
        })
        .slice(0, 8);
    } else {
      step.overlay = null;
    }

    return step;
  });

  return res.json({
    success: true,
    mode: "teach",
    guide,
  });
}

    /*
    ==========================================
    TEACH STEP IMAGE
    ==========================================

    Generates the visual for ONE selected step.

    This is intentionally separate from "teach" so
    we don't return many large base64 images in one
    response.
    ==========================================
    */

    if (mode === "teach-step-image") {
      if (!image?.data) {
        return res.status(400).json({
          success: false,
          error: "No reference image was provided.",
        });
      }

      if (!step) {
        return res.status(400).json({
          success: false,
          error: "No lesson step was provided.",
        });
      }

      try {
        console.log(
          `🖼️ Generating Teach Me This Artwork image ${stepNumber}/${totalSteps}...`
        );

        const generatedStepImage =
          await generateTeachStepImage({
            referenceImage: image,
            previousStepImage,
            step,
            stepNumber,
            totalSteps,
          });

        console.log(
          `✅ Generated teaching image ${stepNumber}/${totalSteps}`
        );

        return res.json({
          success: true,
          mode: "teach-step-image",
          stepNumber,
          image: generatedStepImage.data,
          imageMimeType: generatedStepImage.mimeType,
        });
      } catch (imageError) {
        console.error(
          `❌ Could not generate teaching image ${stepNumber}:`,
          imageError
        );

        /*
        ------------------------------------------
        GEMINI TEMPORARY OVERLOAD / 503
        ------------------------------------------

        This does NOT mean the lesson failed.

        The image model can temporarily return 503
        when demand is high.

        We explicitly tell the frontend that this
        request can be retried.
        */

        const isOverloaded =
          imageError?.status === 503 ||
          imageError?.statusCode === 503 ||
          imageError?.code === 503 ||
          imageError?.response?.status === 503 ||
          imageError?.message?.includes("503") ||
          imageError?.message
            ?.toLowerCase()
            ?.includes("high demand") ||
          imageError?.message
            ?.toLowerCase()
            ?.includes("unavailable");

        if (isOverloaded) {
          return res.status(503).json({
            success: false,
            mode: "teach-step-image",
            retryable: true,
            error:
              "Sketchling is busy generating visuals right now. Your lesson is safe. Please try again in a moment.",
          });
        }

        return res.status(500).json({
          success: false,
          mode: "teach-step-image",
          retryable: true,
          error:
            imageError?.message ||
            "Sketchling couldn't generate the visual for this step.",
        });
      }
    }

    /*
    ==========================================
    UNKNOWN MODE
    ==========================================
    */

    return res.status(400).json({
      success: false,
      error: "Unknown mentor mode.",
    });
  } catch (error) {
    console.error("❌ Sketchling Gemini error:", error);

    return res.status(500).json({
      success: false,
      error:
        error?.message ||
        "Sketchling couldn't connect to Gemini.",
    });
  }
});

app.listen(PORT, () => {
  console.log("");
  console.log("🎨 Sketchling backend is running!");
  console.log(`🔗 http://localhost:${PORT}`);
  console.log(`💚 Gemini configured: ${Boolean(apiKey)}`);
  console.log("");
});