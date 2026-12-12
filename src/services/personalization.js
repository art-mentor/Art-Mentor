
import { CURRICULUM, getAllLessons } from "../data/curriculum";
import { artMentorStore } from "./artMentorStore";

const SKILL_ALIASES = {
  proportions: "proportion",
  shapes: "shape",
  construction: "construction",
  shading: "shading",
  shadows: "shading",
  perspective: "perspective",
  colour: "color",
  colours: "color",
  colors: "color",
  composition: "composition",
  lines: "linework",
  anatomy: "anatomy",
  observation: "observation",
  texture: "texture",
};

function normalizeSkill(value = "") {
  const text = String(value).trim().toLowerCase();
  return SKILL_ALIASES[text] || text;
}

function getAssessmentSkills(assessment = {}) {
  const weaknesses = [
    ...(assessment.weaknesses || []),
    ...(assessment.improvements || []).map((item) =>
      typeof item === "string" ? item : item.area
    ),
  ];

  return weaknesses
    .filter(Boolean)
    .map(normalizeSkill);
}

function getLevel(profile = {}, assessment = {}) {
  const assessmentLevel = assessment.recommendedLevel;
  const profileLevel = profile.startingLevel || profile.level;

  const level = String(assessmentLevel || profileLevel || "beginner")
    .toLowerCase()
    .trim();

  if (level.includes("intermediate")) return "intermediate";
  if (level.includes("basic")) return "basics";
  return "beginner";
}

export function createPersonalizedPath(assessment = {}) {
  const profile = artMentorStore.getProfile();
  const progress = artMentorStore.getProgress();
  const completedIds = new Set(artMentorStore.getCompletedLessons());
  const level = getLevel(profile, assessment);
  const weaknesses = getAssessmentSkills(assessment);

  const stages = CURRICULUM.map((stage) => ({
    ...stage,
    lessons: stage.lessons.map((lesson) => {
      const completed = completedIds.has(lesson.id);
      const targeted = weaknesses.includes(lesson.skill);

      return {
        ...lesson,
        completed,
        recommended: targeted && !completed,
        status: completed ? "completed" : "available",
      };
    }),
  }));

  const allLessons = getAllLessons();

  const targetedLesson = allLessons.find(
    (lesson) =>
      weaknesses.includes(lesson.skill) &&
      !completedIds.has(lesson.id)
  );

  const nextLesson =
    targetedLesson ||
    allLessons.find((lesson) => !completedIds.has(lesson.id)) ||
    null;

  const path = {
    level,
    stages,
    focusSkills: [...new Set(weaknesses)],
    nextLessonId: nextLesson?.id || null,
    completedCount: completedIds.size,
    totalLessons: allLessons.length,
    createdAt: new Date().toISOString(),
    assessmentSummary: assessment.summary || "",
    progressSnapshot: {
      xp: progress.xp || 0,
      completedLessons: completedIds.size,
    },
  };

  artMentorStore.saveLearningPath(path);
  return path;
}

export function getRecommendedLesson(assessment = null) {
  const savedPath = artMentorStore.getLearningPath();

  const path =
    assessment || !savedPath
      ? createPersonalizedPath(assessment || {})
      : savedPath;

  const allLessons = getAllLessons();
  const completed = new Set(artMentorStore.getCompletedLessons());

  const nextLesson = allLessons.find(
    (lesson) =>
      lesson.id === path.nextLessonId &&
      !completed.has(lesson.id)
  );

  return (
    nextLesson ||
    allLessons.find((lesson) => !completed.has(lesson.id)) ||
    null
  );
}

export function getLearningSummary() {
  const lessons = getAllLessons();
  const completed = new Set(artMentorStore.getCompletedLessons());
  const progress = artMentorStore.getProgress();
  const path = artMentorStore.getLearningPath();

  return {
    completedLessons: lessons.filter((lesson) =>
      completed.has(lesson.id)
    ).length,
    totalLessons: lessons.length,
    completionPercentage: lessons.length
      ? Math.round(
          (lessons.filter((lesson) => completed.has(lesson.id)).length /
            lessons.length) *
            100
        )
      : 0,
    xp: progress.xp || 0,
    level: path?.level || "beginner",
    focusSkills: path?.focusSkills || [],
    nextLesson: getRecommendedLesson(),
  };
}
