
import { missionLibrary } from "../data/missionLibrary";
import { recordActivity } from "./artMentorActivity";

const DEFAULT_FOCUS = "handControl";

function normalizeFocus(value = "") {
  const focus = String(value).toLowerCase();

  if (
    focus.includes("brush") ||
    focus.includes("paint") ||
    focus.includes("watercolor") ||
    focus.includes("watercolour")
  ) {
    return "brushControl";
  }

  if (focus.includes("perspective") || focus.includes("depth")) {
    return "perspective";
  }

  if (
    focus.includes("shade") ||
    focus.includes("shadow") ||
    focus.includes("value") ||
    focus.includes("light")
  ) {
    return "value";
  }

  if (
    focus.includes("proportion") ||
    focus.includes("measurement")
  ) {
    return "proportion";
  }

  if (
    focus.includes("form") ||
    focus.includes("shape") ||
    focus.includes("construction")
  ) {
    return "shape";
  }

  if (
    focus.includes("observation") ||
    focus.includes("negative space")
  ) {
    return "observation";
  }

  if (
    focus.includes("line") ||
    focus.includes("stroke") ||
    focus.includes("contour")
  ) {
    return "linework";
  }

  if (
    focus.includes("hand") ||
    focus.includes("coordination") ||
    focus.includes("warm up")
  ) {
    return "handControl";
  }

  return DEFAULT_FOCUS;
}

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function getMissionProgress() {
  return readJSON("artMentorProgress", {
    completedMissions: 0,
    xp: 0,
    streak: 0,
    currentMission: 1,
    activeMission: null,
  });
}

export function saveMissionProgress(progress) {
  localStorage.setItem(
    "artMentorProgress",
    JSON.stringify(progress)
  );

  window.dispatchEvent(new Event("artmentor-progress-updated"));
}

export function getCompletedMissionIds() {
  const saved = readJSON("completedMissionIds", []);
  return Array.isArray(saved) ? saved : [];
}

export function getMissionHistory() {
  const saved = readJSON("missionHistory", []);
  return Array.isArray(saved) ? saved : [];
}

function saveMissionHistory(history) {
  localStorage.setItem(
    "missionHistory",
    JSON.stringify(history.slice(-100))
  );
}

export function getFocusFromAnalysis(analysis = null) {
  const latestReview = readJSON("latestMissionReview", null);
  const initialAssessment = readJSON(
    "artMentorInitialAssessment",
    null
  );

  const profile = readJSON("artistProfile", {});

  const preferredFocus =
    latestReview?.nextFocus?.area ||
    analysis?.primaryFocus?.area ||
    analysis?.improvements?.[0]?.area ||
    initialAssessment?.primaryFocus?.area ||
    profile?.focus ||
    localStorage.getItem("personalizedFocus") ||
    "";

  return normalizeFocus(preferredFocus);
}

function getAllMissions() {
  return Object.values(missionLibrary).flat();
}

export function getNextMission(analysis = null) {
  const progress = getMissionProgress();

  if (progress.activeMission?.id) {
    return progress.activeMission;
  }

  const completed = getCompletedMissionIds();
  const history = getMissionHistory();

  const focus = getFocusFromAnalysis(analysis);

  const preferred = missionLibrary[focus] || [];
  const allMissions = getAllMissions();

  let pool = [
    ...preferred,
    ...allMissions.filter(
      (mission) => !preferred.some((item) => item.id === mission.id)
    ),
  ];

  pool = pool.filter(
    (mission) => !completed.includes(mission.id)
  );

  if (!pool.length) {
    pool = allMissions;
  }

  const recentIds = history
    .slice(-4)
    .map((item) => item.id);

  const fresh = pool.filter(
    (mission) => !recentIds.includes(mission.id)
  );

  if (fresh.length) {
    pool = fresh;
  }

  const selected =
    pool[Math.floor(Math.random() * pool.length)];

  if (!selected) return null;

  saveMissionProgress({
    ...progress,
    activeMission: selected,
  });

  return selected;
}

export function completeMissionRecord(mission) {
  if (!mission?.id) {
    return getMissionProgress();
  }

  const completed = getCompletedMissionIds();

  if (!completed.includes(mission.id)) {
    completed.push(mission.id);
  }

  localStorage.setItem(
    "completedMissionIds",
    JSON.stringify(completed)
  );

  const history = getMissionHistory();

  const alreadyRecorded = history.some(
    (item) => item.id === mission.id
  );

  if (!alreadyRecorded) {
    history.push({
      id: mission.id,
      title: mission.title,
      category: mission.category,
      skill: mission.skillLabel,
      completedAt: new Date().toISOString(),
    });

    saveMissionHistory(history);

    const duration = Number(
      String(mission.duration || "10").match(/\d+/)?.[0] || 10
    );

    recordActivity({
      type: "daily-mission",
      skill: mission.skillLabel || mission.category || "Art practice",
      minutes: duration,
      xp: 100,
      title: mission.title,
    });
  }

  const progress = getMissionProgress();
  const completedCount = completed.length;

  const nextProgress = {
    ...progress,
    completedMissions: completedCount,
    xp: Number(progress.xp || 0) + (alreadyRecorded ? 0 : 100),
    currentMission: Number(progress.currentMission || 1) + (
      alreadyRecorded ? 0 : 1
    ),
    lastCompletedAt: new Date().toISOString(),
    lastCompletedMission: mission,
    activeMission: null,
  };

  saveMissionProgress(nextProgress);

  localStorage.setItem("missionCompleted", "true");

  window.dispatchEvent(new Event("artmentor-activity-updated"));

  return nextProgress;
}

export { normalizeFocus };
