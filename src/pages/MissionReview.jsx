import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { compareArtwork } from "../services/sketchlingAI";
import Sketchling from "../engine/Sketchling";

import "../styles/missionReview.css";

export default function MissionReview() {
  const navigate = useNavigate();

  /* =========================================================
     ORIGINAL ARTWORK
  ========================================================= */

  const originalArtwork = localStorage.getItem(
    "assessmentArtworkPreview"
  );

  /* =========================================================
     ORIGINAL ARTWORK ANALYSIS
  ========================================================= */

  const analysis = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("artworkAnalysis") || "null"
      );
    } catch {
      return null;
    }
  })();

  /* =========================================================
     PROGRESS
  ========================================================= */

  const progress = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("artMentorProgress") || "{}"
      );
    } catch {
      return {};
    }
  })();

  /* =========================================================
     ACTIVE MISSION
  ========================================================= */

  const activeMission =
    progress.lastCompletedMission ||
    progress.activeMission ||
    analysis?.nextMission ||
    null;

  /* =========================================================
     STATE
  ========================================================= */

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [review, setReview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* =========================================================
     FILE UPLOAD
  ========================================================= */

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setError("");
    setReview(null);

    /* -----------------------------------------
       FILE TYPE CHECK
    ----------------------------------------- */

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setPreview(null);

      setError(
        "Please upload a PNG, JPG, JPEG, or WebP image."
      );

      return;
    }

    /* -----------------------------------------
       FILE SIZE CHECK
    ----------------------------------------- */

    const maxSize = 10 * 1024 * 1024;

    if (selectedFile.size > maxSize) {
      setFile(null);
      setPreview(null);

      setError(
        "That image is too large. Please keep it under 10 MB."
      );

      return;
    }

    setFile(selectedFile);

    /* -----------------------------------------
       PREVIEW
    ----------------------------------------- */

    const reader = new FileReader();

    reader.onload = () => {
      setPreview(reader.result);
    };

    reader.onerror = () => {
      setPreview(null);

      setError(
        "I couldn't read that image. Please try another one."
      );
    };

    reader.readAsDataURL(selectedFile);
  }

  /* =========================================================
     COMPARE ARTWORK
  ========================================================= */

  async function analyzeProgress() {
    if (!originalArtwork) {
      setError(
        "Your original artwork is missing. Please upload it again."
      );

      return;
    }

    if (!preview) {
      setError(
        "Please upload your completed drawing first."
      );

      return;
    }

    if (loading) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await compareArtwork(
        originalArtwork,
        preview,
        {
          mission: activeMission,

          primaryFocus:
            analysis?.primaryFocus || null,

          previousAnalysis:
            analysis || null,

          progress,
        }
      );

      setReview(result);

      /* =====================================================
         SAVE COMPLETED ARTWORK
      ===================================================== */

      localStorage.setItem(
        "latestCompletedArtwork",
        preview
      );

      if (file?.name) {
        localStorage.setItem(
          "latestCompletedArtworkName",
          file.name
        );
      }

      /* =====================================================
         SAVE REVIEW
      ===================================================== */

      localStorage.setItem(
        "latestMissionReview",
        JSON.stringify(result)
      );

      /* =====================================================
         SAVE NEXT FOCUS
      ===================================================== */

      if (result?.nextFocus?.area) {
        localStorage.setItem(
          "personalizedFocus",
          result.nextFocus.area
        );
      }

      /* =====================================================
         UPDATE ARTIST MEMORY
      ===================================================== */

      const memory = (() => {
        try {
          return JSON.parse(
            localStorage.getItem("artistMemory") || "{}"
          );
        } catch {
          return {};
        }
      })();

      localStorage.setItem(
        "artistMemory",
        JSON.stringify({
          ...memory,

          lastMissionReview: result,

          lastMissionImprovement:
            result?.improvementSummary || "",

          lastMission:
            activeMission?.title ||
            memory.lastMission ||
            null,

          lastMissionId:
            activeMission?.id ||
            memory.lastMissionId ||
            null,

          lastCompletedAt:
            new Date().toISOString(),

          latestCompletedArtwork:
            preview,
        })
      );
    } catch (err) {
      console.error(
        "Artwork comparison failed:",
        err
      );

      setError(
        err?.message ||
          "Sketchling couldn't review your new drawing. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     CONTINUE JOURNEY
  ========================================================= */

  function continueJourney() {
    navigate("/mission");
  }

  /* =========================================================
     SKETCHLING CONTEXT
  ========================================================= */

  const sketchlingContext = {
    currentMission:
      activeMission
        ? JSON.stringify(activeMission)
        : null,

    currentLesson:
      "Compare My Art",

    pageContext: `
The artist is on the "Compare My Art" page.

They uploaded an original artwork and may have
uploaded a newer artwork created after practicing
a mission.

The purpose of this page is to compare learning
progress, not simply judge whether the images look
similar.

Original artwork:
${originalArtwork ? "Available." : "Missing."}

Completed artwork:
${preview ? "Available." : "Not uploaded yet."}

Previous artwork analysis:
${
  analysis
    ? JSON.stringify(analysis)
    : "Not available."
}

Latest comparison review:
${
  review
    ? JSON.stringify(review)
    : "The comparison has not been completed yet."
}

The artist's current mission:
${
  activeMission
    ? JSON.stringify(activeMission)
    : "Not available."
}

If the artist asks about their progress, refer to
the comparison review when available.

If the comparison has not happened yet, explain that
the artist needs to upload their completed drawing
first.

Do not pretend to see either artwork unless the
backend has actually analyzed it.
`,
  };

  /* =========================================================
     NO ORIGINAL ARTWORK
  ========================================================= */

  if (!originalArtwork) {
    return (
      <main className="mission-review-page">
        <div className="mission-review-container">

          <p className="mission-review-label">
            ARTWORK REVIEW
          </p>

          <h1>
            I need your
            <span>
              {" "}
              original artwork.
            </span>
          </h1>

          <p className="mission-review-intro">
            Sketchling needs the artwork you started
            with before it can compare your progress.
          </p>

          <button
            onClick={() =>
              navigate("/assessment-upload")
            }
          >
            Upload Original Artwork →
          </button>

        </div>

        <Sketchling
          page="mission-review"
          context={sketchlingContext}
        />
      </main>
    );
  }

  /* =========================================================
     MAIN PAGE
  ========================================================= */

  return (
    <main className="mission-review-page">

      <div className="mission-review-container">

        {/* ================================================
            HEADER
        ================================================= */}

        <p className="mission-review-label">
          SHOW ME WHAT CHANGED
        </p>

        <h1>
          You practiced.
          <span>
            {" "}
            Now let me look again.
          </span>
        </h1>

        <p className="mission-review-intro">
          Upload the drawing you made for:

          <strong>
            {" "}
            {activeMission?.title ||
              "your mission"}
          </strong>
          .

          Sketchling will compare it with your
          original artwork and look specifically
          for progress.
        </p>

        {/* ================================================
            BEFORE / AFTER
        ================================================= */}

        <div className="before-after-grid">

          {/* BEFORE */}

          <div className="review-art-card">

            <p>
              BEFORE
            </p>

            <img
              src={originalArtwork}
              alt="Original artwork"
            />

          </div>

          {/* AFTER */}

          <label
            className="review-art-card upload-review-card"
          >

            <p>
              AFTER
            </p>

            {preview ? (
              <img
                src={preview}
                alt="Completed mission artwork"
              />
            ) : (
              <div className="review-upload-placeholder">

                <span>
                  ✦
                </span>

                <strong>
                  Upload your completed drawing
                </strong>

                <small>
                  Show Sketchling what you practiced.
                </small>

              </div>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
            />

          </label>

        </div>

        {/* ================================================
            FILE NAME
        ================================================= */}

        {file && !review && (
          <p className="review-file-name">
            {file.name}
          </p>
        )}

        {/* ================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="mission-review-error">
            {error}
          </div>
        )}

        {/* ================================================
            COMPARE BUTTON
        ================================================= */}

        {!review && (
          <button
            className="review-button"
            onClick={analyzeProgress}
            disabled={!preview || loading}
          >
            {loading
              ? "Sketchling is comparing..."
              : "Let Sketchling Review My Progress →"}
          </button>
        )}

        {/* ================================================
            RESULTS
        ================================================= */}

        {review && (
          <section className="review-results">

            {/* ----------------------------------------------
                SKETCHLING THOUGHT
            ---------------------------------------------- */}

            <div className="review-sketchling-message">

              <div className="review-character">
                ✦
              </div>

              <div>

                <strong>
                  Sketchling
                </strong>

                <p>
                  {review.sketchlingThought ||
                    "Okay... I looked at both. Let's see what changed."}
                </p>

              </div>

            </div>

            {/* ----------------------------------------------
                SCORE
            ---------------------------------------------- */}

            <div className="progress-score-card">

              <span>
                PROGRESS
              </span>

              <strong>
                {review.progressScore ?? 0}

                <small>
                  /100
                </small>
              </strong>

              <p>
                {review.progressLabel ||
                  "You're building the skill."}
              </p>

            </div>

            {/* ----------------------------------------------
                IMPROVEMENTS
            ---------------------------------------------- */}

            <div className="review-section">

              <p className="review-section-label">
                WHAT IMPROVED
              </p>

              <div className="review-list">

                {(review.improvements || []).map(
                  (item, index) => (
                    <div
                      key={index}
                      className="review-list-item"
                    >

                      <span>
                        ✓
                      </span>

                      <p>
                        {item}
                      </p>

                    </div>
                  )
                )}

              </div>

            </div>

            {/* ----------------------------------------------
                REMAINING WEAKNESSES
            ---------------------------------------------- */}

            <div className="review-section">

              <p className="review-section-label">
                STILL WORKING ON
              </p>

              <div className="review-list">

                {(
                  review.remainingWeaknesses || []
                ).map(
                  (item, index) => (
                    <div
                      key={index}
                      className="review-list-item"
                    >

                      <span>
                        →
                      </span>

                      <p>
                        {item}
                      </p>

                    </div>
                  )
                )}

              </div>

            </div>

            {/* ----------------------------------------------
                NEXT FOCUS
            ---------------------------------------------- */}

            {review.nextFocus && (
              <div className="next-focus-card">

                <p className="review-section-label">
                  NEXT FOCUS
                </p>

                <h2>
                  {review.nextFocus.area}
                </h2>

                <p>
                  {review.nextFocus.reason}
                </p>

              </div>
            )}

            {/* ----------------------------------------------
                NEXT MISSION
            ---------------------------------------------- */}

            {review.nextMission && (
              <div className="next-mission-card">

                <p className="review-section-label">
                  YOUR NEXT MISSION
                </p>

                <h2>
                  {review.nextMission.title}
                </h2>

                <p>
                  {review.nextMission.description}
                </p>

                {review.nextMission.duration && (
                  <span>
                    {review.nextMission.duration}
                  </span>
                )}

              </div>
            )}

            {/* ----------------------------------------------
                CONTINUE
            ---------------------------------------------- */}

            <button
              className="review-button"
              onClick={continueJourney}
            >
              Continue My Art Journey →
            </button>

          </section>
        )}

      </div>

      {/* ================================================
          SKETCHLING
      ================================================= */}

      <Sketchling
        page="mission-review"
        context={sketchlingContext}
      />

    </main>
  );
}