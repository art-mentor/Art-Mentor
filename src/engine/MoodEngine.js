class MoodEngine {
  constructor() {
    this.currentMood = "happy";
  }

  setMood(mood) {
    this.currentMood = mood;
  }

  getMood() {
    return this.currentMood;
  }

  getAnimationClass() {
    switch (this.currentMood) {
      case "happy":
        return "sketchling-happy";

      case "thinking":
        return "sketchling-thinking";

      case "teasing":
        return "sketchling-teasing";

      case "proud":
        return "sketchling-proud";

      case "sleepy":
        return "sketchling-sleepy";

      case "mission":
        return "sketchling-mission";

      default:
        return "sketchling-idle";
    }
  }
}

const moodEngine = new MoodEngine();

export default moodEngine;