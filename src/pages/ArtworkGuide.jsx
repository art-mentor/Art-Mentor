
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sketchling from "../engine/Sketchling";
import BackButton from "../components/BackButton";
import {
  generateArtworkGuide,
  checkStepReadiness,
} from "../services/sketchlingAI";
import "./artworkGuide.css";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1024;

const LOADING_MESSAGES = [
  "Sketchling: Let me inspect the big shapes before I start making tiny artistic decisions.",
  "Sketchling: Proportions first. Drama later. I have a process.",
  "Sketchling: I am comparing angles like they owe me money.",
  "Sketchling: The silhouette is the celebrity. Details are the supporting cast.",
  "Sketchling: Measuring visual relationships with my very imaginary ruler.",
  "Sketchling: No random oval shortcuts today. We are doing this properly.",
  "Sketchling: Checking the tilt. A tilted subject deserves a tilted plan.",
  "Sketchling: Big forms, clear landmarks, then the delicious details.",
  "Sketchling: I refuse to let one tiny eyelash distract us from the whole face.",
  "Sketchling: Looking for the shapes hiding underneath the finished artwork.",
  "Sketchling: Every good drawing begins with decisions, not panic.",
  "Sketchling: Mapping the structure so your pencil doesn't have to guess.",
  "Sketchling: Comparing negative spaces. Yes, the empty bits matter too.",
  "Sketchling: Saving the tiny details for their grand entrance.",
  "Sketchling: Checking overlaps and proportions. Very serious pencil business.",
  "Sketchling: The reference is giving clues. I am connecting the dots.",
  "Sketchling: We are building this, not photocopying it. Much more interesting.",
  "Sketchling: One clear stage at a time. Even masterpieces need a plan.",
  "Sketchling: Looking for the light and shadow groups that actually matter.",
  "Sketchling: Almost done studying the structure. My imaginary clipboard is full.",
];

const STORAGE_KEY = "artMentorArtworkGuideSession";

function readGuideSession() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function shuffleMessages(messages) {
  const shuffled = [...messages];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "This image couldn't be opened. Try another PNG, JPG, or WEBP file."
        )
      );
    };

    image.src = url;
  });
}

async function prepareImage(file) {
  if (!file) throw new Error("Choose an image first.");

  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Please choose an image smaller than 15MB.");
  }

  const image = await loadImage(file);

  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.width, image.height)
  );

  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { alpha: true });

  if (!context) {
    throw new Error("Your browser couldn't prepare this image.");
  }

  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error("Image compression failed. Please try again."));
      },
      "image/webp",
      0.88
    );
  });

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () =>
      reject(new Error("The prepared image couldn't be read."));

    reader.readAsDataURL(blob);
  });
}

function clamp(value) {
  return Math.max(0, Math.min(1000, Number(value) || 0));
}

