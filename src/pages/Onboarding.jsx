import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/onboarding.css";

const ART_TYPES = [
  "Drawing & sketching",
  "Painting",
  "Mixed media",
  "Illustration",
  "Sculpture & 3D art",
  "Crafts",
  "Digital art",
  "I'm still exploring",
];

const MEDIUMS = [
  "Graphite / Pencil",
  "Charcoal",
  "Watercolour",
  "Acrylic",
  "Oil paints",
  "Ink",
  "Pastels",
  "Digital tools",
  "Mixed materials",
  "Other",
  "Not sure yet",
];

const GOALS = [
  "Improve my fundamentals",
  "Develop my own style",
  "Build a portfolio",
  "Create more consistently",
  "Prepare for competitions",
  "Explore my creativity",
];

function readExistingProfile() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("artistProfile") || "{}"
    );

    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

export default function Onboarding() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    artTypes: [],
    mediums: [],
    goals: [],
  });

  function toggleOption(field, option) {
    setFormData((current) => {
      const selected = current[field].includes(option);

      return {
        ...current,
        [field]: selected
          ? current[field].filter((item) => item !== option)
          : [...current[field], option],
      };
    });
  }

  function finishOnboarding() {
    const existingProfile = readExistingProfile();

    const updatedProfile = {
      ...existingProfile,
      ...formData,
      onboardingCompleted: true,
    };

    localStorage.setItem(
      "artistProfile",
      JSON.stringify(updatedProfile)
    );

    navigate("/starting-point");
  }

  function skipQuestion() {
    finishOnboarding();
  }

  return (
    <main className="onboarding-page">
      <section className="onboarding-card">
        <div className="onboarding-brand">
          <span aria-hidden="true">✦</span> Art Mentor
        </div>

        <div className="onboarding-progress-wrap">
          <div className="onboarding-progress-meta">
            <span>GETTING TO KNOW YOUR ART</span>
            <span>Step {step} of 3</span>
          </div>

          <div
            className="onboarding-progress"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={3}
            aria-valuenow={step}
            aria-label={`Onboarding step ${step} of 3`}
          >
            <div
              className="onboarding-progress-fill"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {step === 1 && (
          <div className="onboarding-step">
            <p className="onboarding-label">
              FIRST, YOUR CREATIVE WORLD
            </p>

            <h1 id="onboarding-title">
              What kind of art do you
              <span> enjoy creating?</span>
            </h1>

            <p className="onboarding-intro">
              Choose everything that feels closest to your creative
              world. You can change these later.
            </p>

            <div className="option-grid">
              {ART_TYPES.map((option) => {
                const selected = formData.artTypes.includes(option);

                return (
                  <button
                    key={option}
                    type="button"
                    className={`option${selected ? " selected" : ""}`}
                    aria-pressed={selected}
                    onClick={() => toggleOption("artTypes", option)}
                  >
                    <span className="option-check" aria-hidden="true">
                      {selected ? "✓" : "+"}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="onboarding-actions">
              <button
                type="button"
                className="onboarding-button"
                onClick={() => setStep(2)}
              >
                Continue <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                className="onboarding-skip"
                onClick={skipQuestion}
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-step">
            <p className="onboarding-label">
              YOUR MATERIALS
            </p>

            <h1 id="onboarding-title">
              What do you like
              <span> working with?</span>
            </h1>

            <p className="onboarding-intro">
              Pencil, paint, charcoal or something else? Choose
              as many as you like. This helps Sketchling make
              its suggestions more relevant.
            </p>

            <div className="option-grid">
              {MEDIUMS.map((option) => {
                const selected = formData.mediums.includes(option);

                return (
                  <button
                    key={option}
                    type="button"
                    className={`option${selected ? " selected" : ""}`}
                    aria-pressed={selected}
                    onClick={() => toggleOption("mediums", option)}
                  >
                    <span className="option-check" aria-hidden="true">
                      {selected ? "✓" : "+"}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="onboarding-actions">
              <button
                type="button"
                className="onboarding-button"
                onClick={() => setStep(3)}
              >
                Continue <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                className="onboarding-back"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>

              <button
                type="button"
                className="onboarding-skip"
                onClick={() => setStep(3)}
              >
                Skip this question
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-step">
            <p className="onboarding-label">
              YOUR CREATIVE DIRECTION
            </p>

            <h1 id="onboarding-title">
              What would you like
              <span> to explore?</span>
            </h1>

            <p className="onboarding-intro">
              Choose any goals that matter to you right now.
              You don't need to have everything figured out.
            </p>

            <div className="option-grid goals-grid">
              {GOALS.map((option) => {
                const selected = formData.goals.includes(option);

                return (
                  <button
                    key={option}
                    type="button"
                    className={`option${selected ? " selected" : ""}`}
                    aria-pressed={selected}
                    onClick={() => toggleOption("goals", option)}
                  >
                    <span className="option-check" aria-hidden="true">
                      {selected ? "✓" : "+"}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="onboarding-actions">
              <button
                type="button"
                className="onboarding-button"
                onClick={finishOnboarding}
              >
                Continue to Art Mentor
                <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                className="onboarding-back"
                onClick={() => setStep(2)}
              >
                ← Back
              </button>

              <button
                type="button"
                className="onboarding-skip"
                onClick={finishOnboarding}
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        <p className="onboarding-reassurance">
          Your choices can change as your art journey evolves.
        </p>
      </section>

      <aside className="onboarding-decoration">
        <div className="onboarding-decoration-mark" aria-hidden="true">
          ✦
        </div>

        <p className="onboarding-decoration-eyebrow">
          A SPACE TO KEEP GROWING
        </p>

        <h2>
          Your art journey should feel
          <span> like your own.</span>
        </h2>

        <p>
          We'll help you find useful next steps without putting
          your creativity into a box.
        </p>

        <div className="onboarding-decoration-note">
          Make. Notice. Grow.
        </div>
      </aside>
    </main>
  );
}