const ACTIVITY_KEY = "artMentorActivity";

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createEmptyActivity() {
  return { days: {}, events: [], skills: {} };
}

export function getActivity() {
  const activity = readJSON(ACTIVITY_KEY, createEmptyActivity());

  return {
    ...createEmptyActivity(),
    ...activity,
    days: activity?.days && typeof activity.days === "object" ? activity.days : {},
    events: Array.isArray(activity?.events) ? activity.events : [],
    skills: activity?.skills && typeof activity.skills === "object" ? activity.skills : {},
  };
}

export function recordActivity({
  type = "practice",
  skill = "Drawing fundamentals",
  minutes = 0,
  xp = 0,
  title = "",
  artworkId = null,
} = {}) {
  const activity = getActivity();
  const date = todayKey();
  const safeMinutes = Math.max(0, Number(minutes) || 0);
  const safeXP = Math.max(0, Number(xp) || 0);

  if (!activity.days[date]) {
    activity.days[date] = { minutes: 0, xp: 0, sessions: 0 };
  }

  activity.days[date].minutes += safeMinutes;
  activity.days[date].xp += safeXP;
  activity.days[date].sessions += 1;

  if (!activity.skills[skill]) {
    activity.skills[skill] = {
      practiceSessions: 0,
      minutes: 0,
      xp: 0,
    };
  }

  activity.skills[skill].practiceSessions += 1;
  activity.skills[skill].minutes += safeMinutes;
  activity.skills[skill].xp += safeXP;

  activity.events.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    type,
    skill,
    title,
    artworkId,
    minutes: safeMinutes,
    xp: safeXP,
    timestamp: new Date().toISOString(),
  });

  activity.events = activity.events.slice(0, 200);

  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));

    const progress = readJSON("artMentorProgress", {});
    progress.xp = Math.max(0, Number(progress.xp) || 0) + safeXP;
    localStorage.setItem("artMentorProgress", JSON.stringify(progress));

    window.dispatchEvent(new Event("artmentor-activity-updated"));
    window.dispatchEvent(new Event("art-mentor-data-changed"));
    return true;
  } catch (error) {
    console.error("Could not save Art Mentor activity:", error);
    return false;
  }
}

export function getActivitySummary() {
  const activity = getActivity();
  const days = Object.values(activity.days);

  return {
    totalMinutes: days.reduce((sum, day) => sum + (Number(day?.minutes) || 0), 0),
    totalXP: days.reduce((sum, day) => sum + (Number(day?.xp) || 0), 0),
    totalSessions: days.reduce((sum, day) => sum + (Number(day?.sessions) || 0), 0),
    activeDays: days.filter((day) => Number(day?.sessions) > 0).length,
    days: activity.days,
    events: activity.events,
    skills: activity.skills,
  };
}

export function getRecentActivity(limit = 8) {
  return getActivity().events.slice(0, Math.max(0, Number(limit) || 0));
}