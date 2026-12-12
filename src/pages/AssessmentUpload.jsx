
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/assessment-upload.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function AssessmentUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [readingFile, setReadingFile] = useState(false);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setErrorMessage("");

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMessage(
        "Please choose a JPG, PNG or WEBP image."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "Please choose an image smaller than 10 MB."
      );
      event.target.value = "";
      return;
    }

    setReadingFile(true);

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      if (typeof imageData !== "string") {
        setErrorMessage(
          "We couldn't read that image. Please try another one."
        );
        setReadingFile(false);
        return;
      }

      setSelectedFile(file);
      setPreview(imageData);
      setReadingFile(false);
    };

    reader.onerror = () => {
      setErrorMessage(
        "Something went wrong while reading your image."
      );
      setReadingFile(false);
    };

    reader.readAsDataURL(file);
  }

  function handleContinue() {
    if (readingFile) return;

    if (!selectedFile || !preview) {
      setErrorMessage("Please upload your artwork first.");
      return;
    }

    try {
      sessionStorage.setItem(
        "artMentorAssessmentArtwork",
        preview
      );

      sessionStorage.setItem(
        "artMentorAssessmentMimeType",
        selectedFile.type
      );

      sessionStorage.setItem(
        "artMentorAssessmentFileName",
        selectedFile.name
      );

      navigate("/assessment-result");
    } catch (error) {
      console.error("Artwork storage error:", error);

      setErrorMessage(
        "This image is too large to prepare. Please upload a smaller image."
      );
    }
  }

  function removeArtwork() {
    setSelectedFile(null);
    setPreview("");
    setErrorMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <main className="assessment-upload-page">
      <div className="assessment-upload-container">
        <button
          type="button"
          className="upload-back"
          onClick={() => navigate("/assessment")}
        >
          ← Back
        </button>

        <p className="assessment-label">
          YOUR ARTWORK
        </p>

        <h1>
          Show us what
          <span> you created.</span>
        </h1>

        <p className="assessment-intro">
          Upload your drawing so Sketchling can study the
          actual artwork and understand your current strengths
          and areas to develop.
        </p>

        <section className="upload-card">
          {!preview ? (
            <label className="upload-dropzone">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                disabled={readingFile}
              />

              <div className="upload-icon">
                ↑
              </div>

              <h2>
                Upload your artwork
              </h2>

              <p>
                Choose a photograph or image of your drawing.
              </p>

              <span>
                JPG, PNG or WEBP · Up to 10 MB
              </span>
            </label>
          ) : (
            <div className="artwork-preview">
              <img
                src={preview}
                alt="Your uploaded artwork"
              />

              <button
                type="button"
                className="change-artwork"
                onClick={removeArtwork}
              >
                Choose a different image
              </button>
            </div>
          )}

          {errorMessage && (
            <div
              className="upload-error"
              role="alert"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="button"
            className="continue-button"
            onClick={handleContinue}
            disabled={!selectedFile || readingFile}
          >
            {readingFile
              ? "Preparing artwork..."
              : "Analyse my artwork →"}
          </button>
        </section>

        <p className="upload-note">
          Your drawing will be analysed for visible artistic
          details. Feedback will focus on what can actually
          be observed, not assumptions about your ability.
        </p>
      </div>
    </main>
  );
}
