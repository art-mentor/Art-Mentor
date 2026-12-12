import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getNextMission,
  getFocusFromAnalysis,
  completeMissionRecord,
} from "../services/missionEngine";

import { artMentorStore } from "../services/artMentorStore";
import Sketchling from "../engine/Sketchling";
import "../styles/mission.css";

function readJSON(key, fallback = null) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Choose an image first."));
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file."));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("Please choose an image smaller than 10MB."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("The image couldn't be read."));

    reader.readAsDataURL(file);
  });
}

export default function Mission() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [analysis] = useState(() => readJSON("artworkAnalysis", null));

  const [mission, setMission] = useState(null);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [practiceImage, setPracticeImage] = useState("");
  const [practiceName, setPracticeName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const parsedProgress = readJSON("artMentorProgress", {
      completedMissions: 0,
      xp: 0,
      streak: 0,
      currentMission: 1,
    });

    const active = parsedProgress.activeMission?.id
      ? parsedProgress.activeMission
      : getNextMission(analysis);

    setProgress(parsedProgress);
    setMission(active);
    setCheckedSteps({});
    setLoading(false);
  }, [analysis]);

  async function processFile(file) {
    if (!file) return;

    try {
      setUploadError("");
      const data = await readFileAsDataURL(file);
      setPracticeImage(data);
      setPracticeName(file.name);
    } catch (error) {
      setUploadError(error.message || "The image couldn't be uploaded.");
    }
  }

  async function handlePracticeUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    await processFile(file);
  }

  function removePracticeImage() {
    setPracticeImage("");
    setPracticeName("");
    setUploadError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function toggleStep(index) {
    setCheckedSteps((current) => ({
      ...current,
      [index]: !current[index],
    }));
  }

  function completeMission() {
    if (!mission || saving) return;

    setSaving(true);

    try {
      if (practiceImage) {
        artMentorStore.saveArtwork({
          title: mission.title,
          medium: "Daily practice",
          category: "Daily Practice",
          notes: `Completed Daily Mission: ${mission.title}. Exercise: ${mission.description}`,
          image: practiceImage,
          source: "daily-mission",
          missionId: mission.id,
          originalFileName: practiceName,
        });
      }

      const updatedProgress = completeMissionRecord(mission);
      localStorage.removeItem("activeMission");
      setProgress(updatedProgress);
      navigate("/mission-complete");
    } catch (error) {
      console.error("Could not complete mission:", error);
      setUploadError("Your mission could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mission-page">
        <div className="mission-state-box">
          <span className="mission-eyebrow">YOUR DAILY PRACTICE</span>
          <h1>Preparing your next exercise...</h1>
          <p>Choosing a focused practice session for your current stage.</p>
        </div>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="mission-page">
        <div className="mission-state-box">
          <span className="mission-eyebrow">YOUR DAILY PRACTICE</span>
          <h1>Your next exercise is being prepared.</h1>
          <p>We couldn't find an active exercise right now.</p>
          <button
            type="button"
            className="mission-complete-btn"
            style={{ maxWidth: 220 }}
            onClick={() => navigate("/dashboard")}
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  const focus = getFocusFromAnalysis(analysis);
  const steps = Array.isArray(mission.steps) ? mission.steps : [];
  const checkedCount = steps.filter((_, idx) => Boolean(checkedSteps[idx])).length;

  const sketchlingContext = {
    currentLesson: mission.title,
    currentStep: "Daily artist practice",
    pageContext: `
The learner is completing this real artist practice exercise.

Exercise:
${mission.title}

Description:
${mission.description}

Instructions:
${steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}

Learning note:
${mission.learningNote || ""}

Explain the purpose of this exact exercise.
Do not invent extra requirements.
Do not turn the exercise into a finished-artwork assignment.
    `.trim(),
  };

  return (
    <div className="mission-page">
      {/* TOP HERO + TELEMETRY */}
      <header className="mission-hero">
        <div className="mission-hero-copy">
          <span className="mission-eyebrow">
            {mission.category || "DAILY ARTIST PRACTICE"}
          </span>
          <h1>{mission.title}</h1>
          <p>{mission.description}</p>
        </div>

        <div className="mission-metrics">
          <div className="mission-metric-tile">
            <span>Session Time</span>
            <strong>{mission.duration || "10 min"}</strong>
            <small>{mission.type || "Guided drill"}</small>
          </div>

          <div className="mission-metric-tile">
            <span>Skill Focus</span>
            <strong>{mission.skillLabel || mission.category || "Control"}</strong>
            <small>No polish needed</small>
          </div>

          <div className="mission-metric-tile">
            <span>Completed</span>
            <strong>{Number(progress.completedMissions || 0)}</strong>
            <small>Total missions</small>
          </div>
        </div>
      </header>

      {/* TWO-COLUMN PRACTICE WORKBENCH */}
      <div className="mission-workbench">
        {/* LEFT COLUMN: INTERACTIVE EXERCISE STEPS */}
        <section className="mission-brief-card">
          <div className="mission-section-head">
            <div>
              <span className="mission-eyebrow">HOW TO PRACTISE</span>
              <h2>Step-by-step exercise</h2>
              <p>
                Tap each step to check it off as you work at your own pace.
              </p>
            </div>

            {steps.length > 0 && (
              <span className="mission-step-pill">
                {checkedCount} / {steps.length} done
              </span>
            )}
          </div>

          <ol className="mission-steps-list">
            {steps.map((step, index) => {
              const isChecked = Boolean(checkedSteps[index]);

              return (
                <li key={`${mission.id}-${index}`}>
                  <button
                    type="button"
                    className={`mission-step-btn${isChecked ? " is-checked" : ""}`}
                    onClick={() => toggleStep(index)}
                    aria-pressed={isChecked}
                  >
                    <span className="mission-step-num">
                      {isChecked ? "✓" : String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="mission-step-text">{step}</span>

                    <span className="mission-step-check">
                      {isChecked ? "Done" : "Check"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {mission.learningNote && (
            <div className="mission-mentor-note">
              <strong>Why artists practise this</strong>
              <p>{mission.learningNote}</p>
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: STICKY UPLOAD & COMPLETION DOCK */}
        <aside className="mission-dock-card">
          <div className="mission-dock-head">
            <span className="mission-eyebrow">OPTIONAL ARCHIVE</span>
            <h2>Save your practice sheet</h2>
            <p>
              Upload a photo of your exercise to store it in your Artwork
              Journal, or complete the mission right away.
            </p>
          </div>

          {practiceImage ? (
            <div className="mission-preview-card">
              <img
                src={practiceImage}
                alt="Your uploaded practice sheet"
              />
              <div className="mission-preview-meta">
                <span>{practiceName}</span>
                <div className="mission-preview-actions">
                  <button
                    type="button"
                    className="mission-ghost-btn"
                    onClick={() => inputRef.current?.click()}
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    className="mission-ghost-btn"
                    onClick={removePracticeImage}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className={`mission-dropzone${dragging ? " is-dragging" : ""}`}
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={async (e) => {
                e.preventDefault();
                setDragging(false);
                await processFile(e.dataTransfer.files?.[0]);
              }}
            >
              <span className="mission-drop-icon">＋</span>
              <strong>Upload practice sheet</strong>
              <small>Drag & drop or click · PNG, JPG, WEBP</small>
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={handlePracticeUpload}
          />

          {uploadError && (
            <p className="mission-error" role="alert">
              {uploadError}
            </p>
          )}

          <button
            type="button"
            className="mission-complete-btn"
            onClick={completeMission}
            disabled={saving}
          >
            {saving ? "Saving..." : "I've completed this practice →"}
          </button>

          <p className="mission-dock-note">
            Small, consistent exercises count—no finished artwork needed.
          </p>
        </aside>
      </div>

      <Sketchling
        page="mission"
        context={{
          ...sketchlingContext,
          focus,
        }}
      />
    </div>
  );
}
