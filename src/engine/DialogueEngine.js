import { sketchlingData } from "./sketchlingData";

class DialogueEngine {
  constructor() {
    this.lastMessage = "";
  }

  getRandomMessage(category = "idle") {
    const messages = sketchlingData[category] || sketchlingData.idle;

    if (!messages || messages.length === 0) {
      return "...";
    }

    let randomMessage;

    do {
      randomMessage =
        messages[Math.floor(Math.random() * messages.length)];
    } while (
      messages.length > 1 &&
      randomMessage === this.lastMessage
    );

    this.lastMessage = randomMessage;

    return randomMessage;
  }

  getWelcomeMessage() {
    return this.getRandomMessage("welcome");
  }

  getIdleMessage() {
    return this.getRandomMessage("idle");
  }

  getTeasingMessage() {
    return this.getRandomMessage("teasing");
  }

  getMissionMessage() {
    return this.getRandomMessage("mission");
  }

  getThinkingMessage() {
    return this.getRandomMessage("thinking");
  }

  getProudMessage() {
    return this.getRandomMessage("proud");
  }

  getSleepyMessage() {
    return this.getRandomMessage("sleepy");
  }
}

const dialogueEngine = new DialogueEngine();

export default dialogueEngine;