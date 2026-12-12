import { useNavigate } from "react-router-dom";
import "../styles/missionComplete.css";

export default function MissionComplete() {
  const navigate = useNavigate();

  return (
    <main className="mission-complete-page">

      <div className="mission-complete-content">

        <div className="completion-symbol">
          ✦
        </div>

        <p className="completion-label">
          MISSION COMPLETE
        </p>

        <h1>
          You showed up
          <span> for your art.</span>
        </h1>

        <p>
          Every time you practice, you learn a little more
          about how you see and create.
        </p>

        <div className="completion-stats">

          <div>
            <strong>01</strong>
            <span>Mission completed</span>
          </div>

          <div>
            <strong>01</strong>
            <span>Day of your journey</span>
          </div>

          <div>
            <strong>✦</strong>
            <span>Keep creating</span>
          </div>

        </div>

        {/* ==========================================
            MAIN NEXT STEP
        ========================================== */}

        <button
          onClick={() =>
            navigate("/mission-review")
          }
        >
          Compare My Progress →
        </button>

        {/* ==========================================
            SECONDARY OPTION
        ========================================== */}

        <button
          onClick={() =>
            navigate("/dashboard")
          }
          style={{
            marginTop: "0.75rem",
            background: "transparent",
            color: "inherit",
            border: "1px solid currentColor",
          }}
        >
          Go to My Dashboard
        </button>

      </div>

    </main>
  );
}