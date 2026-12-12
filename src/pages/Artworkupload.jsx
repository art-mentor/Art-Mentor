import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/artwork-upload.css";

export default function ArtworkUpload() {
  const navigate = useNavigate();

  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
  const savedImage = localStorage.getItem(
    "assessmentArtworkPreview"
  );

  // Remove an old blob URL left over from the previous version.
  if (savedImage?.startsWith("blob:")) {
    localStorage.removeItem("assessmentArtworkPreview");
  }
}, []);
 
function handleImageChange(event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    const imageData = reader.result;

    setSelectedImage(imageData);

    localStorage.setItem(
      "assessmentArtworkPreview",
      imageData
    );
  };

  reader.readAsDataURL(file);
}

  function handleSkip() {
    navigate("/dashboard");
  }

  function handleContinue() {
    if (!selectedImage) return;

    navigate("/artwork-reflection");
  }

  return (
    <div className="artwork-upload-page">

      {/* LEFT SIDE */}

      <div className="artwork-upload-content">

        <div className="artwork-upload-brand">
          ✦ Art Mentor
        </div>

        <p className="artwork-upload-label">
          A LITTLE MORE ABOUT YOUR ART
        </p>

        <h1>
          Show us where
          <span> you're starting.</span>
        </h1>

        <p className="artwork-upload-intro">
          Upload a piece of your artwork so Art Mentor can better
          understand your creative journey.
        </p>

        {/* UPLOAD AREA */}

        <label className="upload-box">

          {selectedImage ? (

            <img
              src={selectedImage}
              alt="Selected artwork"
              className="artwork-preview"
            />

          ) : (

            <>
              <div className="upload-icon">
                +
              </div>

              <h3>
                Upload your artwork
              </h3>

              <p>
                Choose an artwork from your device
              </p>

              <span>
                JPG, PNG, or WEBP
              </span>
            </>

          )}

          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleImageChange}
          />

        </label>

        {/* BUTTONS */}

        <div className="artwork-upload-actions">

          <button
            className="skip-button"
            onClick={handleSkip}
          >
            Skip for now
          </button>

          <button
            className="continue-button"
            onClick={handleContinue}
            disabled={!selectedImage}
          >
            Continue →
          </button>

        </div>

      </div>

      {/* RIGHT SIDE */}

      <div className="artwork-upload-decoration">

        <div className="artwork-shape shape-one">
          ✦
        </div>

        <div className="artwork-shape shape-two">
          ✧
        </div>

        <div className="artwork-shape shape-three">
          ◌
        </div>

        <h2>
          Every artwork
          <span> tells us something.</span>
        </h2>

        <p>
          Your journey doesn't have to begin with knowing exactly
          where you stand.
        </p>

      </div>

    </div>
  );
}