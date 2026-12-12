import { useNavigate } from "react-router-dom";
import "../styles/starting-point.css";

export default function StartingPoint() {
  const navigate = useNavigate();

  function choosePath(path) {
    localStorage.setItem("startingPoint", path);

    if (path === "assessment") {
      navigate("/assessment");
      return;
    }

    if (path === "upload") {
      navigate("/assessment-upload");
      return;
    }

    if (path === "beginner") {
      localStorage.setItem("artistLevel", "beginner");
      navigate("/art-path");
    }
  }

  return (
    <main className="starting-point-page">
      <div className="starting-point-container">
        <p className="starting-point-label">
          LET'S FIND YOUR STARTING POINT
        </p>

        <h1>
          Every artist starts
          <span> somewhere.</span>
        </h1>

        <p className="starting-point-intro">
          Choose the option that feels right for you.
          There is no wrong place to begin.
        </p>

        <div className="starting-point-options">
          <button
            type="button"
            className="starting-option"
            onClick={() => choosePath("assessment")}
          >
            <div className="starting-option-icon" aria-hidden="true">
              ✦
            </div>

            <div className="starting-option-content">
              <h2>Help me find my level</h2>

              <p>
                Complete a short drawing assessment so Art Mentor
                can understand your current skills.
              </p>

              <span>BEST FOR A PERSONALIZED PATH →</span>
            </div>
          </button>

          <button
            type="button"
            className="starting-option"
            onClick={() => choosePath("upload")}
          >
            <div className="starting-option-icon" aria-hidden="true">
              ◇
            </div>

            <div className="starting-option-content">
              <h2>I have artwork to share</h2>

              <p>
                Upload a recent artwork and use it as your starting
                point.
              </p>

              <span>USE MY OWN ARTWORK →</span>
            </div>
          </button>

          <button
            type="button"
            className="starting-option"
            onClick={() => choosePath("beginner")}
          >
            <div className="starting-option-icon" aria-hidden="true">
              ✧
            </div>

            <div className="starting-option-content">
              <h2>Start from the beginning</h2>

              <p>
                Build your foundation step by step with no prior
                experience required.
              </p>

              <span>START WITH THE FUNDAMENTALS →</span>
            </div>
          </button>
        </div>
      </div>
    </main>
  );
}