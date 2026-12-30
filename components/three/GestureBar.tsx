"use client";

import { GESTURES, type ClipName } from "@/lib/three/avatarClips";

const pill =
  "cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#e0b988]";

/**
 * Buttons that ask the avatar to perform a gesture. With a mouse he is clicked
 * directly, so these only appear for keyboard and screen reader users.
 */
export default function GestureBar({
  gesture,
  onGesture,
}: {
  gesture: ClipName;
  onGesture: (g: ClipName) => void;
}) {
  return (
    <div className="sr-only focus-within:not-sr-only">
      <div className="absolute bottom-[4.25rem] left-1/2 z-20 w-max max-w-[94vw] -translate-x-1/2 md:bottom-5 md:max-w-[calc(100vw-22rem)]">
        <div
          role="group"
          aria-label="Gestures"
          className="flex gap-1 overflow-x-auto rounded-full border border-white/15 bg-[#09090d]/90 p-1.5 [scrollbar-width:none]"
        >
          {GESTURES.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={gesture === g.id}
              onClick={() => onGesture(g.id)}
              className={`${pill} ${
                gesture === g.id
                  ? "bg-[#e0b988] text-black"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {g.label}
            </button>
          ))}
          <button
            type="button"
            disabled={gesture === "relax"}
            onClick={() => onGesture("relax")}
            className={`${pill} text-white hover:bg-white/10 disabled:cursor-default disabled:text-zinc-500 disabled:hover:bg-transparent`}
          >
            Relax
          </button>
        </div>
      </div>
    </div>
  );
}
