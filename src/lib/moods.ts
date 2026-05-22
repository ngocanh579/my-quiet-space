export const MOODS = [
  { value: "neutral", emoji: "😶", label: "lặng" },
  { value: "calm", emoji: "🙂", label: "bình yên" },
  { value: "dizzy", emoji: "😵", label: "rối" },
  { value: "rainy", emoji: "🌧", label: "buồn" },
  { value: "fire", emoji: "🔥", label: "rực" },
  { value: "tired", emoji: "💤", label: "mệt" },
] as const;

export type MoodValue = (typeof MOODS)[number]["value"];

export function moodEmoji(value?: string | null): string {
  if (!value) return "";
  return MOODS.find((m) => m.value === value)?.emoji ?? "";
}

export function moodLabel(value?: string | null): string {
  if (!value) return "";
  return MOODS.find((m) => m.value === value)?.label ?? "";
}
