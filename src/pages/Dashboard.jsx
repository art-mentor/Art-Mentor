
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sketchling from "../engine/Sketchling";
import "../styles/dashboard.css";

const GREETINGS = [
  "The studio was looking a little too ordinary without your particular kind of chaos.",
  "You've got that look. The one that usually ends in a masterpiece.",
  "Darling, even the blank canvas is nervous about what you'll do to it.",
  "Well, if it isn't the reason this studio has trust issues with blank canvases.",
  "I was going to behave today. Then you showed up with an imagination.",
  "You and a blank canvas? I almost feel sorry for the canvas.",
  "Someone alert the colour wheel. Its favourite troublemaker is here.",
  "I see we're making art and questionable decisions with colour again.",
  "You have a suspicious amount of potential. Should I be worried?",
  "The canvas is blank, the possibilities aren't.",
  "Oh, good. The person with absolutely no intention of playing it safe is here.",
  "I hope you've brought your imagination. Mine has been making assumptions.",
  "Let's make something that makes the other canvases jealous.",
  "Oh, there you are. I was beginning to think the muse had stolen you.",
  "Is it getting warmer in here, or did you just bring your colour palette?",
  "I see the artist has returned to cause a little creative trouble.",
  "Well, well. My favourite plot twist in the art studio.",
  "Careful, your creativity is showing.",
  "If creativity were a crime, I'd advise you to stop looking so suspicious.",
  "Not to be dramatic, but the colour wheel has been waiting for you.",
  "I hope your imagination is behaving today. Though, I wouldn't count on it.",
];

const WHISPERS = [
  "A shadow is just light being dramatic.",
  "Your sketch doesn't need permission to be messy.",
  "Sometimes the best line is the one you didn't plan.",
  "The eraser is a tool, not a confession.",
  "A little imperfection gives a drawing somewhere to breathe.",
];

const TOOLS = [
  {
    id: "guide",
    number: "01",
    title: "Artwork Guide",
    description:
      "Build your artwork step by step, from the first shapes to the details.",
    route: "/artwork-guide",
    symbol: "✳",
  },
  {
    id: "compare",
    number: "02",
    title: "Compare My Drawing",
    description:
      "Compare your sketch with a reference and understand what to adjust.",
    route: "/compare-my-drawing",
    symbol: "◫",
  },
  {
    id: "review",
    number: "03",
    title: "Artwork Review",
    description:
      "Get thoughtful feedback on what's working and what to explore next.",
    route: "/assessment-upload",
    symbol: "⌁",
  },
];

function readArtistProfile() {
  try {
    return JSON.parse(localStorage.getItem("artistProfile") || "{}");
  } catch {
    return {};
  }
}

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem("artMentorProgress") || "{}");
  } catch {
    return {};
  }
}

function getFirstName(profile) {
  const possibleName =
    profile?.name ||
    profile?.fullName ||
    profile?.displayName ||
    localStorage.getItem("artMentorName") ||
    "Artist";

  return String(possibleName).trim().split(/\s+/)[0] || "Artist";
}

function getGreetingIndex() {
  try {
    const key = "artMentorGreetingIndex";
    const previous = Number(sessionStorage.getItem(key) || "-1");
    const next = (previous + 1) % GREETINGS.length;

    sessionStorage.setItem(key, String(next));
    return next;
  } catch {
    return Math.floor(Math.random() * GREETINGS.length);
  }
}

