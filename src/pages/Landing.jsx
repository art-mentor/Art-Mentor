import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { analyzeArtwork } from "../services/sketchlingAI";
import "../styles/landing.css";

const faqs = [
  ["Who is Art Mentor for?", "Art Mentor is being designed for artists aged 12 and above, from curious beginners to developing traditional and multimedia artists."],
  ["Do I need to be good at drawing already?", "Not at all. You can start with the foundations, build your observation skills and learn at a pace that feels manageable."],
  ["Do I need special art supplies?", "No. Many foundational exercises can begin with a pencil and paper. You can use the materials you already have."],
  ["Can Art Mentor look at my artwork?", "Yes. Upload your artwork to receive feedback about visible aspects of your actual image. The guidance is a learning aid, not a final verdict on your art."],
  ["Will the feedback always be right?", "No. AI feedback can be incomplete or mistaken. Treat it as a learning aid, use your own judgement and ask a teacher when you need a second perspective."],
  ["Is Art Mentor available now?", "Art Mentor is being developed. The options on this page connect to the current app routes; availability of individual features depends on what has been implemented and tested."],
];

const features = [
  { number: "01", symbol: "✳", title: "Know what to practise", text: "Get a clearer next step instead of wondering what to draw, study or improve.", color: "am-feature-peach" },
  { number: "02", symbol: "◌", title: "Understand the foundations", text: "Build your eye for shapes, proportions, shading, perspective, colour and composition.", color: "am-feature-lilac" },
  { number: "03", symbol: "✧", title: "Get thoughtful guidance", text: "Ask questions and work through difficult concepts with patient, practical explanations.", color: "am-feature-yellow" },
  { number: "04", symbol: "↗", title: "Make room for your style", text: "Learn the principles behind art without losing the freedom to experiment.", color: "am-feature-blue" },
];

const beliefs = [
  ["01", "Explain, don't just correct.", "Feedback should help you understand what to practise next—not leave you with a simple good-or-bad verdict."],
  ["02", "Progress is personal.", "Different artists need different starting points, materials, interests and pace."],
  ["03", "Your judgement still matters.", "Suggestions are tools for learning, not unquestionable answers. Keep developing your own eye."],
];

const steps = [
  ["01", "Tell us where you're starting", "Share your experience, interests and what you'd like to learn."],
  ["02", "Find your next step", "Explore a learning path and choose a topic that feels manageable today."],
  ["03", "Practise at your own pace", "Make something, notice what changes, and come back when you're ready."],
];

const LOADING_STATUSES = [
  "Looking closely at your artwork...",
  "Analyzing visible forms, lines, and composition...",
  "Mapping out constructive next steps...",
  "Polishing your mentor feedback..."
];

