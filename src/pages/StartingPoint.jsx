
import { useNavigate } from "react-router-dom";
import "../styles/starting-point.css";

function saveStartingLevel(level) {
  localStorage.setItem("artMentorStartingLevel", level);

  try {
    const profile = JSON.parse(
      localStorage.getItem("artistProfile") || "{}"
    );

    const safeProfile =
      profile &&
      typeof profile === "object" &&
      !Array.isArray(profile)
        ? profile
        : {};

    localStorage.setItem(
      "artistProfile",
      JSON.stringify({
        ...safeProfile,
        startingPreference: level,
      })
    );
  } catch {
    localStorage.setItem(
      "artistProfile",
      JSON.stringify({
        startingPreference: level,
      })
    );
  }
}

export default function StartingPoint() {
  const navigate = useNavigate();

  function startAsBeginner() {
    saveStartingLevel("beginner");
    navigate("/art-path");
  }

  function startAssessment() {
    saveStartingLevel("assessment");
    navigate("/assessment");
  }

  function skipForNow() {
    localStorage.removeItem("artMentorStartingLevel");
    navigate("/dashboard");
  }

  return (
    <main className="starting-page">
      <header className="starting-header">
        <button
          type="button"
          className="starting-logo"
          onClick={() => navigate("/")}
        >
          <span aria-hidden="true">✦</span>
          Art Mentor
        </button>
      </header>

      <div className="starting-content">
        <section className="starting-intro">
          <p className="starting-label">
            YOUR CREATIVE BEGINNING
          </p>

          <h1>
            Where would you like
            <span> to begin?</span>
          </h1>

          <p>
            Start with the foundations or take a quick assessment
            to help us understand what you already know.
            You can change direction later.
          </p>
        </section>

        <section
          className="starting-card"
          aria-labelledby="starting-card-title"
        >
          <div className="starting-card-heading">
            <p className="card-label">
              CHOOSE YOUR STARTING POINT
            </p>

            <h2 id="starting-card-title">
              There is no wrong place to start.
            </h2>

            <p className="card-description">
              Choose the route that feels most useful today.
              Neither choice is a test of your worth as an artist.
            </p>
          </div>

          <div className="starting-options">
            <button
              type="button"
              className="starting-option"
              onClick={startAsBeginner}
            >
              <span className="option-number" aria-hidden="true">
                01
              </span>

              <span className="option-text">
                <strong>I'm brand new to art</strong>

                <span>
                  Build your foundations through guided lessons
                  and small, practical exercises.
                </span>

                <b>
                  Start with the foundations
                  <span aria-hidden="true"> →</span>
                </b>
              </span>
            </button>

            <button
              type="button"
              className="starting-option"
              onClick={startAssessment}
            >
              <span className="option-number" aria-hidden="true">
                02
              </span>

              <span className="option-text">
                <strong>Take a quick assessment</strong>

                <span>
                  Show us how you approach a simple drawing so
                  we can suggest a useful next step.
                </span>

                <b>
                  Find my starting point
                  <span aria-hidden="true"> →</span>
                </b>
              </span>
            </button>
          </div>
        </section>

        <div className="starting-skip">
          <p>Want to look around first?</p>

          <button
            type="button"
            onClick={skipForNow}
          >
            Skip for now and go to my dashboard
            <span aria-hidden="true"> →</span>
          </button>
        </div>

        <footer className="starting-footer">
          <span aria-hidden="true">✦</span>
          <p>Your journey can change as you grow.</p>
        </footer>
      </div>
    </main>
  );
}
