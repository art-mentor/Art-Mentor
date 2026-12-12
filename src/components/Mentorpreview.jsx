
import { Link } from "react-router-dom";
import "../styles/mentor-preview.css";

export default function MentorPreview() {
  return (
    <section className="am-mentor-section section-shell" id="mentor">
      <div className="mentor-copy">
        <span className="eyebrow">MEET YOUR LEARNING COMPANION</span>
        <h2>
          Curious when
          <br />
          you're stuck.
          <br />
          <span>Patient while you learn.</span>
        </h2>

        <p>
          Sometimes you need an explanation. Sometimes you need a different
          way to look at a problem. And sometimes you just need help figuring
          out what to practise next.
        </p>

        <ul className="mentor-benefits">
          <li>
            <span>✓</span> Ask questions about art concepts
          </li>
          <li>
            <span>✓</span> Explore ways to improve a skill
          </li>
          <li>
            <span>✓</span> Get help choosing a next step
          </li>
        </ul>

        <Link to="/signup" className="am-primary-button">
          Meet your mentor <span aria-hidden="true">↗</span>
        </Link>

        <p className="mentor-honesty">
          Guidance is a learning aid—not a substitute for your own judgement
          and practice.
        </p>
      </div>

      <div className="mentor-demo">
        <div className="mentor-demo-header">
          <div className="mentor-demo-identity">
            <img src="/artmentor-logo.png" alt="" />
            <div>
              <strong>Your Art Mentor</strong>
              <span>Here to help you learn</span>
            </div>
          </div>
          <span className="mentor-demo-status">PREVIEW</span>
        </div>

        <div className="mentor-chat-body">
          <div className="mentor-chat-date">A QUESTION EVERY ARTIST ASKS</div>

          <div className="mentor-message mentor-user-message">
            My drawing looks flat. What should I practise?
          </div>

          <div className="mentor-message mentor-assistant-message">
            <span className="mentor-message-star">✦</span>
            <div>
              <p>
                Let's take it one step at a time. Flatness can come from
                several things, so start by looking at your light and shadow.
              </p>
              <p>
                <strong>Try this:</strong> Choose one simple object. Identify
                the light source, then look for the light side, the shadow
                side, and the shape of the cast shadow.
              </p>
              <span className="mentor-message-footnote">
                One observation. One practice session.
              </span>
            </div>
          </div>

          <div className="mentor-demo-prompt">
            <span>What would you like to understand?</span>
            <span className="mentor-prompt-icon">↗</span>
          </div>
        </div>

        <div className="mentor-demo-footer">
          <span>Illustrative conversation</span>
          <span>Learning starts with a question.</span>
        </div>
      </div>
    </section>
  );
}
