import { useEffect, useMemo, useRef, useState } from "react";
import Sketchling from "../engine/Sketchling";
import { compareReferenceArtwork } from "../services/compareReferenceArtwork";
import "../components/compareMyDrawing.css";

const FOCUS_OPTIONS = [
  { id: "proportions", label: "Proportions" },
  { id: "shading", label: "Values & shading" },
  { id: "overall", label: "Overall review" },
];

const LOADING_MESSAGES = [
  "Sketchling has put on its detective glasses.",
  "Two pictures. One artistic mystery.",
  "The ruler has been summoned. Checking proportions!",
  "Interrogating the shadows. They look suspicious.",
  "Your lines are telling a story. Let's read it.",
  "Tiny details, big discoveries!",
  "No grades here. Just serious art detective work.",
  "The angles are under investigation.",
  "The pixels are cooperating. Probably.",
  "Comparing masterpieces. Very official business.",
  "Consulting the imaginary art professor.",
  "The reference and your pencil are having a meeting.",
  "Looking for the little changes that matter.",
  "Sketchling is checking whether those shadows behave.",
  "A careful look now can save you ten redraws later.",
  "Almost there. The art detective is thinking!",
];

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DB_NAME = "art-mentor-compare";
const DB_VERSION = 1;
const PROJECT_ID = "active-compare-project";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Your browser does not support saved drawing history."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("projects")) {
        db.createObjectStore("projects", { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getProject() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("projects", "readonly");
    const request = transaction.objectStore("projects").get(PROJECT_ID);

    request.onsuccess = () => {
      resolve(request.result || null);
      db.close();
    };

    request.onerror = () => {
      reject(request.error);
      db.close();
    };
  });
}

async function putProject(project) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("projects", "readwrite");

    transaction.objectStore("projects").put({
      ...project,
      id: PROJECT_ID,
      updatedAt: Date.now(),
    });

    transaction.oncomplete = () => {
      resolve();
      db.close();
    };

    transaction.onerror = () => {
      reject(transaction.error);
      db.close();
    };

    transaction.onabort = () => {
      reject(transaction.error);
      db.close();
    };
  });
}

async function eraseProject() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("projects", "readwrite");
    transaction.objectStore("projects").delete(PROJECT_ID);

    transaction.oncomplete = () => {
      resolve();
      db.close();
    };

    transaction.onerror = () => {
      reject(transaction.error);
      db.close();
    };
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Please choose an image."));
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      reject(new Error("Please upload a JPG, PNG or WEBP image."));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      reject(new Error("Please choose an image smaller than 10MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The image could not be read."));
        return;
      }
      resolve(reader.result);
    };

    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function formatDate(date) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  } catch {
    return "Saved version";
  }
}

