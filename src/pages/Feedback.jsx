import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { generateSketchlingFeedback } from "../ai/feedback";
import "../styles/feedback.css";

function readJSON(key, fallback = {}) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function Feedback() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [visibleMessages, setVisibleMessages] = useState([]);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const profile = readJSON("artistProfile", {});
      const reflection = readJSON("artworkReflection", {});
      const uploadCount =
        Number(localStorage.getItem("uploadCount")) || 0;

      const result = generateSketchlingFeedback({
        artType: profile.artTypes || [],
        goals: profile.goals || [],
        proudOf: reflection.proudOf || [],
        difficult: reflection.difficult || [],
        uploadCount,
      });

      if (!Array.isArray(result) || result.length === 0) {
        setMessages([
          "Every artwork gives you something to learn from.",
          "Choose one detail you like and one skill you want to practise next.",
        ]);
        return;
      }

      setMessages(result);
    } catch {
      setError(
        "Your feedback could not be prepared. You can still continue to your dashboard."
      );
    }
  }, []);

  useEffect(() => {
    if (!messages.length) return undefined;

    let index = 0;

    const timer = window.setInterval(() => {
      setVisibleMessages((previous) => [
        ...previous,
        messages[index],
      ]);

      index += 1;

      if (index >= messages.length) {
        window.clearInterval(timer);
        setFinished(true);
      }
    }, 900);

    return () => window.clearInterval(timer);
  }, [messages]);

  return (
    <main className="feedback-page">
      <section className="feedback-card" aria-labelledby="feedback-title">
        <header className="feedback-header">
          <img
            src="/artmentor-logo.png"
            alt=""
            className="feedback-sketchling"
          />

          <div>
            <p className="feedback-label">YOUR ART JOURNEY</p>
            <h1 id="feedback-title">
              Let’s reflect on what you learned.
            </h1>
          </div>
        </header>

        {error && (
          <div className="feedback-error" role="alert">
            {error}
          </div>
        )}

        <div className="conversation" aria-live="polite">
          {visibleMessages.map((line, index) => (
            <p
              key={`${index}-${String(line)}`}
              className="message message-show"
            >
              {line}
            </p>
          ))}
        </div>

        {(finished || error || messages.length === 0) && (
          <button
            type="button"
            className="continue-button"
            onClick={() => navigate("/dashboard")}
          >
            Return to your dashboard
          </button>
        )}
      </section>
    </main>
  );
}