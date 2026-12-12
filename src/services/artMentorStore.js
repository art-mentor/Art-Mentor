
const KEYS = {
  profile: "artistProfile",
  progress: "artMentorProgress",
  artworks: "artMentorArtworks",
  reflections: "artworkReflections",
  path: "artMentorLearningPath",
  completedLessons: "artMentorCompletedLessons",
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(
    new CustomEvent("art-mentor-data-changed", {
      detail: { key },
    })
  );
}

export const artMentorStore = {
  getProfile() {
    return readJSON(KEYS.profile, {});
  },

  saveProfile(profile) {
    writeJSON(KEYS.profile, {
      ...this.getProfile(),
      ...profile,
      updatedAt: new Date().toISOString(),
    });
  },

  getProgress() {
    return readJSON(KEYS.progress, {
      completedMissions: 0,
      completedLessons: 0,
      xp: 0,
      streak: 0,
      lastPracticeDate: null,
    });
  },

  saveProgress(progress) {
    writeJSON(KEYS.progress, {
      ...this.getProgress(),
      ...progress,
      updatedAt: new Date().toISOString(),
    });
  },

  getArtworks() {
    const artworks = readJSON(KEYS.artworks, []);
    return Array.isArray(artworks) ? artworks : [];
  },

  saveArtwork(artwork) {
    const artworks = this.getArtworks();
    const id =
      artwork.id ||
      (globalThis.crypto?.randomUUID?.() ??
        `art-${Date.now()}-${Math.random().toString(36).slice(2)}`);

    const record = {
      ...artwork,
      id,
      createdAt: artwork.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const index = artworks.findIndex((item) => item.id === id);

    if (index >= 0) {
      artworks[index] = { ...artworks[index], ...record };
    } else {
      artworks.unshift(record);
    }

    writeJSON(KEYS.artworks, artworks);
    return record;
  },

  deleteArtwork(id) {
    writeJSON(
      KEYS.artworks,
      this.getArtworks().filter((item) => item.id !== id)
    );
  },

  getReflections() {
    const reflections = readJSON(KEYS.reflections, []);
    return Array.isArray(reflections) ? reflections : [];
  },

  saveReflection(reflection) {
    const reflections = this.getReflections();
    const record = {
      ...reflection,
      id:
        reflection.id ||
        (globalThis.crypto?.randomUUID?.() ?? `reflection-${Date.now()}`),
      createdAt: reflection.createdAt || new Date().toISOString(),
    };

    writeJSON(KEYS.reflections, [record, ...reflections]);
    return record;
  },

  getCompletedLessons() {
    const lessons = readJSON(KEYS.completedLessons, []);
    return Array.isArray(lessons) ? lessons : [];
  },

  completeLesson(lessonId) {
    const completed = new Set(this.getCompletedLessons());
    completed.add(lessonId);
    writeJSON(KEYS.completedLessons, [...completed]);

    const progress = this.getProgress();
    this.saveProgress({
      completedLessons: completed.size,
      xp: (progress.xp || 0) + 10,
    });
  },

  isLessonComplete(lessonId) {
    return this.getCompletedLessons().includes(lessonId);
  },

  getLearningPath() {
    return readJSON(KEYS.path, null);
  },

  saveLearningPath(path) {
    writeJSON(KEYS.path, {
      ...path,
      updatedAt: new Date().toISOString(),
    });
  },

  exportLocalData() {
    return {
      profile: this.getProfile(),
      progress: this.getProgress(),
      artworks: this.getArtworks(),
      reflections: this.getReflections(),
      learningPath: this.getLearningPath(),
      completedLessons: this.getCompletedLessons(),
      exportedAt: new Date().toISOString(),
    };
  },
};
