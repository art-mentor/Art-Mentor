const STORAGE_KEY = "artistMemory";

export function getMemory() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    uploads: 0,
    strengths: [],
    weaknesses: [],
    lastMission: null
  };
}

export function saveMemory(memory) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
}

export function updateMemory({
  strength,
  weakness,
  mission
}) {

  const memory = getMemory();

  memory.uploads += 1;

  if (strength)
    memory.strengths.push(strength);

  if (weakness)
    memory.weaknesses.push(weakness);

  if (mission)
    memory.lastMission = mission;

  saveMemory(memory);

  return memory;

}