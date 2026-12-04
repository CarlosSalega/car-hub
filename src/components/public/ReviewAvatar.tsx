import { cn } from "@/lib/utils";

export const AVATAR_TONES = [
  "bg-primary text-primary-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-accent text-accent-foreground",
  "bg-warning text-warning-foreground",
  "bg-info text-info-foreground",
  "bg-success text-success-foreground",
] as const;

export type AvatarTone = (typeof AVATAR_TONES)[number];

export function avatarFor(name: string): {
  initial: string;
  tone: AvatarTone;
} {
  const clean = name.trim();
  const initial = (clean.charAt(0) || "?").toUpperCase();
  const seed = [...clean.toLowerCase()].reduce(
    (sum, character) => sum + (character.codePointAt(0) ?? 0),
    0,
  );

  return { initial, tone: AVATAR_TONES[seed % AVATAR_TONES.length] };
}

export function ReviewAvatar({ name }: { name: string }) {
  const { initial, tone } = avatarFor(name);

  return (
    <span
      data-slot="review-avatar"
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-bold select-none",
        tone,
      )}
    >
      {initial}
    </span>
  );
}