function getStageName(profile, progress) {
  const possibleStage =
    progress?.currentStageName ||
    progress?.stageName ||
    progress?.currentStage ||
    profile?.currentStage ||
    profile?.startingLevel;

  if (typeof possibleStage === "string" && possibleStage.trim()) {
    return possibleStage.trim();
  }

  const level = String(
    localStorage.getItem("artMentorStartingLevel") ||
      profile?.level ||
      profile?.startingLevel ||
      ""
  ).toLowerCase();

  if (level.includes("beginner")) return "Form & Structure";
  if (level.includes("intermediate")) return "Light & Form";
  if (level.includes("advanced")) return "Composition & Expression";

  return "Form & Structure";
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(readArtistProfile);
  const [progress, setProgress] = useState(readProgress);
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [whisperIndex, setWhisperIndex] = useState(0);

  useEffect(() => {
    setGreetingIndex(getGreetingIndex());
    setWhisperIndex(Math.floor(Math.random() * WHISPERS.length));

    const refreshDashboard = () => {
      setProfile(readArtistProfile());
      setProgress(readProgress());
    };

    window.addEventListener("artmentor-profile-updated", refreshDashboard);
    window.addEventListener("artmentor-progress-updated", refreshDashboard);
    window.addEventListener("storage", refreshDashboard);

    return () => {
      window.removeEventListener(
        "artmentor-profile-updated",
        refreshDashboard
      );
      window.removeEventListener(
        "artmentor-progress-updated",
        refreshDashboard
      );
      window.removeEventListener("storage", refreshDashboard);
    };
  }, []);

  const firstName = useMemo(() => getFirstName(profile), [profile]);

  const stageName = useMemo(
    () => getStageName(profile, progress),
    [profile, progress]
  );

  const avatarText = firstName.slice(0, 1).toUpperCase();

  const greetingLine = GREETINGS[greetingIndex] || GREETINGS[0];
  const whisper = WHISPERS[whisperIndex] || WHISPERS[0];

  return (
    <main className="studio-dashboard">
      <header className="studio-header">
        <div className="studio-brand">
          <img
            className="studio-brand-logo"
            src={`${import.meta.env.BASE_URL}artmentor-logo.png`}
            alt="Art Mentor"
            style={{
              display: "block",
              width: "42px",
              height: "42px",
              minWidth: "42px",
              objectFit: "contain",
              objectPosition: "center",
              flexShrink: 0,
              visibility: "visible",
              opacity: 1,
            }}
          />

          <div className="studio-brand-copy">
            <span className="studio-brand-name">Art Mentor</span>
            <span className="studio-brand-caption">YOUR CREATIVE SPACE</span>
          </div>
        </div>

        <button
          className="studio-profile"
          type="button"
          onClick={() => navigate("/profile")}
          aria-label="Open your profile"
        >
          <span className="studio-profile-avatar">{avatarText}</span>
          <span className="studio-profile-name">{firstName}</span>
          <span className="studio-profile-chevron" aria-hidden="true">
            ⌄
          </span>
        </button>
      </header>

      <section className="studio-welcome" aria-label="Welcome">
        <div className="studio-welcome-copy">
          <h1>{greetingLine}</h1>

          <p className="studio-whisper">
            <span className="studio-whisper-mark" aria-hidden="true">
              ✦
            </span>
            {whisper}
          </p>
        </div>
      </section>

      <section className="studio-tools" aria-label="Art tools">
        <div className="studio-section-heading">
          <div>
            <span className="studio-eyebrow">YOUR WORKBENCH</span>
            <h2>What are we making today?</h2>
          </div>
        </div>

        <div className="studio-tool-grid">
          {TOOLS.map((tool) => (
            <button
              className={`studio-tool studio-tool-${tool.id}`}
              type="button"
              key={tool.id}
              onClick={() => navigate(tool.route)}
            >
              <span className="studio-tool-top">
                <span className="studio-tool-number">{tool.number}</span>
                <span className="studio-tool-symbol" aria-hidden="true">
                  {tool.symbol}
                </span>
              </span>

              <span className="studio-tool-content">
                <span className="studio-tool-title">{tool.title}</span>
                <span className="studio-tool-description">
                  {tool.description}
                </span>
              </span>

              <span className="studio-tool-action">
                Open tool <span aria-hidden="true">↗</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <button
        className="studio-mission"
        type="button"
        onClick={() => navigate("/mission")}
      >
        <span className="studio-mission-mark" aria-hidden="true">
          ✦
        </span>

        <span className="studio-mission-copy">
          <span className="studio-mission-label">YOUR NEXT STEP</span>
          <span className="studio-mission-title">{stageName}</span>
          <span className="studio-mission-description">
            Continue your current learning mission
          </span>
        </span>

        <span className="studio-mission-action">
          Continue mission <span aria-hidden="true">→</span>
        </span>
      </button>

      <Sketchling page="dashboard" />
    </main>
  );
}
