// src/ai/feedbackEngine.js

const openings = [
  "Hmm...",
  "Okay...",
  "Give me a second...",
  "Let me really look at this...",
  "Interesting..."
];

const endings = [
  "Let's improve it together. 💜",
  "We'll get better one drawing at a time.",
  "I believe you're closer than you think.",
  "Tomorrow we'll make this even stronger.",
  "You're definitely growing."
];

function random(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateSketchlingFeedback({

  artType = [],
  goals = [],
  proudOf = [],
  difficult = [],
  uploadCount = 0

}) {

  let feedback = [];

  feedback.push(random(openings));

  feedback.push("");

  if(uploadCount===0){

      feedback.push(
        "This is the first artwork you've shared with me."
      );

      feedback.push(
        "So I'm not trying to judge you..."
      );

      feedback.push(
        "I'm trying to understand the kind of artist you already are."
      );

      feedback.push("");

  }

  else{

      feedback.push(
        `We've looked at ${uploadCount} artworks together already.`
      );

      feedback.push(
        "I'm starting to notice little habits in your drawings."
      );

      feedback.push("");

  }

  if(proudOf.length){

      feedback.push(
        `The first thing that caught my eye was your ${proudOf[0].toLowerCase()}.`
      );

      feedback.push(
        "You looked comfortable there."
      );

      feedback.push(
        "Don't underestimate that."
      );

      feedback.push("");

  }

  if(difficult.length){

      feedback.push(
        `The ${difficult[0].toLowerCase()} feels a little hesitant.`
      );

      feedback.push(
        "It almost feels like halfway through..."
      );

      feedback.push(
        "you stopped observing..."
      );

      feedback.push(
        "and started guessing."
      );

      feedback.push("");

      feedback.push(
        "That happens to almost every artist."
      );

      feedback.push(
        "Seriously."
      );

      feedback.push("");

  }

  if(goals.includes("Improve my fundamentals")){

      feedback.push(
        "I think focusing on fundamentals is exactly the right decision."
      );

      feedback.push(
        "Strong basics make every future drawing easier."
      );

      feedback.push("");

  }

  if(artType.includes("Drawing")){

      feedback.push(
        "I can already tell drawing feels natural to you."
      );

      feedback.push("");

  }

  feedback.push(
    "Today I don't want you to fix everything."
  );

  feedback.push(
    "Just one thing."
  );

  feedback.push("");

  feedback.push(
    "Artists don't improve because they draw perfectly."
  );

  feedback.push(
    "They improve because they notice one tiny mistake..."
  );

  feedback.push(
    "and make it a little better tomorrow."
  );

  feedback.push("");

  feedback.push(random(endings));

  return feedback;

}