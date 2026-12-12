import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { artMentorStore } from "../services/artMentorStore";
import "../styles/artworkJournal.css";

export default function ArtworkJournal() {
  const navigate = useNavigate();
  const [refresh, setRefresh] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const refreshJournal = () => setRefresh((value) => value + 1);
    window.addEventListener("art-mentor-data-changed", refreshJournal);
    window.addEventListener("storage", refreshJournal);

    return () => {
      window.removeEventListener("art-mentor-data-changed", refreshJournal);
      window.removeEventListener("storage", refreshJournal);
    };
  }, []);

  const artworks = useMemo(
    () => artMentorStore.getArtworks(),
    [refresh]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return artworks;

    return artworks.filter((artwork) => {
      const text = [
        artwork.title,
        artwork.medium,
        artwork.notes,
        artwork.category,
      ].filter(Boolean).join(" ").toLowerCase();

      return text.includes(query);
    });
  }, [artworks, search]);

  function deleteArtwork(id) {
    const confirmed = window.confirm("Delete this artwork from your journal?");
    if (!confirmed) return;

    artMentorStore.deleteArtwork(id);
    setRefresh((value) => value + 1);
  }

  function openLatestUpload() {
    const image = localStorage.getItem("assessmentArtworkPreview");

    if (!image) {
      window.alert("Upload an artwork first, then return here to save it.");
      return;
    }

    const title = window.prompt("Give your artwork a title:");
    if (!title?.trim()) return;

    const medium = window.prompt("What materials did you use?") || "Not specified";
    const notes = window.prompt("Any thoughts about this artwork?") || "";

    let analysis = null;
    try {
      analysis = JSON.parse(localStorage.getItem("artworkAnalysis") || "null");
    } catch {
      analysis = null;
    }

    artMentorStore.saveArtwork({
      title: title.trim(),
      medium: medium.trim(),
      notes: notes.trim(),
      image,
      analysis,
    });

    setRefresh((value) => value + 1);
  }

  return (
    <main className="art-journal">
      <header className="art-journal__header">
        <p className="art-journal__eyebrow">YOUR CREATIVE JOURNEY</p>
        <h1>Sketchbook History</h1>
        <p>
          Keep your work, remember what you learned, and look back at how
          your art develops over time.
        </p>

        <div className="art-journal__actions">
          <button className="art-journal__primary" onClick={openLatestUpload}>
            Save latest artwork
          </button>
          <button
            className="art-journal__secondary"
            onClick={() => navigate("/compare-my-drawing")}
          >
            Compare my drawing
          </button>
        </div>
      </header>

      <label className="art-journal__search">
        <span>Search your sketchbook</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search titles, materials, or notes..."
        />
      </label>

      {filtered.length === 0 ? (
        <section className="art-journal__empty">
          <div aria-hidden="true" className="art-journal__empty-icon">✎</div>
          <h2>{search ? "No matching artwork" : "Your art story starts here"}</h2>
          <p>
            {search
              ? "Try another title, material, or keyword."
              : "Save an artwork to keep its image, materials, notes, and available feedback together."}
          </p>
          {!search && (
            <button className="art-journal__primary" onClick={openLatestUpload}>
              Save latest artwork
            </button>
          )}
        </section>
      ) : (
        <section className="art-journal__grid" aria-label="Saved artworks">
          {filtered.map((artwork) => (
            <article className="art-journal__card" key={artwork.id}>
              {artwork.image ? (
                <img
                  className="art-journal__image"
                  src={artwork.image}
                  alt={artwork.title || "Saved artwork"}
                  loading="lazy"
                />
              ) : (
                <div className="art-journal__image-placeholder">
                  Artwork image unavailable
                </div>
              )}

              <div className="art-journal__card-content">
                <p className="art-journal__date">
                  {artwork.createdAt
                    ? new Date(artwork.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Saved artwork"}
                </p>
                <h2>{artwork.title || "Untitled artwork"}</h2>
                <p className="art-journal__medium">
                  {artwork.medium || "Medium not specified"}
                </p>
                {artwork.notes && <p>{artwork.notes}</p>}

                {artwork.analysis?.overallThought && (
                  <details>
                    <summary>Read saved feedback</summary>
                    <p>{artwork.analysis.overallThought}</p>
                  </details>
                )}

                <button
                  className="art-journal__delete"
                  onClick={() => deleteArtwork(artwork.id)}
                >
                  Delete artwork
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}