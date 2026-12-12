import "../styles/mentor.css";

export default function Mentor() {
  return (
    <div className="mentor-page">

      <div className="mentor-page-header">
        <p className="dashboard-label">YOUR CREATIVE MENTOR</p>
        <h1>Let's understand your artwork.</h1>
        <p>Your feedback is designed to help you know what to practice next.</p>
      </div>

      <div className="mentor-feedback-card">

        <div className="feedback-art">
          <span>🎨</span>
        </div>

        <div className="mentor-analysis">

          <div className="mentor-title">
            <div className="mentor-avatar">✦</div>

            <div>
              <h2>Your Creative Mentor</h2>
              <p>Personalized feedback</p>
            </div>
          </div>

          <div className="analysis-box">
            <h3>✨ What is working</h3>
            <p>
              Your artwork has a clear focal point and an interesting
              use of color.
            </p>
          </div>

          <div className="analysis-box">
            <h3>🎯 What to explore next</h3>
            <p>
              Try experimenting with contrast and value to make
              the main subject stand out more.
            </p>
          </div>

          <button>Practice This Skill →</button>

        </div>

      </div>

    </div>
  );
}