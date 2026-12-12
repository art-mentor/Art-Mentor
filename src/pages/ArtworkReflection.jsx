
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { analyzeArtwork } from "../services/sketchlingAI";
import Sketchling from "../engine/Sketchling";

import "../styles/artworkReflection.css";

function getArtworkPreview() {
  try {
    return (
      sessionStorage.getItem("artMentorAssessmentArtwork") ||
      localStorage.getItem("assessmentArtworkPreview") ||
      ""
    );
  } catch (error) {
    console.error("Could not retrieve artwork:", error);
    return "";
  }
}

export default function ArtworkReflection() {
  const navigate = useNavigate();

  const [intention, setIntention] = useState("");
  const [proudOf, setProudOf] = useState([]);
  const [difficult, setDifficult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const artworkPreview = getArtworkPreview();

  const intentionOptions = [
    "I was just practicing",
    "I was trying something new",
    "I wanted to recreate something I saw",
    "I had a specific idea in mind",
    "Honestly, I just started drawing",
  ];

  const proudOptions = [
    "The details",
    "The overall idea",
    "The lines",
    "The shading",
    "The colors",
    "I am not sure yet",
  ];

  const difficultOptions = [
    "Starting",
    "Proportions",
    "Drawing what I imagined",
    "Shading and light",
    "Perspective",
    "Finishing it",
  ];

  function toggleOption(list, setList, option) {
    setList((previous) =>
      previous.includes(option)
        ? previous.filter((item) => item !== option)
        : [...previous, option]
    );
  }

  async function continueToInsight() {
    if (loading) return;

    if (
      !artworkPreview ||
      !intention ||
      proudOf.length === 0 ||
      difficult.length === 0
    ) {
      setError("Please complete each section before continuing.");
      return;
    }

    setLoading(true);
    setError("");

    const reflectionData = {
      intention,
      proudOf,
      difficult,
    };

    try {
      localStorage.setItem(
        "artworkReflection",
        JSON.stringify(reflectionData)
      );

      const analysis = await analyzeArtwork(
        artworkPreview,
        reflectionData
      );

      if (!analysis || typeof analysis !== "object") {
        throw new Error(
          "Sketchling didn't return a complete analysis. Please try again."
        );
      }

      localStorage.setItem(
        "artworkAnalysis",
        JSON.stringify(analysis)
      );

      // Keep the existing artwork key available to the insight page.
      localStorage.setItem(
        "assessmentArtworkPreview",
        artworkPreview
      );

      navigate("/sketchling-insight");
    } catch (err) {
      console.error("Artwork analysis failed:", err);

      setError(
        err?.message ||
          "Sketchling couldn't analyze your artwork right now."
      );

      setLoading(false);
    }
  }

  const sketchlingContext = {
    currentLesson: "Artwork Reflection",
    currentStep: "Reflecting on the artwork before receiving feedback",

    pageContext: `
The artist is reflecting on their own artwork before receiving Sketchling's analysis.

Their intention:
${intention || "Not answered yet."}

What they are proud of:
${proudOf.length ? proudOf.join(", ") : "Not answered yet."}

What they found difficult:
${difficult.length ? difficult.join(", ") : "Not answered yet."}

Help them reflect honestly and constructively.
Do not judge their artistic ability.
Do not pretend you have analyzed the artwork unless the analysis has actually been completed.
If they ask what Sketchling thinks of the artwork, explain that the formal analysis happens after they submit their reflection.
    `.trim(),
  };

  return (
    <main className="artwork-reflection-page">
      <div className="reflection-container">
        <div className="reflection-header">
          <p>LET'S LOOK AT THIS TOGETHER</p>

          <h1>
            Tell me about
            <span> this piece.</span>
          </h1>

          <div className="reflection-sketchling">
            <div className="reflection-sketchling-character">
              ✦
            </div>

            <div className="reflection-speech">
              <strong>Sketchling</strong>

              <p>
                “Okay, I have observations. But first I want to know what
                <em> you</em> were trying to do.”
              </p>
            </div>
          </div>
        </div>

        {artworkPreview ? (
          <div className="reflection-artwork-preview">
            <img
              src={artworkPreview}
              alt="Your artwork"
            />
          </div>
        ) : (
          <div className="reflection-error" role="alert">
            Your artwork isn't available. Please upload it again.
            <button
              type="button"
              onClick={() => navigate("/assessment-upload")}
            >
              Upload artwork
            </button>
          </div>
        )}

        <section className="reflection-section">
          <h2>What were you trying to do?</h2>

          <div className="reflection-options">
            {intentionOptions.map((option) => (
              <button
                type="button"
                key={option}
                className={
                  intention === option
                    ? "reflection-option selected"
                    : "reflection-option"
                }
                onClick={() => setIntention(option)}
                disabled={loading}
                aria-pressed={intention === option}
              >
                {intention === option && "✓ "}
                {option}
              </button>
            ))}
          </div>
        </section>

        <section className="reflection-section">
          <h2>What part are you happiest with?</h2>
          <p>Choose as many as you want.</p>

          <div className="reflection-options">
            {proudOptions.map((option) => (
              <button
                type="button"
                key={option}
                className={
                  proudOf.includes(option)
                    ? "reflection-option selected"
                    : "reflection-option"
                }
                onClick={() =>
                  toggleOption(proudOf, setProudOf, option)
                }
                disabled={loading}
                aria-pressed={proudOf.includes(option)}
              >
                {proudOf.includes(option) && "✓ "}
                {option}
              </button>
            ))}
          </div>
        </section>

        <section className="reflection-section">
          <h2>What felt hardest?</h2>
          <p>Be honest. This is actually useful.</p>

          <div className="reflection-options">
            {difficultOptions.map((option) => (
              <button
                type="button"
                key={option}
                className={
                  difficult.includes(option)
                    ? "reflection-option selected"
                    : "reflection-option"
                }
                onClick={() =>
                  toggleOption(difficult, setDifficult, option)
                }
                disabled={loading}
                aria-pressed={difficult.includes(option)}
              >
                {difficult.includes(option) && "✓ "}
                {option}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="reflection-error" role="alert">
            <strong>Sketchling couldn't finish.</strong>
            <p>{error}</p>
          </div>
        )}

        <button
          type="button"
          className="reflection-continue"
          onClick={continueToInsight}
          disabled={
            loading ||
            !artworkPreview ||
            !intention ||
            proudOf.length === 0 ||
            difficult.length === 0
          }
        >
          {loading
            ? "Sketchling is studying your drawing... ✦"
            : "Let Sketchling Think ✦"}
        </button>
      </div>

      <Sketchling
        page="artwork-reflection"
        context={sketchlingContext}
      />
    </main>
  );
}
