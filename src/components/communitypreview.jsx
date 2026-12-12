
import "../styles/community-preview.css";

export default function CommunityPreview() {
  return (
    <section className="am-creative-pause section-shell" id="community">
      <div className="creative-pause-art" aria-hidden="true">
        <div className="pause-paper">
          <span className="pause-paper-label">A NOTE TO YOURSELF</span>
          <span className="pause-drawing pause-drawing-one" />
          <span className="pause-drawing pause-drawing-two" />
          <span className="pause-drawing pause-drawing-three" />
          <span className="pause-handwriting">keep going</span>
          <span className="pause-paper-footer">YOUR PACE IS YOURS.</span>
        </div>
        <span className="pause-orbit pause-orbit-one" />
        <span className="pause-orbit pause-orbit-two" />
        <span className="pause-sparkle pause-sparkle-one">✳</span>
        <span className="pause-sparkle pause-sparkle-two">✦</span>
      </div>

      <div className="creative-pause-copy">
        <span className="eyebrow">A PLACE TO COME BACK TO</span>
        <h2>
          Even on the days
          <br />
          when you have
          <br />
          <span>just five minutes.</span>
        </h2>
        <p>
          Not every session needs to be a masterpiece. Sometimes progress is
          a single sketch, one question answered, or finally understanding
          something that felt difficult yesterday.
        </p>
        <p className="creative-pause-emphasis">
          Your art doesn't need to be extraordinary every day. Showing up
          counts, too.
        </p>
      </div>
    </section>
  );
}
