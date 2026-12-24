"use client";

import { useSyncExternalStore } from "react";
import { getMood, onMood, setMood, type Mood } from "@/lib/mood";

const moods: { id: Mood; emoji: string; label: string }[] = [
  { id: "sun", emoji: "🌞", label: "Morning colors" },
  { id: "star", emoji: "⭐️", label: "Night colors" },
  { id: "disco", emoji: "🪩", label: "Disco colors" },
];

export default function Moods() {
  const mood = useSyncExternalStore(onMood, getMood, () => "disco" as Mood);
  return (
    <div className="moods" role="group" aria-label="Color scheme">
      <i className="bead" />
      {moods.map((m) => (
        <button key={m.id} aria-label={m.label} aria-pressed={mood === m.id} onClick={() => setMood(m.id)}>
          <span>{m.emoji}</span>
        </button>
      ))}
    </div>
  );
}
