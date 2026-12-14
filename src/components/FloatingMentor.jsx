
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/floatingMentor.css";

const positions = [
  { right: "26px", bottom: "28px" },
  { right: "32px", bottom: "100px" },
  { right: "30px", top: "120px" },
  { left: "24px", bottom: "30px" },
  { right: "22px", top: "42%" },
];

export default function FloatingMentor() {
  const location = useLocation();
  const navigate = useNavigate();

  const [positionIndex, setPositionIndex] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setPositionIndex((previous) => (previous + 1) % positions.length);
    setOpen(false);
  }, [location.pathname]);

  const position = positions[positionIndex];

  return (
    <div
      className="floating-mentor"
      style={position}
      aria-label="Art Mentor assistant"
    >
      {open && (
        <div className="floating-mentor-card">
          <button
            type="button"
            className="floating-mentor-close"
            onClick={() => setOpen(false)}
            aria-label="Close Art Mentor assistant"
          >
            ×
          </button>

          <strong>Your Art Mentor</strong>

          <p>
            What are you working on today? Open a lesson or your daily
            mission, and I’ll be here when you need help.
          </p>

          <button
            type="button"
            className="floating-mentor-action"
            onClick={() => {
              setOpen(false);
              navigate("/mission");
            }}
          >
            Go to daily mission
          </button>
        </div>
      )}

      <button
        type="button"
        className="floating-mentor-button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close Art Mentor" : "Open Art Mentor"}
        aria-expanded={open}
      >
        <img
          src={`${import.meta.env.BASE_URL}artmentor-logo.png`}
          alt=""
        />
      </button>
    </div>
  );
}
