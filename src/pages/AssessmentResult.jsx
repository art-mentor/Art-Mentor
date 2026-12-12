import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeArtwork } from "../services/sketchlingAI";
import "../styles/assessmentResult.css";

function getList(value) {
  return Array.isArray(value) ? value : [];
}

export default function AssessmentResult() {
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [artwork, setArtwork] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function runAssessment() {
      const imageData = sessionStorage.getItem(
        "artMentorAssessmentArtwork"
      );

      if (!imageData) {
        navigate("/assessment-upload", {
          replace: true,
        });
        return;
      }

      setArtwork(imageData);

      try {
        setLoading(true);
        setError("");

        const result = await analyzeArtwork(imageData);

        if (cancelled) return;

        if (!result || typeof result !== "object") {
          throw new Error(
            "Sketchling couldn't organize the artwork analysis."
          );
        }

        if (result.isArtwork === false) {
          setAnalysis(result);
          return;
        }

        setAnalysis(result);

        localStorage.setItem(
          "artMentorInitialAssessment",
          JSON.stringify({
            ...result,
            assessedAt: new Date().toISOString(),
          })
        );

        // Save the actual observations for future personalization.
        try {
          const existingMemory = JSON.parse(
            localStorage.getItem("artistMemory") || "{}"
          );

          const strengths = getList(result.strengths);

          const weaknesses = getList(
            result.improvements
          )
            .map((item) => item?.area)
            .filter(Boolean);

          localStorage.setItem(
            "artistMemory",
            JSON.stringify({
              ...existingMemory,
              uploads:
                Number(existingMemory.uploads || 0) + 1,
              strengths,
              weaknesses,
              initialAssessment: true,
            })
          );
        } catch (memoryError) {
          console.warn(
            "Could not save assessment memory:",
            memoryError
          );
        }
      } catch (assessmentError) {
        console.error(
          "Artwork assessment failed:",
          assessmentError
        );

        if (!cancelled) {
          setError(
            assessmentError.message ||
              "Sketchling couldn't analyse your artwork. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    runAssessment();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  function retryAssessment() {
    setAnalysis(null);
    setError("");

    // Remounting this page triggers a fresh analysis.
    navigate("/assessment-upload", {
      replace: true,
    });
  }

  if (loading) {
    return (
      <main className="assessment-result-page">
        <div className="result-loader">
          <div className="result-symbol">✦</div>

          <p className="result-label">
            SKETCHLING IS STUDYING YOUR ARTWORK
          </p>

          <h1>
            Looking closer at
            <span> your drawing.</span>
          </h1>

          <p>
            Examining the visible shapes, relationships,
            techniques and details in your actual artwork.
          </p>

          <div className="result-progress">
            <div />
          </div>

          <small>
            This can take a little while. We're preparing
            feedback specifically for this drawing.
          </small>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="assessment-result-page">
        <section className="result-error">
          <div className="result-symbol">✦</div>

          <p className="result-label">
            ASSESSMENT INTERRUPTED
          </p>

          <h1>
            We couldn't finish
            <span> analysing your artwork.</span>
          </h1>

          <p>{error}</p>

          <button
            type="button"
            onClick={retryAssessment}
          >
            Try uploading again →
          </button>

          <button
            type="button"
            className="result-secondary-button"
            onClick={() => navigate("/dashboard")}
          >
            Go to dashboard
          </button>
        </section>
      </main>
    );
  }

  if (!analysis) return null;

  if (analysis.isArtwork === false) {
    return (
      <main className="assessment-result-page">
        <section className="result-error">
          <div className="result-symbol">✦</div>

          <p className="result-label">
            ONE MORE TRY
          </p>

          <h1>
            We couldn't identify
            <span> a drawing to assess.</span>
          </h1>

          <p>
            {analysis.overallThought ||
              "Please upload a clear photograph of your artwork."}
          </p>

          <button
            type="button"
            onClick={retryAssessment}
          >
            Upload another image →
          </button>
        </section>
      </main>
    );
  }

  const observations = getList(analysis.observations);
  const strengths = getList(analysis.strengths);
  const improvements = getList(analysis.improvements);
  const mission = analysis.nextMission || {};

  return (
    <main className="assessment-result-page">
      <div className="assessment-results">
        <header className="results-heading">
          <p className="result-label">
            YOUR PERSONAL ART ASSESSMENT
          </p>

          <h1>
            Here's what we noticed
            <span> in your artwork.</span>
          </h1>

          <p>
            This assessment is based on the drawing you
            uploaded, not a preset skill-level template.
          </p>
        </header>

        {artwork && (
          <section className="result-artwork">
            <img
              src={artwork}
              alt="Artwork analysed by Sketchling"
            />

            <div>
              <span>YOUR SUBMITTED ARTWORK</span>

              <h2>
                {analysis.artworkType || "Your drawing"}
              </h2>

              <p>
                {analysis.medium || "Medium not confidently identified"}
              </p>
            </div>
          </section>
        )}

        {analysis.overallThought && (
          <section className="result-thought">
            <span className="result-section-label">
              A NOTE FROM SKETCHLING
            </span>

            <p>{analysis.overallThought}</p>
          </section>
        )}

        {observations.length > 0 && (
          <section className="result-section">
            <div className="result-section-heading">
              <span className="result-section-label">
                WHAT I CAN SEE
              </span>

              <h2>
                Observations from your drawing
              </h2>
            </div>

            <div className="result-observations">
              {observations.map((item, index) => (
                <article
                  className="result-observation"
                  key={index}
                >
                  <span>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <p>{item}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {strengths.length > 0 && (
          <section className="result-section">
            <div className="result-section-heading">
              <span className="result-section-label">
                KEEP BUILDING ON THESE
              </span>

              <h2>
                What is working
              </h2>
            </div>

            <div className="result-strengths">
              {strengths.map((item, index) => (
                <article key={index}>
                  <span>✦</span>
                  <p>{item}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {improvements.length > 0 && (
          <section className="result-section">
            <div className="result-section-heading">
              <span className="result-section-label">
                YOUR NEXT OPPORTUNITIES
              </span>

              <h2>
                What to work on next
              </h2>
            </div>

            <div className="result-improvements">
              {improvements.map((item, index) => (
                <article
                  className="result-improvement"
                  key={index}
                >
                  <span className="improvement-number">
                    0{index + 1}
                  </span>

                  <h3>
                    {item.area || "Area to develop"}
                  </h3>

                  <p>{item.observation}</p>

                  {item.whyItMatters && (
                    <div>
                      <strong>Why it matters</strong>
                      <p>{item.whyItMatters}</p>
                    </div>
                  )}

                  {item.exercise && (
                    <div>
                      <strong>Try this</strong>
                      <p>{item.exercise}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {mission.title && (
          <section className="result-mission">
            <span className="result-section-label">
              YOUR PERSONALIZED NEXT STEP
            </span>

            <h2>{mission.title}</h2>

            <p>{mission.description}</p>

            {mission.duration && (
              <span className="mission-duration">
                {mission.duration}
              </span>
            )}

            {getList(mission.steps).length > 0 && (
              <ol>
                {mission.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            )}
          </section>
        )}

        <div className="results-disclaimer">
          This is guidance based on one submitted drawing,
          not a permanent label of your artistic ability.
          Your skills can look different across subjects
          and mediums.
        </div>

        <div className="results-actions">
          <button
            type="button"
            onClick={() => navigate("/art-path")}
          >
            Continue to my learning path →
          </button>

          <button
            type="button"
            className="result-secondary-button"
            onClick={() => navigate("/dashboard")}
          >
            Go to dashboard
          </button>
        </div>
      </div>
    </main>
  );
}