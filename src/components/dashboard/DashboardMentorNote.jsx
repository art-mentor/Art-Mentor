const notes = [
  {
    quote: "Your art is not a test you pass.",
    detail: "It is a language you keep learning to speak.",
    source: "A note from your studio",
  },
  {
    quote: "Progress is personal.",
    detail: "A small discovery can matter more than a perfect page.",
    source: "A note from your studio",
  },
  {
    quote: "Explain, don't just correct.",
    detail: "Understanding why something works helps you make the next choice yourself.",
    source: "A note from your studio",
  },
  {
    quote: "Two minutes still count.",
    detail: "A little observation can keep your curiosity moving.",
    source: "A note from your studio",
  },
];

export default function DashboardMentorNote() {
  const index = new Date().getDate() % notes.length;
  const note = notes[index];

  return (
    <aside className="dashboard-mentor-note">
      <span className="dashboard-mentor-note-star" aria-hidden="true">✦</span>
      <div>
        <p className="dashboard-label">A LITTLE MENTOR WISDOM</p>
        <h2>“{note.quote}”</h2>
        <p>{note.detail}</p>
        <small>{note.source}</small>
      </div>
    </aside>
  );
}