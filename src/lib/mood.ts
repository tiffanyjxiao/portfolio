// The color scheme. It lives on <html data-mood="…"> so CSS, React and the 3D scene all read one place.
export type Mood = "sun" | "star" | "disco";

const listeners = new Set<() => void>();

export const getMood = () => (document.documentElement.dataset.mood ?? "disco") as Mood;

export function setMood(mood: Mood) {
  document.documentElement.dataset.mood = mood;
  try {
    localStorage.setItem("mood", mood);
  } catch {
    // private browsing: the choice just won't be remembered
  }
  listeners.forEach((fn) => fn());
}

export function onMood(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
