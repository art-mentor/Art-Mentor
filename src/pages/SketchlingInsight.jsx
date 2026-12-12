
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/sketchlingInsight.css";

function readArtwork() {
  try {
    return (
      sessionStorage.getItem("artMentorAssessmentArtwork") ||
      localStorage.getItem("assessmentArtworkPreview") ||
      ""
    );
  } catch (error) {
    console.error("Could not read artwork:", error);
    return "";
  }
}

function readAnalysis() {
  try {
    const saved = localStorage.getItem("artworkAnalysis");

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("Could not read artwork analysis:", error);
    return null;
  }
}

export default function SketchlingInsight() {
  const navigate = useNavigate();

  const analysis = useMemo(() => readAnalysis(), []);
  const artworkPreview = useMemo(() => readArtwork(), []);

  function retryReflection() {
    navigate("/artwork-reflection");
  }

  function createPath() {
    const focus =
      analysis?.improvements?.[0]?.area ||
      "artistic-foundation";

    localStorage.setItem("artistLevel", "developing");
    localStorage.setItem("personalizedFocus", focus);

    if (!localStorage.getItem("artMentorProgress")) {
      localStorage.setItem(
        "artMentorProgress",
        JSON.stringify({
          completedMissions: 0,
          xp: 0,
          streak: 0,
          currentMission: 1,
        })
      );
    }

    navigate("/art-path");
  }

  if (!artworkPreview) {
    return (
      <main className="sketchling-insight-page">
        <div className="insight-container">
          <div className="insight-card">
            <p className="insight-label">SKETCHLING</p>

            <h1>
              Hmm...
              <span> I lost your artwork.</span>
            </h1>

            <p className="insight-main-text">
              Your artwork isn't available anymore. Upload it again
              and I'll take another look.
            </p>

            <button
              type="button"
              onClick={() => navigate("/assessment-upload")}
            >
              Upload Again →
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!analysis) {
    return (
      <main className="sketchling-insight-page">
        <div className="insight-container">
          <div className="insight-card">
            <p className="insight-label">SKETCHLING</p>

            <h1>
              Hmm...
              <span> I don't have my notes yet.</span>
            </h1>

            <p className="insight-main-text">
              Sketchling's analysis wasn't saved. Let's send your
              artwork through the reflection step again.
            </p>

            <button
              type="button"
              onClick={retryReflection}
            >
              Let Sketchling Look Again →
            </button>
          </div>
        </div>
      </main>
    );
  }

  const strengths = Array.isArray(analysis.strengths)
    ? analysis.strengths
    : [];

  const improvements = Array.isArray(analysis.improvements)
    ? analysis.improvements
    : [];

  const observations = Array.isArray(analysis.observations)
    ? analysis.observations
    : [];

  const nextMission = analysis.nextMission || null;

  return (
    <main className="sketchling-insight-page">
      <div className="insight-container">
        <div className="reflection-artwork-preview">
          <img
            src={artworkPreview}
            alt="Your artwork"
          />
        </div>

        <div className="insight-sketchling">
          <div className="insight-character">✦</div>

          <div className="insight-speech">
            <strong>Sketchling</strong>

            <p className="insight-line">
              "Okay... I actually looked at your drawing."
            </p>

            <p className="insight-line">
              I noticed a few things that can help us decide
              what you should practice next.
            </p>
          </div>
        </div>

        <div className="insight-card">
          <p className="insight-label">YOUR CREATIVE FEEDBACK</p>

          <h1>
            Here's what I
            <span> noticed.</span>
          </h1>

          <p className="insight-main-text">
            This isn't a score. It's a starting point for understanding
            how you create and what could help you grow next.
          </p>

          {(strengths.length > 0 || improvements.length > 0) && (
            <section className="insight-columns">
              {strengths.length > 0 && (
                <div className="insight-positive">
                  <span>✦</span>

                  <div>
                    <strong>What you're doing well</strong>

                    {strengths.map((strength, index) => (
                      <p key={`strength-${index}`}>
                        {typeof strength === "string"
                          ? strength
                          : strength.observation ||
                            strength.description ||
                            strength.area ||
                            "A strength identified in your artwork."}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {improvements.length > 0 && (
                <div className="insight-growth">
                  <span>↗</span>

                  <div>
                    <strong>Where we can grow</strong>

                    {improvements.slice(0, 3).map((improvement, index) => (
                      <p key={`improvement-${index}`}>
                        {typeof improvement === "string" ? (
                          improvement
                        ) : (
                          <>
                            {improvement.area && (
                              <strong>{improvement.area}: </strong>
                            )}

                            {improvement.observation ||
                              improvement.whyItMatters ||
                              improvement.exercise ||
                              "A focused area for practice."}
                          </>
                        )}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {observations.length > 0 && (
            <section className="insight-final-message">
              <div className="small-sketchling">✦</div>

              <div>
                <strong>Sketchling noticed</strong>

                {observations.slice(0, 3).map((observation, index) => (
                  <p key={`observation-${index}`}>
                    {typeof observation === "string"
                      ? observation
                      : observation.observation ||
                        observation.description ||
                        ""}
                  </p>
                ))}
              </div>
            </section>
          )}

          {nextMission && (
            <section className="path-mission">
              <p className="small-label">YOUR FIRST CHALLENGE</p>

              <h2>{nextMission.title}</h2>
              <p>{nextMission.description}</p>

              {nextMission.duration && (
                <span>◷ {nextMission.duration}</span>
              )}
            </section>
          )}

          <button
            type="button"
            onClick={createPath}
          >
            Build My Art Path →
          </button>
        </div>
      </div>
    </main>
  );
}
