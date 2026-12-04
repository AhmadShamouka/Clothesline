"use client";

import { useEffect, useRef, useState } from "react";
import { useCloset } from "@/components/closet-provider";
import { COLOR_CHOICES, isAccent } from "@/lib/outfits";

export function ColorSettings() {
  const { accent, previewAccent, commitAccent } = useCloset();
  const [error, setError] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function persist(hex: string) {
    setError("");
    try {
      await commitAccent(hex);
      setSavedFlash(true);
      window.setTimeout(() => setSavedFlash(false), 1600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that color.");
    }
  }

  function choose(hex: string) {
    previewAccent(hex);
    void persist(hex);
  }

  function onCustom(value: string) {
    if (!isAccent(value)) return;
    previewAccent(value);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      void persist(value);
    }, 280);
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Settings</h1>
      <p className="mt-3 text-muted-foreground">
        Choose a color. Buttons, links, and the wash behind the page follow it, and it stays on your account.
      </p>

      <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {COLOR_CHOICES.map((choice) => {
          const selected = accent.toLowerCase() === choice.value;
          return (
            <button
              key={choice.value}
              type="button"
              aria-pressed={selected}
              aria-label={choice.name}
              onClick={() => choose(choice.value)}
              className={`flex flex-col items-center gap-2 rounded-3xl bg-card px-2 py-3 ${
                selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
              }`}
            >
              <span className="size-10 rounded-full" style={{ backgroundColor: choice.value }} />
              <span className="text-xs">{choice.name}</span>
            </button>
          );
        })}
      </div>

      <label className="mt-8 flex items-center justify-between gap-4 rounded-[28px] bg-card px-5 py-4">
        <span>
          <span className="block text-base">Custom color</span>
          <span className="mt-1 block text-sm text-muted-foreground">{accent}</span>
        </span>
        <input
          type="color"
          value={accent}
          aria-label="Custom theme color"
          onChange={(event) => onCustom(event.target.value)}
          className="size-12 cursor-pointer rounded-full border border-border bg-transparent"
        />
      </label>

      <p className="mt-4 min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {error || (savedFlash ? "Color saved." : "")}
      </p>
    </div>
  );
}