function Mark({ small = false }) {
  return (
    <span className={`am-mark${small ? " am-mark-small" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <rect x="2" y="2" width="96" height="96" rx="28" fill="currentColor" />
        <path d="M50 19C56 37 63 44 81 50C63 56 56 63 50 81C44 63 37 56 19 50C37 44 44 37 50 19Z" fill="white" />
      </svg>
    </span>
  );
}

function Brand() {
  return (
    <Link to="/" className="am-brand" aria-label="Art Mentor home">
      <Mark />
      <span>
        <strong>Art Mentor</strong>
        <small>Make room for your creativity.</small>
      </span>
    </Link>
  );
}

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function WorkspacePreview() {
  return (
    <div className="am-preview-wrap" aria-label="Preview of the Art Mentor learning space">
      <div className="am-preview">
        <div className="am-preview-head">
          <div className="am-preview-brand">
            <Mark small />
            <b>Art Mentor</b>
          </div>
          <span className="am-space-label"><i /> YOUR CREATIVE SPACE</span>
        </div>

        <div className="am-preview-body">
          <aside className="am-preview-rail" aria-hidden="true">
            <span className="active">⌂</span>
            <span>▧</span>
            <span>✎</span>
            <span>◷</span>
          </aside>

          <div className="am-preview-main">
            <div className="am-preview-kicker">YOUR NEXT LITTLE STEP</div>
            <h3>Let's practise observation.</h3>
            <p className="am-preview-sub">Start with the shapes you can see.</p>

            <div className="am-preview-grid">
              <div className="am-study-card">
                <span className="am-card-label">TODAY'S STUDY</span>
                <div className="am-cup-art" aria-hidden="true">
                  <svg viewBox="0 0 300 230">
                    <path d="M202 86h29c29 0 36 21 31 45-5 25-20 34-49 30" fill="none" stroke="#493d58" strokeWidth="4" strokeLinecap="round" />
                    <path d="M83 69c24 8 116 8 140 0l-13 132c-31 16-83 16-114 0L83 69Z" fill="#f8d6c8" stroke="#493d58" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M83 69c28 10 111 10 140 0" fill="none" stroke="#493d58" strokeWidth="4" />
                    <path d="M113 119c22 9 58 9 82 0" fill="none" stroke="#8965f5" strokeWidth="4" strokeLinecap="round" />
                    <path d="m126 41 20-19m25 17 18-22" stroke="#d99479" strokeWidth="4" strokeLinecap="round" />
                    <path d="m55 48 8 8m0-8-8 8m183-8 8 8m0-8-8 8" stroke="#8965f5" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                </div>
                <div className="am-study-caption">Observe · Simplify · Sketch</div>
              </div>

              <div className="am-learning-note">
                <span className="am-card-label">LEARNING NOTE</span>
                <strong>Look for the big shapes first.</strong>
                <p>Details become easier when the basic form feels right.</p>
                <div className="am-progress"><i /></div>
                <small>FOUNDATION / 01</small>
              </div>
            </div>

            <div className="am-preview-foot"><i /> A little practice goes a long way.</div>
          </div>
        </div>
      </div>

      <div className="am-float-note am-float-note-top">
        <span>✳</span>
        <div><b>Small steps</b><small>Build real understanding</small></div>
      </div>

      <div className="am-float-note am-float-note-bottom">
        <span className="am-float-check">✓</span>
        <div><b>Your pace, your path</b><small>Progress without pressure</small></div>
      </div>
    </div>
  );
}

function parseFeedbackValue(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return value;
}

function getFeedbackItems(value) {
  const parsed = parseFeedbackValue(value);
  if (Array.isArray(parsed)) {
    return parsed.flatMap((item) => getFeedbackItems(item));
  }
  if (parsed && typeof parsed === "object") {
    return [parsed];
  }
  if (typeof parsed === "string") {
    return parsed
      .split(/\r?\n/)
      .map((item) =>
        item
          .trim()
          .replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "")
          .replace(/^["']|["']$/g, "")
          .trim()
      )
      .filter(Boolean);
  }
  return [];
}

function getFeedbackText(item) {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") {
    return (
      item.observation ||
      item.text ||
      item.description ||
      item.feedback ||
      item.message ||
      item.content ||
      ""
    );
  }
  return "";
}

function FeedbackList({ items, emptyText }) {
  const cleanItems = getFeedbackItems(items)
    .map(getFeedbackText)
    .filter(Boolean)
    .slice(0, 4);

  if (!cleanItems.length) {
    return emptyText ? <p className="am-review-muted">{emptyText}</p> : null;
  }

  return (
    <ul className="am-review-list">
      {cleanItems.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`}>
          <span className="am-review-bullet" aria-hidden="true">✓</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function ArtworkReview({ analysis }) {
  if (analysis.isArtwork === false) {
    return (
      <div className="am-result" aria-live="polite">
        <div className="am-review-header">
          <div>
            <span className="am-result-label">ART MENTOR · IMAGE CHECK</span>
            <h3>Let's take another look.</h3>
            <p>We couldn't confidently identify this image as an artwork.</p>
          </div>
          <span className="am-review-status am-review-status-neutral">
            Image check
          </span>
        </div>

        <div className="am-review-empty">
          <span className="am-review-empty-icon">↗</span>
          <div>
            <b>Try a clearer artwork photo</b>
            <p>
              {analysis.overallThought ||
                analysis.explanation ||
                "Try uploading a clear photo of a drawing, painting or other artwork."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const observations = getFeedbackItems(analysis.observations)
    .map(getFeedbackText)
    .filter(Boolean)
    .slice(0, 4);

  const strengths = getFeedbackItems(analysis.strengths)
    .map(getFeedbackText)
    .filter(Boolean)
    .slice(0, 4);

  const improvements = getFeedbackItems(analysis.improvements).slice(0, 4);
  const mission = analysis.nextMission;

  return (
    <div className="am-result" aria-live="polite">
      <div className="am-review-header">
        <div>
          <span className="am-result-label">ART MENTOR · ARTWORK REVIEW</span>
          <h3>Your artwork, understood.</h3>
          <p>A closer look at what you're making and where you could go next.</p>
        </div>

        <span className="am-review-status">
          <i aria-hidden="true" />
          Review complete
        </span>
      </div>

      {(analysis.artworkType || analysis.medium) && (
        <div className="am-review-meta">
          {analysis.artworkType && <span>{analysis.artworkType}</span>}
          {analysis.medium && <span>{analysis.medium}</span>}
        </div>
      )}

      {analysis.overallThought && (
        <section className="am-review-overview">
          <span className="am-review-section-label">THE BIG PICTURE</span>
          <p>{analysis.overallThought}</p>
        </section>
      )}

      {(observations.length > 0 || strengths.length > 0) && (
        <div className="am-review-columns">
          {observations.length > 0 && (
            <section className="am-review-panel">
              <div className="am-review-panel-heading">
                <span className="am-review-panel-icon am-icon-observe">◉</span>
                <div>
                  <span className="am-review-section-label">OBSERVATIONS</span>
                  <h4>What I can see</h4>
                </div>
              </div>
              <FeedbackList items={observations} />
            </section>
          )}

          {strengths.length > 0 && (
            <section className="am-review-panel">
              <div className="am-review-panel-heading">
                <span className="am-review-panel-icon am-icon-strength">✳</span>
                <div>
                  <span className="am-review-section-label">STRENGTHS</span>
                  <h4>What's working</h4>
                </div>
              </div>
              <FeedbackList items={strengths} />
            </section>
          )}
        </div>
      )}

      {improvements.length > 0 && (
        <section className="am-review-improvements">
          <div className="am-review-section-heading">
            <span className="am-review-section-label">ROOM TO EXPLORE</span>
            <h4>Ideas for your next step</h4>
            <p>These are opportunities to experiment with, not things you must fix.</p>
          </div>

          <div className="am-improvement-list">
            {improvements.map((item, index) => {
              const isObject = item && typeof item === "object";
              const area = isObject ? item.area : "";
              const observation = isObject
                ? item.observation || item.description || item.feedback || item.text
                : item;
              const why = isObject ? item.whyItMatters : "";
              const exercise = isObject ? item.exercise : "";

              return (
                <article className="am-improvement-item" key={`improvement-${index}`}>
                  <span className="am-improvement-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="am-improvement-content">
                    {area && <span className="am-improvement-area">{area}</span>}
                    {observation && <p>{observation}</p>}
                    {why && (
                      <div className="am-improvement-why">
                        <b>Why it matters</b>
                        <span>{why}</span>
                      </div>
                    )}
                    {exercise && (
                      <div className="am-improvement-exercise">
                        <span className="am-exercise-icon">✎</span>
                        <div>
                          <b>Try this</b>
                          <p>{exercise}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {mission && (mission.title || mission.description) && (
        <section className="am-review-mission">
          <div className="am-mission-topline">
            <span>YOUR NEXT PRACTICE</span>
            <span>✳</span>
          </div>
          {mission.title && <h4>{mission.title}</h4>}
          {mission.description && <p>{mission.description}</p>}
        </section>
      )}

      <div className="am-review-footer">
        <p>
          AI guidance can miss things. Use it as a learning aid, not a final
          verdict on your artwork.
        </p>
        <Link className="am-text-link am-result-next" to="/signup">
          Continue with Art Mentor <Arrow />
        </Link>
      </div>
    </div>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [loadingStatusIndex, setLoadingStatusIndex] = useState(0);
  const [error, setError] = useState("");
  const fileInput = useRef(null);

  // Clean up preview object URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Cycle through loading status messages while reviewing
  useEffect(() => {
    let interval;
    if (isReviewing) {
      interval = setInterval(() => {
        setLoadingStatusIndex((prev) => (prev + 1) % LOADING_STATUSES.length);
      }, 1800);
    } else {
      setLoadingStatusIndex(0);
    }
    return () => clearInterval(interval);
  }, [isReviewing]);

  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    setError("");
    setAnalysis(null);

    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      setError("Please choose a PNG, JPG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const fileToDataUrl = (selectedFile) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string" && reader.result.startsWith("data:image/")) {
          resolve(reader.result);
        } else {
          reject(new Error("We couldn't read that image. Please choose it again."));
        }
      };
      reader.onerror = () => {
        reject(new Error("We couldn't read that image. Please try again."));
      };
      reader.readAsDataURL(selectedFile);
    });

  const reviewArtwork = async () => {
    if (!file) {
      setError("Upload your artwork first so Art Mentor can review the actual image.");
      fileInput.current?.click();
      return;
    }

    setError("");
    setAnalysis(null);
    setIsReviewing(true);

    try {
      const imageDataUrl = await fileToDataUrl(file);
      const result = await analyzeArtwork(imageDataUrl, {
        intention: "Please give a thoughtful, image-specific first review.",
      });

      if (!result || typeof result !== "object") {
        throw new Error("The review came back incomplete. Please try again.");
      }

      if (result.isArtwork === false) {
        setAnalysis(result);
      } else if (
        !result.overallThought &&
        !result.observations?.length &&
        !result.strengths?.length &&
        !result.improvements?.length
      ) {
        throw new Error("The review didn't include enough visual detail. Please try again.");
      } else {
        setAnalysis(result);
      }
    } catch (reviewError) {
      console.error("Landing artwork review failed:", reviewError);
      const message = reviewError?.message || "The review couldn't be completed.";
      const safeMessage = /Sketchling/i.test(message)
        ? "Art Mentor couldn't complete the review. Please try again."
        : message;

      setError(
        /502|503|504|high demand|overloaded|temporarily unavailable/i.test(message)
          ? "The AI review service is temporarily busy. Your artwork is still here—please try again in a moment."
          : safeMessage
      );
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <main className="am-landing">
      <a className="am-skip" href="#am-main">Skip to content</a>

      <header className="am-header">
        <div className="am-header-inner">
          <Brand />

          <button
            className="am-menu"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            <span />
            <span />
          </button>

          <nav
            className={menuOpen ? "am-nav is-open" : "am-nav"}
            aria-label="Main navigation"
          >
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#try-a-prompt" onClick={() => setMenuOpen(false)}>Try a prompt</a>
            <a href="#faqs" onClick={() => setMenuOpen(false)}>FAQs</a>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
            <Link
              className="am-button am-button-nav"
              to="/signup"
              onClick={() => setMenuOpen(false)}
            >
              Get started <Arrow />
            </Link>
          </nav>
        </div>
      </header>

      <div id="am-main">
        <section className="am-hero">
          <div className="am-hero-glow" />

          <div className="am-hero-inner">
            <div className="am-hero-copy">
              <div className="am-eyebrow">
                <i /> ART LEARNING, WITH ROOM TO EXPLORE
              </div>

              <h1>Learn the art<br />of <em>seeing.</em></h1>

              <p className="am-hero-text">
                Understand the shapes, choices and techniques behind your art.
                Start wherever you are. Grow at your own pace.
              </p>

              <div className="am-hero-actions">
                <Link className="am-button" to="/signup">
                  Get started <Arrow />
                </Link>
                <a className="am-text-link" href="#how-it-works">
                  See how it works <span>↓</span>
                </a>
              </div>

              <div className="am-hero-trust">
                <span>✳</span>
                <p>
                  For curious beginners and growing artists.
                  <br />
                  <small>No perfect sketch required.</small>
                </p>
              </div>
            </div>

            <WorkspacePreview />
          </div>

          <div className="am-hero-bottom">
            <span>LEARN WITH CURIOSITY</span>
            <i />
            <span>CREATE WITHOUT THE PRESSURE</span>
            <i />
            <span>GROW AT YOUR OWN PACE</span>
          </div>
        </section>

        <section className="am-welcome">
          <span>✳</span>
          <p>A daily micro-practice space for learning real art—one small discovery at a time.</p>
          <b>Come as you are.</b>
        </section>

        <section className="am-section am-how" id="how-it-works">
          <div className="am-section-head">
            <div>
              <div className="am-eyebrow">01 / A CLEARER WAY TO LEARN</div>
              <h2>Make sense of<br /><em>what you see.</em></h2>
            </div>
            <p>
              Art can feel overwhelming when every tutorial starts somewhere
              different. Art Mentor helps you understand what to practise next,
              so you can spend less time guessing and more time learning.
            </p>
          </div>

          <div className="am-feature-grid">
            {features.map((feature) => (
              <article
                className={`am-feature ${feature.color}`}
                key={feature.number}
              >
                <span>{feature.number}</span>
                <i>{feature.symbol}</i>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="am-dark-section">
          <div className="am-dark-inner">
            <div>
              <div className="am-eyebrow am-eyebrow-light">
                02 / YOUR NEXT LITTLE STEP
              </div>
              <h2>You don't need<br />the whole map.</h2>
              <p>
                Start with what interests you. Build a rhythm that fits your
                life, and let your practice grow from there.
              </p>
              <Link className="am-button am-button-light" to="/signup">
                Let's get started <Arrow />
              </Link>
            </div>

            <div className="am-steps">
              {steps.map(([number, title, text]) => (
                <article key={number}>
                  <span>{number}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
              <div className="am-dark-note">
                ✳ &nbsp; Your pace is allowed to change.
              </div>
            </div>
          </div>
        </section>

        <section className="am-section am-approach">
          <div className="am-approach-copy">
            <div className="am-eyebrow">03 / WHAT WE BELIEVE</div>
            <h2>Your art is not<br /><em>a test you pass.</em></h2>
            <p>
              Learning grows through practice, honest feedback and the freedom
              to try again. The goal isn't to make every drawing perfect. It's
              to help you understand what you're doing and why.
            </p>
          </div>

          <div className="am-beliefs">
            {beliefs.map(([number, title, text]) => (
              <article key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="am-upload-section" id="try-a-prompt">
          <div className="am-upload-inner">
            <div className="am-upload-copy">
              <div className="am-eyebrow">04 / TRY YOUR ARTWORK</div>
              <h2>Have something<br /><em>you've made?</em></h2>
              <p>
                Upload a drawing and get thoughtful feedback based on what is
                actually visible in your artwork—not a generic sample or a score.
              </p>

              <div className="am-upload-promise">
                <Mark small />
                <span>
                  <b>Constructive, specific feedback.</b>
                  <small>Not a score. Not a competition.</small>
                </span>
              </div>
            </div>

            <div className="am-upload-card">
              <div className="am-upload-card-head">
                <span>YOUR ARTWORK</span>
                <span>AI ART REVIEW</span>
              </div>

              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={chooseFile}
                hidden
              />

              <button
                type="button"
                className={`am-dropzone${preview ? " has-image" : ""}`}
                onClick={() => fileInput.current?.click()}
                aria-label={preview ? "Choose a different artwork" : "Upload your artwork"}
              >
                {preview ? (
                  <img src={preview} alt="Your uploaded artwork" />
                ) : (
                  <>
                    <span className="am-upload-icon">↑</span>
                    <b>Upload your artwork</b>
                    <small>PNG, JPG or WEBP · up to 10 MB</small>
                  </>
                )}
              </button>

              {file && <div className="am-file-name">{file.name}</div>}

              <button
                className="am-button am-review-button"
                type="button"
                onClick={reviewArtwork}
                disabled={isReviewing || !file}
              >
                {isReviewing
                  ? "Reviewing your artwork…"
                  : analysis
                    ? "Review again"
                    : "Review my artwork"}
                <Arrow />
              </button>

              {isReviewing && (
                <p className="am-upload-foot" role="status" aria-live="polite">
                  {LOADING_STATUSES[loadingStatusIndex]}
                </p>
              )}

              {error && (
                <div role="alert">
                  <p className="am-error">{error}</p>
                  {file && (
                    <button
                      type="button"
                      className="am-text-link"
                      onClick={reviewArtwork}
                      disabled={isReviewing}
                    >
                      Try again ↻
                    </button>
                  )}
                </div>
              )}

              {analysis && <ArtworkReview analysis={analysis} />}

              <p className="am-upload-foot">
                Your uploaded image is sent to Art Mentor's AI review service
                to generate feedback about that image. Please don't upload
                private or sensitive images.
              </p>
            </div>
          </div>
        </section>

        <section className="am-faq-section am-section" id="faqs">
          <div className="am-faq-layout">
            <div className="am-faq-intro">
              <div className="am-eyebrow">05 / GOOD QUESTIONS</div>
              <h2>A few things<br /><em>to know first.</em></h2>
              <p>Some quick answers before you find your starting point.</p>
              <a className="am-text-link" href="mailto:hello@artmentor.app">
                Still have a question? Contact us ↗
              </a>
            </div>

            <div className="am-faq-list">
              {faqs.map(([question, answer], index) => (
                <article
                  className={`am-faq${faqOpen === index ? " is-open" : ""}`}
                  key={question}
                >
                  <button
                    type="button"
                    aria-expanded={faqOpen === index}
                    onClick={() =>
                      setFaqOpen(faqOpen === index ? -1 : index)
                    }
                  >
                    <span>{question}</span>
                    <i>{faqOpen === index ? "−" : "+"}</i>
                  </button>

                  <div
                    className="am-faq-answer"
                    hidden={faqOpen !== index}
                  >
                    <p>{answer}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="am-closing">
          <div className="am-closing-spark">✳</div>
          <div className="am-eyebrow am-eyebrow-light">
            YOUR CREATIVE SPACE IS WAITING
          </div>
          <h2>Bring your curiosity.<br /><em>We'll start there.</em></h2>
          <p>You don't have to call yourself an artist to begin learning like one.</p>
          <Link className="am-button am-button-light" to="/signup">
            Find your starting point <Arrow />
          </Link>
          <small>Start small. Stay curious. Make it yours.</small>
        </section>
      </div>

      <footer className="am-footer">
        <div className="am-footer-main">
          <div>
            <Brand />
            <p>A little more understanding.<br />A little more room to create.</p>
          </div>

          <div>
            <b>EXPLORE</b>
            <a href="#how-it-works">How it works</a>
            <a href="#try-a-prompt">Try a prompt</a>
            <a href="#faqs">FAQs</a>
          </div>

          <div>
            <b>YOUR SPACE</b>
            <Link to="/signup">Create an account</Link>
            <Link to="/login">Log in</Link>
          </div>

          <div className="am-footer-note">
            <span>✳</span>
            <p>Art is a practice,<br />not a performance.</p>
            <small>Keep making room for it.</small>
          </div>
        </div>

        <div className="am-footer-bottom">
          <span>© {new Date().getFullYear()} Art Mentor</span>
          <span>Built for the love of learning art.</span>
          <a href="#am-main">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}