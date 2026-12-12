
import "../styles/faq.css";

const questions = [
  {
    question: "Can I start if I've never learned art before?",
    answer:
      "Absolutely. ArtMentor is designed around making art easier to approach. Start with the fundamentals, practise one skill at a time, and build confidence through repetition.",
  },
  {
    question: "Do I need expensive art supplies?",
    answer:
      "No. A pencil and paper are enough to begin learning many essential drawing skills. The focus is on observation, practice, and understanding—not expensive equipment.",
  },
  {
    question: "What can I learn on ArtMentor?",
    answer:
      "The learning experience is being developed around foundational skills such as shapes, proportions, shading, perspective, colour, and composition, with room to explore different artistic interests.",
  },
  {
    question: "Can ArtMentor give feedback on my drawings?",
    answer:
      "ArtMentor is being developed to offer constructive artwork guidance. The feedback available depends on the features currently implemented, and should be used as a learning aid rather than a final artistic judgement.",
  },
  {
    question: "What if I get stuck?",
    answer:
      "Break the challenge into smaller steps, revisit a fundamental skill, and try again. You do not need to master everything at once. Difficult drawings are part of the learning process.",
  },
  {
    question: "Is ArtMentor only for realistic art?",
    answer:
      "No. Drawing fundamentals can support realistic, stylised, illustrative, and many other approaches. The goal is to help you understand the principles and apply them to the art you want to make.",
  },
];

export default function FAQ() {
  return (
    <section
      className="faq-section"
      id="faq"
      aria-labelledby="faq-title"
    >
      <div className="faq-inner">
        <div className="faq-intro">
          <p className="faq-eyebrow">Before you begin</p>

          <h2 id="faq-title">
            Good questions.
            <span> Honest answers.</span>
          </h2>

          <p>
            Starting something creative can bring up questions.
            Here are a few things worth knowing.
          </p>
        </div>

        <div className="faq-list">
          {questions.map((item, index) => (
            <details className="faq-item" key={item.question}>
              <summary>
                <span className="faq-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="faq-question">
                  {item.question}
                </span>

                <span className="faq-toggle" aria-hidden="true" />
              </summary>

              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