function OverlayItem({ item }) {
  const common = {
    fill: "none",
    stroke: "#8965f5",
    strokeWidth: 3.5,
    vectorEffect: "non-scaling-stroke",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (item.type === "circle") {
    return (
      <circle
        {...common}
        cx={clamp(item.cx)}
        cy={clamp(item.cy)}
        r={clamp(item.r)}
      />
    );
  }

  if (item.type === "ellipse") {
    return (
      <ellipse
        {...common}
        cx={clamp(item.cx)}
        cy={clamp(item.cy)}
        rx={clamp(item.rx)}
        ry={clamp(item.ry)}
        transform={
          item.rotation
            ? `rotate(${item.rotation} ${clamp(item.cx)} ${clamp(item.cy)})`
            : undefined
        }
      />
    );
  }

  if (item.type === "line") {
    return (
      <line
        {...common}
        x1={clamp(item.x1)}
        y1={clamp(item.y1)}
        x2={clamp(item.x2)}
        y2={clamp(item.y2)}
      />
    );
  }

  if (["polygon", "polyline", "region"].includes(item.type)) {
    const points = (item.points || [])
      .map((point) => `${clamp(point.x)},${clamp(point.y)}`)
      .join(" ");

    if (item.type === "polygon" || item.type === "region") {
      return (
        <polygon
          {...common}
          points={points}
          fill="rgba(137, 101, 245, 0.14)"
        />
      );
    }

    return <polyline {...common} points={points} />;
  }

  if (item.type === "arc") {
    const start = (Number(item.startAngle) || 0) * (Math.PI / 180);
    const end = (Number(item.endAngle) || 0) * (Math.PI / 180);
    const cx = clamp(item.cx);
    const cy = clamp(item.cy);
    const rx = clamp(item.rx);
    const ry = clamp(item.ry);

    const x1 = cx + rx * Math.cos(start);
    const y1 = cy + ry * Math.sin(start);
    const x2 = cx + rx * Math.cos(end);
    const y2 = cy + ry * Math.sin(end);

    const largeArc = Math.abs(end - start) > Math.PI ? 1 : 0;

    return (
      <path
        {...common}
        d={`M ${x1} ${y1} A ${rx} ${ry} ${Number(item.rotation) || 0} ${largeArc} 1 ${x2} ${y2}`}
      />
    );
  }

  if (item.type === "label") {
    return (
      <text
        x={clamp(item.x)}
        y={clamp(item.y)}
        fill="#5d3fb8"
        fontSize="26"
        fontWeight="800"
        paintOrder="stroke"
        stroke="#fff"
        strokeWidth="6"
      >
        {item.text || item.label || ""}
      </text>
    );
  }

  return null;
}

function ConstructionOverlay({ visualGuide }) {
  const items = visualGuide?.items || visualGuide?.elements || [];

  if (!items.length) return null;

  return (
    <svg
      className="ag-construction-overlay"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-label="Construction geometry overlay"
    >
      {items.map((item, index) => (
        <OverlayItem key={`${item.type}-${index}`} item={item} />
      ))}
    </svg>
  );
}

function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="ag-error-banner" role="status" aria-live="polite">
      <div className="ag-error-badge">✦</div>

      <div className="ag-error-content">
        <strong>Sketchling hit a small studio delay</strong>
        <p>{message}</p>
        <p>Your reference image is still saved.</p>
      </div>

      {onDismiss && (
        <button
          type="button"
          className="ag-error-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
}

export default function ArtworkGuide() {
  const navigate = useNavigate();

  const referenceInputRef = useRef(null);
  const drawingInputRef = useRef(null);
  const guideAbortRef = useRef(null);

  const [initialSession] = useState(() => readGuideSession());

  const [reference, setReference] = useState(
    initialSession.reference || ""
  );

  const [referenceName, setReferenceName] = useState(
    initialSession.referenceName || ""
  );

  const [guide, setGuide] = useState(initialSession.guide || null);

  const [activeStep, setActiveStep] = useState(
    initialSession.activeStep || 0
  );

  const [showOverlay, setShowOverlay] = useState(true);
  const [showCheckpoint, setShowCheckpoint] = useState(false);

  const [drawing, setDrawing] = useState(
    initialSession.drawing || ""
  );

  const [readiness, setReadiness] = useState(
    initialSession.readiness || null
  );

  const [generating, setGenerating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);

  const [sessionMessages, setSessionMessages] = useState(() =>
    shuffleMessages(LOADING_MESSAGES)
  );

  const [error, setError] = useState("");
  const [checkpointError, setCheckpointError] = useState("");

  const steps = guide?.steps || [];
  const step = steps[activeStep] || null;

  const progress = steps.length
    ? Math.round(((activeStep + 1) / steps.length) * 100)
    : 0;

  // Preserve the reference, generated lesson and progress across navigation
  // and page refreshes. Only Cancel Reference clears this saved session.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          reference,
          referenceName,
          guide,
          activeStep,
          drawing,
          readiness,
        })
      );
    } catch (storageError) {
      console.warn(
        "Artwork Guide session could not be fully saved:",
        storageError
      );
    }
  }, [
    reference,
    referenceName,
    guide,
    activeStep,
    drawing,
    readiness,
  ]);

  // Each dialogue is shown once during a generation session.
  useEffect(() => {
    if (!generating) {
      setLoadingIndex(0);
      return undefined;
    }

    const timer = window.setInterval(() => {
      setLoadingIndex((current) =>
        Math.min(current + 1, sessionMessages.length)
      );
    }, 2400);

    return () => window.clearInterval(timer);
  }, [generating, sessionMessages.length]);

  async function handleReference(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    try {
      setError("");

      const prepared = await prepareImage(file);

      setReference(prepared);
      setReferenceName(file.name);

      setGuide(null);
      setActiveStep(0);

      setDrawing("");
      setReadiness(null);

      setShowCheckpoint(false);
      setCheckpointError("");
    } catch (uploadError) {
      setError(
        uploadError.message || "The image couldn't be prepared."
      );
    }
  }

  async function createGuide() {
    if (!reference || generating) return;

    setGenerating(true);
    setError("");

    setSessionMessages(shuffleMessages(LOADING_MESSAGES));
    setReadiness(null);

    const controller = new AbortController();
    guideAbortRef.current = controller;

    try {
      const result = await generateArtworkGuide(
        reference,
        {
          referenceName,
          maxSteps: 7,
        },
        {
          signal: controller.signal,
        }
      );

      if (!result?.steps?.length) {
        throw new Error("Sketchling returned an incomplete lesson.");
      }

      setGuide(result);
      setActiveStep(0);
    } catch (guideError) {
      if (!controller.signal.aborted) {
        console.error("Artwork Guide generation failed:", guideError);

        setError(
          "The lesson could not be completed because the studio service is temporarily unavailable. Your reference is safe."
        );
      }
    } finally {
      if (guideAbortRef.current === controller) {
        guideAbortRef.current = null;
      }

      setGenerating(false);
    }
  }

  async function handleDrawingUpload(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    try {
      setCheckpointError("");
      setReadiness(null);

      setDrawing(await prepareImage(file));
    } catch (uploadError) {
      setCheckpointError(
        uploadError.message || "The drawing couldn't be prepared."
      );
    }
  }

  async function checkCurrentStep() {
    if (!drawing || !step || !reference || checking) {
      setCheckpointError(
        "Upload a photo of your current sketch first."
      );
      return;
    }

    setChecking(true);
    setCheckpointError("");
    setReadiness(null);

    try {
      const result = await checkStepReadiness(
        reference,
        drawing,
        step,
        steps.slice(0, activeStep),
        {
          title: guide.title,
          subject: guide.subject,
          constructionMethod: guide.constructionMethod,
        }
      );

      if (!result || typeof result !== "object") {
        throw new Error("No feedback came back.");
      }

      setReadiness(result);
    } catch (checkError) {
      console.error("Artwork Guide checkpoint failed:", checkError);

      setCheckpointError(
        "Sketchling couldn't complete the check right now. Your reference and lesson are safe."
      );
    } finally {
      setChecking(false);
    }
  }

  function changeStep(nextStep) {
    if (!steps[nextStep]) return;

    setActiveStep(nextStep);

    // The reference is preserved. The checkpoint photo belongs to its
    // individual step, so clear it when moving to another stage.
    setDrawing("");
    setReadiness(null);
    setCheckpointError("");
    setShowCheckpoint(false);
  }

  function cancelReference() {
    guideAbortRef.current?.abort();

    setGenerating(false);

    setReference("");
    setReferenceName("");

    setGuide(null);
    setActiveStep(0);

    setDrawing("");
    setReadiness(null);

    setShowCheckpoint(false);
    setError("");
    setCheckpointError("");

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // The visible state is still cleared if storage is unavailable.
    }
  }

  function resetGuide() {
    // Start a new lesson using the same uploaded reference.
    // This does not remove the reference image.
    setGuide(null);
    setActiveStep(0);

    setDrawing("");
    setReadiness(null);

    setShowCheckpoint(false);
    setError("");
    setCheckpointError("");
  }

  return (
    <main className="ag-shell">
      <header className="ag-header">
        <div>
          <div className="drawing-compare-back-row">
            <BackButton />
          </div>

          <span className="ag-eyebrow">ART MENTOR STUDIO</span>

          <h1>Artwork Guide</h1>

          <p>
            Break down your actual reference into clear, buildable drawing stages.
          </p>
        </div>

        <div
          className="ag-header-actions"
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            justifyContent: "flex-end",
          }}
        >
          {reference && (
            <button
              type="button"
              className="ag-ghost-btn"
              onClick={cancelReference}
            >
              Cancel reference
            </button>
          )}

          {guide && (
            <button
              type="button"
              className="ag-ghost-btn"
              onClick={resetGuide}
            >
              + New Guide
            </button>
          )}
        </div>
      </header>

      {/* REFERENCE UPLOAD */}

      {!guide && !generating && (
        <section className="ag-setup-grid">
          <div className="ag-card ag-upload-box">
            <span className="ag-pill">STEP 01 · REFERENCE</span>

            <h2>What are we studying today?</h2>

            <p className="ag-subtext">
              Upload a photo, painting, or sketch. Art Mentor will analyze its
              proportions and map out your construction steps.
            </p>

            <input
              ref={referenceInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={handleReference}
            />

            {!reference ? (
              <button
                type="button"
                className="ag-dropzone"
                onClick={() => referenceInputRef.current?.click()}
              >
                <span className="ag-drop-icon">＋</span>
                <strong>Drop or choose a reference image</strong>
                <span>PNG, JPG, or WEBP · Up to 15MB</span>
              </button>
            ) : (
              <div className="ag-preview-strip">
                <img src={reference} alt="Reference preview" />

                <div className="ag-preview-details">
                  <strong>
                    {referenceName || "Reference image"}
                  </strong>

                  <span>Optimized and ready for analysis</span>

                  <div
                    className="ag-preview-actions"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 12,
                      marginTop: 8,
                    }}
                  >
                    <button
                      type="button"
                      className="ag-link-btn"
                      onClick={() => referenceInputRef.current?.click()}
                    >
                      Change image
                    </button>

                    <button
                      type="button"
                      className="ag-link-btn"
                      onClick={cancelReference}
                    >
                      Cancel reference
                    </button>
                  </div>
                </div>
              </div>
            )}

            <ErrorBanner
              message={error}
              onDismiss={() => setError("")}
            />

            <div className="ag-setup-footer">
              <small>
                Images are automatically resized for faster analysis.
              </small>

              <button
                type="button"
                className="ag-primary-btn"
                disabled={!reference || generating}
                onClick={createGuide}
              >
                Build Drawing Guide →
              </button>
            </div>
          </div>

          <aside className="ag-card ag-info-card">
            <div className="ag-info-badge">✦</div>

            <h3>Built around what you actually see.</h3>

            <p>
              Instead of generic rules, your guide maps the angles,
              landmarks, and proportions inside your chosen image.
            </p>

            <ul className="ag-checklist">
              <li>
                <span>01</span> Find primary gesture and envelope
              </li>
              <li>
                <span>02</span> Establish proportional landmarks
              </li>
              <li>
                <span>03</span> Check your progress at any step
              </li>
            </ul>
          </aside>
        </section>
      )}

      {/* GENERATING STATE */}

      {generating && (
        <section
          className="ag-card ag-loading-panel"
          role="status"
          aria-live="polite"
        >
          <div className="ag-spinner" />

          <span className="ag-eyebrow">ANALYZING STRUCTURE</span>

          <h2>
            {sessionMessages[loadingIndex] ||
              "Sketchling: Still checking the reference carefully. Good instructions are worth getting right."}
          </h2>

          <p>
            Mapping construction lines and preparing your lesson...
          </p>

          {reference && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginTop: 18,
              }}
            >
              <img
                src={reference}
                alt="Your saved reference"
                style={{
                  width: 104,
                  height: 104,
                  objectFit: "contain",
                  borderRadius: 12,
                  border: "1px solid #e8e1f2",
                  background: "#fff",
                }}
              />

              <span style={{ color: "#62596f", fontSize: 13 }}>
                Your reference stays here while Sketchling builds the lesson.
              </span>
            </div>
          )}
        </section>
      )}

      {/* INTERACTIVE STUDIO LESSON */}

      {guide && step && !generating && (
        <div className="ag-studio">
          <ErrorBanner
            message={error}
            onDismiss={() => setError("")}
          />

          <section className="ag-card ag-lesson-banner">
            <div className="ag-lesson-meta">
              <span className="ag-eyebrow">GUIDED STUDY</span>

              <h2>{guide.title || "Custom Drawing Guide"}</h2>

              <p>{guide.overview}</p>

              <div className="ag-tags">
                {guide.subject && <span>{guide.subject}</span>}

                {(guide.complexity || guide.difficulty) && (
                  <span>
                    {guide.complexity || guide.difficulty}
                  </span>
                )}

                {guide.estimatedTotalMinutes > 0 && (
                  <span>~{guide.estimatedTotalMinutes} mins</span>
                )}
              </div>
            </div>

            <div className="ag-progress-box">
              <div className="ag-progress-numbers">
                <strong>
                  Step {activeStep + 1} <span>of {steps.length}</span>
                </strong>

                <span>{progress}%</span>
              </div>

              <div className="ag-progress-bar">
                <div style={{ width: `${progress}%` }} />
              </div>
            </div>
          </section>

          {/* LESSON STAGE SELECTOR */}

          <nav className="ag-step-tabs" aria-label="Lesson stages">
            {steps.map((item, index) => {
              const isCurrent = index === activeStep;
              const isDone = index < activeStep;

              return (
                <button
                  key={`${item.title}-${index}`}
                  type="button"
                  className={`ag-step-tab ${isCurrent ? "is-active" : ""} ${
                    isDone ? "is-done" : ""
                  }`}
                  onClick={() => changeStep(index)}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  <span className="ag-tab-num">
                    {isDone ? "✓" : index + 1}
                  </span>

                  <span className="ag-tab-title">{item.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="ag-workbench">
            {/* REFERENCE IMAGE AND CONSTRUCTION OVERLAY */}

            <aside className="ag-card ag-canvas-pane">
              <div className="ag-pane-header">
                <div>
                  <span className="ag-eyebrow">REFERENCE VIEW</span>
                  <h3>Visual Construction</h3>
                </div>

                {step.overlay?.items?.length > 0 && (
                  <button
                    type="button"
                    className={`ag-overlay-toggle ${
                      showOverlay ? "is-on" : ""
                    }`}
                    onClick={() => setShowOverlay((value) => !value)}
                  >
                    {showOverlay ? "Hide Guides" : "Show Guides"}
                  </button>
                )}
              </div>

              <div className="ag-image-stage">
                <img src={reference} alt="Reference study" />

                <ConstructionOverlay
                  visualGuide={showOverlay ? step.overlay : null}
                />
              </div>

              {step.overlay?.title && (
                <p className="ag-stage-caption">
                  {step.overlay.title}
                </p>
              )}

              {guide.importantObservations?.length > 0 && (
                <details className="ag-accordion">
                  <summary>Key structural notes</summary>

                  <ul>
                    {guide.importantObservations.map((observation, index) => (
                      <li key={index}>{observation}</li>
                    ))}
                  </ul>
                </details>
              )}
            </aside>

            {/* STEP INSTRUCTIONS AND CHECKPOINT */}

            <section className="ag-card ag-action-pane">
              <div className="ag-step-header">
                <span className="ag-pill">
                  STAGE {String(activeStep + 1).padStart(2, "0")}
                </span>

                <span className="ag-time-est">
                  ~{step.estimatedMinutes || 5} min
                </span>
              </div>

              <h2>{step.title}</h2>

              {step.construction && (
                <div className="ag-block ag-block-highlight">
                  <span className="ag-eyebrow">1. STRUCTURAL SETUP</span>
                  <p>{step.construction}</p>
                </div>
              )}

              <div className="ag-block">
                <span className="ag-eyebrow">2. ACTION TO TAKE</span>
                <p>{step.instruction}</p>
              </div>

              {step.focus && (
                <div className="ag-callout">
                  <span>✦</span>

                  <div>
                    <strong>Watch closely for:</strong>
                    <p>{step.focus}</p>
                  </div>
                </div>
              )}

              <div className="ag-details-group">
                {step.check && (
                  <details className="ag-accordion">
                    <summary>Self-check tip</summary>
                    <p>{step.check}</p>
                  </details>
                )}

                {step.whyItMatters && (
                  <details className="ag-accordion">
                    <summary>Why this stage matters</summary>
                    <p>{step.whyItMatters}</p>
                  </details>
                )}
              </div>

              {/* STEP CHECKPOINT */}

              <div className="ag-checkpoint-box">
                <button
                  type="button"
                  className="ag-checkpoint-trigger"
                  onClick={() => setShowCheckpoint((value) => !value)}
                  aria-expanded={showCheckpoint}
                >
                  <div>
                    <strong>Check my sketch for this step</strong>
                    <small>
                      Upload a quick photo to verify your proportions
                    </small>
                  </div>

                  <span className="ag-expand-icon">
                    {showCheckpoint ? "−" : "+"}
                  </span>
                </button>

                {showCheckpoint && (
                  <div className="ag-checkpoint-drawer">
                    <input
                      ref={drawingInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      onChange={handleDrawingUpload}
                    />

                    {drawing ? (
                      <div className="ag-sketch-preview">
                        <img src={drawing} alt="Your progress sketch" />

                        <div>
                          <strong>Sketch uploaded</strong>

                          <button
                            type="button"
                            className="ag-link-btn"
                            onClick={() => drawingInputRef.current?.click()}
                          >
                            Replace photo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="ag-mini-dropzone"
                        onClick={() => drawingInputRef.current?.click()}
                      >
                        <span>＋ Upload current sketch</span>
                      </button>
                    )}

                    <ErrorBanner
                      message={checkpointError}
                      onDismiss={() => setCheckpointError("")}
                    />

                    <button
                      type="button"
                      className="ag-primary-btn ag-full-btn"
                      disabled={!drawing || checking}
                      onClick={checkCurrentStep}
                    >
                      {checking
                        ? "Evaluating step..."
                        : "Evaluate This Step"}
                    </button>

                    {readiness && (
                      <div
                        className={`ag-feedback-card status-${
                          readiness.status || "almost"
                        }`}
                      >
                        <span className="ag-eyebrow">
                          {readiness.status === "ready"
                            ? "READY FOR NEXT STAGE"
                            : readiness.status === "not_ready"
                            ? "ADJUST BEFORE CONTINUING"
                            : "LOOKING GOOD · MINOR TWEAK"}
                        </span>

                        <h4>{readiness.headline || "Step Feedback"}</h4>
                        <p>{readiness.summary}</p>

                        {readiness.strengths?.length > 0 && (
                          <div className="ag-feedback-list">
                            <strong>Working well:</strong>

                            <ul>
                              {readiness.strengths.map((strength, index) => (
                                <li key={index}>
                                  {strength.area
                                    ? `${strength.area}: `
                                    : ""}
                                  {strength.whatIsWorking ||
                                    strength.observation}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {readiness.issues?.length > 0 && (
                          <div className="ag-feedback-list">
                            <strong>To adjust:</strong>

                            <ul>
                              {readiness.issues.map((issue, index) => (
                                <li key={index}>
                                  {issue.area ? `${issue.area}: ` : ""}
                                  {issue.whatToFix || issue.observation}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {readiness.nextAction && (
                          <p className="ag-next-tip">
                            <strong>Next move:</strong>{" "}
                            {readiness.nextAction}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* STEP NAVIGATION */}

              <div className="ag-step-footer">
                <button
                  type="button"
                  className="ag-secondary-btn"
                  disabled={activeStep === 0}
                  onClick={() => changeStep(activeStep - 1)}
                >
                  ← Previous
                </button>

                {activeStep < steps.length - 1 ? (
                  <button
                    type="button"
                    className="ag-primary-btn"
                    onClick={() => changeStep(activeStep + 1)}
                  >
                    Next Stage →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ag-primary-btn"
                    onClick={() => navigate("/compare-my-drawing")}
                  >
                    Compare Final Drawing →
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      <Sketchling
        context={{
          page: "artwork-guide",
          hasReference: Boolean(reference),
          currentStep: step,
          currentLesson: guide,
        }}
      />
    </main>
  );
}
