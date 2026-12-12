class AnimationEngine {
  constructor() {
    this.animations = [
      "float",
      "bounce",
      "wiggle",
      "look-left",
      "look-right"
    ];

    this.currentAnimation = "float";
  }

  getAnimation() {
    return this.currentAnimation;
  }

  setAnimation(animation) {
    this.currentAnimation = animation;
  }

  randomAnimation() {
    const randomIndex = Math.floor(
      Math.random() * this.animations.length
    );

    this.currentAnimation =
      this.animations[randomIndex];

    return this.currentAnimation;
  }

  startRandomLoop(callback) {
    setInterval(() => {

      callback(this.randomAnimation());

    }, 5000);
  }
}

const animationEngine = new AnimationEngine();

export default animationEngine;