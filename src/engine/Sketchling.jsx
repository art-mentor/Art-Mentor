
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { askSketchling } from "../services/sketchlingAI";
import "./sketchling.css";
import "../layouts/workspace-polish.css";

const logoSrc = `${import.meta.env.BASE_URL}artmentor-logo.png`;

const SUGGESTED_QUESTION =
  "How can I practise more accurate proportions?";

function getResponseText(response) {
  if (typeof response === "string") {
    return response.trim();
  }

  if (response && typeof response === "object") {
    const possibleText =
      response.answer ||
      response.response ||
      response.message ||
      response.text;

    if (typeof possibleText === "string") {
      return possibleText.trim();
    }
  }

  return "";
}

export default function Sketchling({
  page = "dashboard",
  context = {},
}) {
  const location = useLocation();
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsOpen(false);
    setError("");
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !bodyRef.current) return;

    bodyRef.current.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, error, isOpen]);

  async function handleAsk(customQuestion) {
    const trimmedQuestion = (
      typeof customQuestion === "string"
        ? customQuestion
        : question
    ).trim();

    if (!trimmedQuestion || loading) return;

    setLoading(true);
    setError("");
    setQuestion("");

    const userMessage = {
      id: `${Date.now()}-user`,
      role: "artist",
      text: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);

    try {
      const response = await askSketchling(trimmedQuestion, {
        page,
        ...context,
      });

      const answerText = getResponseText(response);

      if (!answerText) {
        throw new Error(
          "Sketchling returned an empty response. Please try again."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-mentor`,
          role: "mentor",
          text: answerText,
        },
      ]);
    } catch (err) {
      setError(
        err?.message ||
          "Your mentor couldn't respond right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleAsk();
    }
  }

  function openChat() {
    setIsOpen(true);
    setError("");
  }

  function closeChat() {
    setIsOpen(false);
  }

  return createPortal(
    <>
      <div className="sketchling-positioner">
        <button
          type="button"
          className={`sketchling-floating-button ${
            isOpen ? "sketchling-floating-button-open" : ""
          }`}
          onClick={() => {
            if (isOpen) {
              closeChat();
            } else {
              openChat();
            }
          }}
          aria-label={
            isOpen
              ? "Close Art Mentor chat"
              : "Open Art Mentor chat"
          }
          aria-expanded={isOpen}
          aria-controls="sketchling-chat-panel"
          title="Ask your Art Mentor"
        >
          <img src={logoSrc} alt="" />

          {!isOpen && (
            <span
              className="sketchling-button-sparkle"
              aria-hidden="true"
            >
              ✦
            </span>
          )}
        </button>
      </div>

      {isOpen && (
        <section
          id="sketchling-chat-panel"
          className="sketchling-chat-panel"
          aria-label="Art Mentor chat"
        >
          <header className="sketchling-chat-header">
            <div className="sketchling-chat-title">
              <span className="sketchling-chat-logo">
                <img src={logoSrc} alt="" />
              </span>

              <div>
                <h3>Art Mentor</h3>
                <span>Your friendly art-learning guide</span>
              </div>
            </div>

            <button
              type="button"
              className="sketchling-chat-close"
              onClick={closeChat}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div
            ref={bodyRef}
            className="sketchling-chat-body"
            aria-live="polite"
            aria-busy={loading}
          >
            {messages.length === 0 && !loading && !error && (
              <div className="sketchling-chat-empty">
                <div
                  className="sketchling-chat-empty-icon"
                  aria-hidden="true"
                >
                  ✦
                </div>

                <h4>What are we figuring out today?</h4>

                <p>
                  Ask about drawing techniques, your current lesson,
                  proportions, shading, perspective or your artwork.
                </p>

                <button
                  type="button"
                  className="sketchling-suggestion"
                  onClick={() => handleAsk(SUGGESTED_QUESTION)}
                  disabled={loading}
                >
                  Try: “{SUGGESTED_QUESTION}”
                </button>
              </div>
            )}

            {messages.map((message) => (
              <article
                key={message.id}
                className={`sketchling-message ${
                  message.role === "artist"
                    ? "sketchling-message-artist"
                    : "sketchling-message-mentor"
                }`}
              >
                <span className="sketchling-message-label">
                  {message.role === "artist" ? "You" : "Art Mentor"}
                </span>

                <p>{message.text}</p>
              </article>
            ))}

            {loading && (
              <div className="sketchling-loading" role="status">
                <span />
                <span />
                <span />

                <span className="sketchling-loading-label">
                  Thinking it through…
                </span>
              </div>
            )}

            {error && (
              <div className="sketchling-error" role="alert">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => {
                    const lastArtistMessage = [...messages]
                      .reverse()
                      .find((message) => message.role === "artist");

                    if (lastArtistMessage) {
                      setMessages((previous) =>
                        previous.filter(
                          (message) =>
                            message.id !== lastArtistMessage.id
                        )
                      );

                      handleAsk(lastArtistMessage.text);
                    }
                  }}
                  disabled={loading}
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          <form
            className="sketchling-chat-input-area"
            onSubmit={(event) => {
              event.preventDefault();
              handleAsk();
            }}
          >
            <textarea
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your art question…"
              aria-label="Your question for Art Mentor"
              rows={2}
              maxLength={2000}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="sketchling-ask-button"
            >
              {loading ? "…" : "Ask"}
            </button>
          </form>
        </section>
      )}
    </>,
    document.body
  );
}