function UploadPanel({
  title,
  description,
  image,
  onUpload,
  onRemove,
  inputRef,
  persistent = false,
}) {
  const [dragging, setDragging] = useState(false);

  function handleFile(file) {
    if (file) onUpload(file);
  }

  return (
    <section
      className={`drawing-upload-panel ${dragging ? "is-dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFile(event.dataTransfer.files?.[0]);
      }}
    >
      <div className="drawing-upload-heading">
        <div>
          <span className="drawing-upload-overline">{title}</span>
          <p>{description}</p>
          {persistent && image && (
            <small className="drawing-persistent-note">
              Your reference stays saved until you remove it.
            </small>
          )}
        </div>

        {image && (
          <button
            type="button"
            className="drawing-remove"
            onClick={onRemove}
          >
            Remove
          </button>
        )}
      </div>

      {image ? (
        <div className="drawing-preview-button">
          <img src={image} alt={title} />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
          >
            Change image
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="drawing-dropzone"
          onClick={() => inputRef.current?.click()}
        >
          <span className="drawing-drop-icon">＋</span>
          <strong>Upload image</strong>
          <small>PNG, JPG or WEBP · Up to 10MB</small>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          handleFile(file);
        }}
      />
    </section>
  );
}

function ReviewResults({
  review,
  versionNumber,
  progression,
}) {
  if (!review) return null;

  return (
    <section className="drawing-review-results" aria-live="polite">
      <header>
        <span className="drawing-compare-kicker">
          VERSION {versionNumber} FEEDBACK
        </span>
        <h2>Here's what I noticed.</h2>
        <p>{review.summary}</p>
      </header>

      {progression && (
        <section className="drawing-result-section">
          <div className="drawing-result-heading">
            <span className="drawing-result-index">↗</span>
            <div>
              <span className="drawing-compare-kicker">YOUR PROGRESS</span>
              <h3>What changed since your last attempt</h3>
            </div>
          </div>

          {progression.noticedChanges?.length ? (
            <ul className="drawing-progression-list">
              {progression.noticedChanges.map((item, index) => (
                <li key={index}>
                  {typeof item === "string" ? item : JSON.stringify(item)}
                </li>
              ))}
            </ul>
          ) : (
            <p>Sketchling couldn't confidently identify a specific change yet.</p>
          )}

          {progression.stillToWorkOn?.length > 0 && (
            <>
              <h4>Keep working on</h4>
              <ul className="drawing-progression-list">
                {progression.stillToWorkOn.map((item, index) => (
                  <li key={index}>
                    {typeof item === "string" ? item : JSON.stringify(item)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}

      {review.strengths?.length > 0 && (
        <section className="drawing-result-section">
          <div className="drawing-result-heading">
            <span className="drawing-result-index">01</span>
            <div>
              <span className="drawing-compare-kicker">KEEP THESE</span>
              <h3>What's working</h3>
            </div>
          </div>

          <div className="drawing-strength-list">
            {review.strengths.map((item, index) => (
              <p key={index}>
                {typeof item === "string" ? item : JSON.stringify(item)}
              </p>
            ))}
          </div>
        </section>
      )}

      <section className="drawing-result-section">
        <div className="drawing-result-heading">
          <span className="drawing-result-index">02</span>
          <div>
            <span className="drawing-compare-kicker">YOUR NEXT CORRECTIONS</span>
            <h3>What to improve first</h3>
          </div>
        </div>

        <div className="drawing-priority-list">
          {(review.priorities || []).map((item, index) => (
            <article className="drawing-priority-card" key={index}>
              <span className="drawing-priority-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h4>{item.area || `Correction ${index + 1}`}</h4>
                {item.referenceObservation && (
                  <p><b>In the reference:</b> {item.referenceObservation}</p>
                )}
                {item.drawingObservation && (
                  <p><b>In your drawing:</b> {item.drawingObservation}</p>
                )}
                {item.whyItMatters && (
                  <p><b>Why it matters:</b> {item.whyItMatters}</p>
                )}
                {item.correction && (
                  <p><b>Try this:</b> {item.correction}</p>
                )}
                {typeof item === "string" && <p>{item}</p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      {review.why && (
        <section className="drawing-principle">
          <span className="drawing-compare-kicker">THE ART PRINCIPLE</span>
          <p>{review.why}</p>
        </section>
      )}

      {review.nextSteps?.length > 0 && (
        <section className="drawing-result-section">
          <div className="drawing-result-heading">
            <span className="drawing-result-index">03</span>
            <div>
              <span className="drawing-compare-kicker">PUT IT INTO PRACTICE</span>
              <h3>What to try next</h3>
            </div>
          </div>
          <ol className="drawing-next-steps">
            {review.nextSteps.map((step, index) => (
              <li key={index}>
                {typeof step === "string" ? step : JSON.stringify(step)}
              </li>
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}

function ComparisonSkeleton() {
  return (
    <section className="drawing-review-skeleton">
      <div className="skeleton-line skeleton-line-short" />
      <div className="skeleton-line skeleton-line-title" />
      <div className="skeleton-line skeleton-line-wide" />
      <div className="skeleton-grid">
        {[1, 2].map((item) => (
          <div className="skeleton-card" key={item}>
            <div className="skeleton-line skeleton-line-medium" />
            <div className="skeleton-line" />
            <div className="skeleton-line skeleton-line-wide" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function CompareMyDrawing() {
  const referenceInput = useRef(null);
  const drawingInput = useRef(null);

  const [reference, setReference] = useState("");
  const [drawing, setDrawing] = useState("");
  const [versions, setVersions] = useState([]);
  const [selectedVersionId, setSelectedVersionId] = useState(null);
  const [focus, setFocus] = useState("overall");
  const [view, setView] = useState("side");
  const [opacity, setOpacity] = useState(50);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(true);
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      try {
        const saved = await getProject();
        if (cancelled) return;

        if (saved) {
          setReference(saved.reference || "");
          setDrawing(saved.draftDrawing || "");
          setVersions(Array.isArray(saved.versions) ? saved.versions : []);

          const latest = saved.versions?.at(-1);
          if (latest) setReview(latest.review || null);
        }
      } catch (err) {
        if (!cancelled) {
          setStorageWarning(err.message || "Saved history could not be loaded.");
        }
      } finally {
        if (!cancelled) setRestoring(false);
      }
    }

    restore();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (restoring) return;

    putProject({
      reference,
      draftDrawing: drawing,
      versions,
    }).catch((err) => {
      setStorageWarning(err.message || "Your changes could not be saved.");
    });
  }, [reference, drawing, versions, restoring]);

  useEffect(() => {
    if (!loading) return undefined;

    const timer = window.setInterval(() => {
      setLoadingIndex((current) => (current + 1) % LOADING_MESSAGES.length);
    }, 1900);

    return () => window.clearInterval(timer);
  }, [loading]);

  const latestVersion = versions.at(-1) || null;

  const selectedVersion = useMemo(
    () => versions.find((item) => item.id === selectedVersionId) || null,
    [versions, selectedVersionId]
  );

  const displayedDrawing =
    selectedVersion?.image ||
    drawing ||
    latestVersion?.image ||
    "";

  const displayedReview = selectedVersion
    ? selectedVersion.review
    : review || latestVersion?.review || null;

  const displayedNumber = selectedVersion
    ? versions.findIndex((item) => item.id === selectedVersion.id) + 1
    : versions.length;

  const progression = displayedReview?.progression || null;

  async function uploadImage(file, type) {
    try {
      const image = await loadImage(file);

      if (type === "reference" && reference) {
        const confirmed = window.confirm(
          "Replace the reference? Existing versions and feedback will be cleared so they aren't attached to the wrong artwork."
        );

        if (!confirmed) return;

        setVersions([]);
        setDrawing("");
        setReview(null);
      }

      if (type === "reference") setReference(image);
      else setDrawing(image);

      setSelectedVersionId(null);
      setReview(null);
      setError("");
      setStorageWarning("");
    } catch (err) {
      setError(err.message || "The image could not be uploaded.");
    }
  }

  async function removeReference() {
    if (!window.confirm(
      "Remove the reference and all its saved versions? This cannot be undone."
    )) return;

    try {
      await eraseProject();
      setReference("");
      setDrawing("");
      setVersions([]);
      setReview(null);
      setSelectedVersionId(null);
      setError("");
    } catch (err) {
      setError(err.message || "Could not remove the reference.");
    }
  }

  function removeDrawing() {
    setDrawing("");
    setSelectedVersionId(null);
    setError("");
    setReview(latestVersion?.review || null);

    if (drawingInput.current) drawingInput.current.value = "";
  }

  async function compare() {
    if (!reference || !drawing) {
      setError("Please upload both the reference and your drawing.");
      return;
    }

    setLoading(true);
    setError("");
    setReview(null);
    setSelectedVersionId(null);
    setLoadingIndex(0);

    try {
      const previous = latestVersion;

      const result = await compareReferenceArtwork(
        reference,
        drawing,
        {
          primaryFocus: focus,
          previousDrawing: previous?.image || "",
          previousReview: previous?.review || null,
          previousVersionNumber: previous ? versions.length : null,
        }
      );

      if (
        !result ||
        typeof result.summary !== "string" ||
        !result.summary.trim() ||
        !Array.isArray(result.priorities) ||
        result.priorities.length === 0
      ) {
        throw new Error(
          "The comparison did not return complete feedback. Please try again."
        );
      }

      const newVersion = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        image: drawing,
        focus,
        review: result,
        createdAt: new Date().toISOString(),
        versionNumber: versions.length + 1,
      };

      setVersions((current) => [...current, newVersion]);
      setReview(result);
      setDrawing("");

      if (drawingInput.current) drawingInput.current.value = "";
    } catch (err) {
      setError(err.message || "The comparison could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  function deleteVersion(id) {
    if (!window.confirm("Delete this version and its feedback?")) return;

    const remaining = versions.filter((item) => item.id !== id);
    setVersions(remaining);

    if (selectedVersionId === id) {
      setSelectedVersionId(null);
      setReview(remaining.at(-1)?.review || null);
    }
  }

  const ready = Boolean(reference && drawing && !loading && !restoring);

  return (
    <main className="drawing-compare-page">
      <div className="drawing-compare-topbar">
        <div className="drawing-compare-brand">
          <span>✦</span> ART MENTOR
        </div>
        <span className="drawing-compare-top-label">
          COMPARE MY DRAWING
        </span>
      </div>

      <div className="drawing-compare-shell">
        <header className="drawing-compare-intro">
          <div>
            <span className="drawing-compare-kicker">UNDERSTAND YOUR WORK</span>
            <h1>See the difference.<br />Know what to change.</h1>
            <p>
              Compare your drawing with the reference, understand what is
              working, and discover what to improve next.
            </p>
          </div>
        </header>

        {restoring && (
          <div className="drawing-storage-status">
            Restoring your saved drawings…
          </div>
        )}

        {storageWarning && (
          <div className="drawing-storage-warning" role="alert">
            {storageWarning}
          </div>
        )}

        <section className="drawing-upload-grid">
          <UploadPanel
            title="01 — THE REFERENCE"
            description="Your original artwork. It stays saved until you remove it."
            image={reference}
            inputRef={referenceInput}
            persistent
            onUpload={(file) => uploadImage(file, "reference")}
            onRemove={removeReference}
          />

          <UploadPanel
            title={
              versions.length
                ? `NEXT ATTEMPT — VERSION ${versions.length + 1}`
                : "02 — YOUR FIRST DRAWING"
            }
            description={
              versions.length
                ? `Upload your next attempt here. It will become Version ${versions.length + 1} after comparison.`
                : "Upload your first attempt. It will be saved as Version 1 after comparison."
            }
            image={drawing}
            inputRef={drawingInput}
            onUpload={(file) => uploadImage(file, "drawing")}
            onRemove={removeDrawing}
          />
        </section>

        {versions.length > 0 && (
          <div className="drawing-storage-status">
            <strong>
              {versions.length} {versions.length === 1 ? "version" : "versions"} saved.
            </strong>
            {" "}Your next upload becomes Version {versions.length + 1}.
            Your previous attempts will not be replaced.
          </div>
        )}

        <section className="drawing-compare-controls">
          <div className="drawing-focus-control">
            <span className="drawing-control-label">CHOOSE YOUR QUICK FOCUS</span>
            <div className="drawing-focus-list">
              {FOCUS_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={focus === option.id ? "selected" : ""}
                  onClick={() => setFocus(option.id)}
                  disabled={loading}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {reference && displayedDrawing && (
          <section className="drawing-visual-review">
            <div className="drawing-visual-heading">
              <div>
                <span className="drawing-compare-kicker">TAKE A LOOK</span>
                <h2>
                  {selectedVersion
                    ? `Version ${displayedNumber}`
                    : "Your drawing"}
                </h2>
              </div>
            </div>

            <div className="drawing-view-control">
              <div>
                <button
                  type="button"
                  className={view === "side" ? "selected" : ""}
                  onClick={() => setView("side")}
                >
                  Side by side
                </button>
                <button
                  type="button"
                  className={view === "overlay" ? "selected" : ""}
                  onClick={() => setView("overlay")}
                >
                  Ghost overlay
                </button>
              </div>
            </div>

            {view === "side" ? (
              <div className="drawing-side-by-side">
                <figure>
                  <figcaption>REFERENCE</figcaption>
                  <img src={reference} alt="Reference artwork" />
                </figure>
                <figure>
                  <figcaption>
                    {selectedVersion
                      ? `VERSION ${displayedNumber}`
                      : "YOUR DRAWING"}
                  </figcaption>
                  <img src={displayedDrawing} alt="Your drawing" />
                </figure>
              </div>
            ) : (
              <>
                <div className="drawing-overlay-view">
                  <img src={reference} alt="Reference artwork" />
                  <img
                    src={displayedDrawing}
                    alt="Drawing overlay"
                    style={{ opacity: opacity / 100 }}
                  />
                </div>

                <label className="drawing-opacity-control">
                  Drawing opacity
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={opacity}
                    onChange={(event) => setOpacity(Number(event.target.value))}
                  />
                  <span>{opacity}%</span>
                </label>
              </>
            )}
          </section>
        )}

        {versions.length > 0 && (
          <section className="drawing-history">
            <div className="drawing-history-heading">
              <div>
                <span className="drawing-compare-kicker">YOUR DRAWING JOURNEY</span>
                <h2>All your versions, in one place</h2>
                <p>
                  Select a version to revisit its drawing and feedback.
                  Every attempt stays saved until you delete it.
                </p>
              </div>
              <span className="drawing-history-count">
                {versions.length} saved
              </span>
            </div>

            <div className="drawing-history-timeline">
              {versions.map((version, index) => {
                const active = selectedVersion
                  ? selectedVersion.id === version.id
                  : version.id === latestVersion?.id;

                return (
                  <article
                    key={version.id}
                    className={`drawing-history-card ${active ? "is-active" : ""}`}
                  >
                    <button
                      type="button"
                      className="drawing-history-main"
                      onClick={() => {
                        setSelectedVersionId(version.id);
                        setReview(version.review);
                      }}
                    >
                      <img
                        src={version.image}
                        alt={`Version ${index + 1}`}
                      />

                      <span className="drawing-history-copy">
                        <strong>
                          Version {index + 1}
                          {version.id === latestVersion?.id ? " · Latest" : ""}
                        </strong>
                        <small>{formatDate(version.createdAt)}</small>
                        <small>
                          {FOCUS_OPTIONS.find((item) => item.id === version.focus)?.label}
                        </small>
                        <span className="drawing-history-summary">
                          {version.review?.summary || "Saved drawing"}
                        </span>
                      </span>

                      <span className="drawing-history-open">
                        {active ? "Viewing" : "View feedback"}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="drawing-history-delete"
                      onClick={() => deleteVersion(version.id)}
                    >
                      Delete version
                    </button>
                  </article>
                );
              })}
            </div>

            {selectedVersion && (
              <button
                type="button"
                className="drawing-history-latest"
                onClick={() => {
                  setSelectedVersionId(null);
                  setReview(latestVersion?.review || null);
                }}
              >
                Return to latest version
              </button>
            )}
          </section>
        )}

        <section className="drawing-compare-action">
          <div>
            <span className="drawing-compare-kicker">A CLOSER LOOK, NOT A GRADE</span>
            <h2>
              {versions.length
                ? `Ready to save Version ${versions.length + 1}?`
                : "Ready to create Version 1?"}
            </h2>
            <p>
              {versions.length
                ? `Upload your next attempt above, then compare it. Sketchling will check it against Version ${versions.length} and the original reference.`
                : "Upload your drawing above and compare it. Sketchling will save it as Version 1 with its feedback."}
            </p>
          </div>

          <div className="drawing-action-buttons">
            <button
              type="button"
              className="drawing-clear-button"
              onClick={removeDrawing}
              disabled={!drawing || loading}
            >
              Clear drawing
            </button>

            <button
              type="button"
              className="drawing-compare-button"
              onClick={compare}
              disabled={!ready}
            >
              {loading
                ? "Comparing your drawing…"
                : versions.length
                  ? `Compare & save Version ${versions.length + 1}`
                  : "Compare & save Version 1"}
              {!loading && <span>→</span>}
            </button>
          </div>
        </section>

        {error && (
          <div className="drawing-compare-error" role="alert">
            <strong>We couldn't finish that comparison.</strong>
            <p>{error}</p>
            {reference && drawing && (
              <button type="button" onClick={compare} disabled={loading}>
                Try again
              </button>
            )}
          </div>
        )}

        {loading && (
          <div className="drawing-compare-loading" role="status">
            <span />
            <div>
              <strong>{LOADING_MESSAGES[loadingIndex]}</strong>
              <p>
                {versions.length
                  ? `Checking your new attempt against Version ${versions.length} and the original reference.`
                  : "Looking closely at your first drawing and the reference."}
              </p>
            </div>
          </div>
        )}

        {loading && <ComparisonSkeleton />}

        {!loading && displayedReview && (
          <ReviewResults
            review={displayedReview}
            versionNumber={displayedNumber || versions.length}
            progression={progression}
          />
        )}

        <div className="drawing-compare-note">
          <span>✦</span>
          <p>
            Your drawing does not need to match the reference exactly.
            The point is to understand what you see, what you intended,
            and what you want to develop in your own work.
          </p>
        </div>
      </div>

      <Sketchling
        context={{
          page: "compare-my-drawing",
          focus,
          hasReference: Boolean(reference),
          hasDrawing: Boolean(drawing),
          versionCount: versions.length,
        }}
      />
    </main>
  );
}
