
import { useNavigate } from "react-router-dom";
import "../styles/assessment.css";

export default function Assessment() {
  const navigate = useNavigate();

  return (
    <main className="assessment-page">
      <div className="assessment-container">
        <p className="assessment-label">
          STARTING POINT ASSESSMENT
        </p>

        <h1>
          Let's see how
          <span> you see.</span>
        </h1>

        <p className="assessment-intro">
          This is not a test. There is no perfect drawing.
          We simply want to understand how you naturally approach art.
        </p>

        <section
          className="assessment-card"
          aria-labelledby="assessment-task-title"
        >
          <div className="assessment-card-symbol" aria-hidden="true">
            ✦
          </div>

          <h2 id="assessment-task-title">
            Your task
          </h2>

          <p>
            Draw a simple everyday object from observation.
            Choose something near you — a cup, bottle, shoe,
            plant, or anything else you can observe.
          </p>

          <div className="assessment-tips">
            <div>
              <strong>01</strong>
              <span>Choose one object.</span>
            </div>

            <div>
              <strong>02</strong>
              <span>Draw it naturally.</span>
            </div>

            <div>
              <strong>03</strong>
              <span>Don't try to make it perfect.</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/assessment-upload")}
          >
            I'm Ready to Draw <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    </main>
  );
}
