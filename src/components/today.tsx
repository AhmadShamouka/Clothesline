"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useCloset } from "@/components/closet-provider";
import { api } from "@/lib/client-api";
import { OCCASION_COPY, OCCASIONS, type Occasion, type Outfit } from "@/lib/outfits";

type Suggestion = {
  day: string;
  occasion: Occasion;
  featuredId: string;
  looks: Outfit[];
  similar: Record<string, Outfit[]>;
};

export function Today() {
  const { name, saved, saveLook, removeLook } = useCloset();
  const [occasion, setOccasion] = useState<Occasion>("work");
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [activeId, setActiveId] = useState<string>("");
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [attempt, setAttempt] = useState(0);
  const wantedId = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    api<Suggestion>(`/api/suggest?occasion=${occasion}&tz=${encodeURIComponent(tz)}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setSuggestion(data);
        const wanted = wantedId.current;
        wantedId.current = null;
        setActiveId(wanted && data.looks.some((look) => look.id === wanted) ? wanted : data.featuredId);
        setPending(false);
      })
      .catch((err: Error) => {
        if (controller.signal.aborted) return;
        setError(err.message);
        setPending(false);
      });
    return () => controller.abort();
  }, [occasion, attempt]);

  const active = suggestion?.looks.find((look) => look.id === activeId) ?? suggestion?.looks[0];
  const savedLook = active ? saved.find((look) => look.outfitId === active.id) : undefined;
  const similar = active && suggestion ? (suggestion.similar[active.id] ?? []) : [];
  const dateLabel = suggestion
    ? new Date(`${suggestion.day}T12:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

  async function toggleSave() {
    if (!active) return;
    setBusyId(active.id);
    setError("");
    try {
      if (savedLook) await removeLook(savedLook.id);
      else await saveLook(active.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your closet.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">{dateLabel || "Today"}</p>
      <h1 className="mt-2 font-heading text-4xl tracking-tight sm:text-5xl">
        {name ? `Hello, ${name}.` : "Hello."}
      </h1>
      <p className="mt-3 max-w-xl text-base text-muted-foreground">
        Pick the kind of day. Clothesline suggests one outfit, and a few that feel close to it.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {OCCASIONS.map((item) => {
          const copy = OCCASION_COPY[item];
          const selected = item === occasion;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                wantedId.current = null;
                if (item !== occasion) {
                  setPending(true);
                  setError("");
                  setOccasion(item);
                }
              }}
              className={`rounded-3xl border px-5 py-4 text-left transition-colors ${
                selected
                  ? "border-primary bg-card shadow-sm"
                  : "border-transparent bg-card/60 hover:bg-card"
              }`}
            >
              <span className={`block text-lg ${selected ? "text-primary" : "text-foreground"}`}>{copy.label}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{copy.line}</span>
            </button>
          );
        })}
      </div>

      {error ? (
        <div className="mt-6 rounded-3xl bg-card px-5 py-4 text-sm">
          <p>{error}</p>
          <Button
            className="mt-3 h-10 rounded-full px-4"
            variant="outline"
            onClick={() => {
              setPending(true);
              setError("");
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {!suggestion && pending ? (
        <div className="mt-8 h-[28rem] animate-pulse rounded-[28px] bg-muted" aria-hidden="true" />
      ) : null}

      {active && suggestion ? (
        <article className={`mt-8 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-muted">
              <Image
                key={active.image}
                src={active.image}
                alt={active.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="rise object-cover"
              />
            </div>
            <div>
              <p className="text-sm text-primary">
                {active.id === suggestion.featuredId ? "Today's suggestion" : "Your pick"}
              </p>
              <h2 className="mt-2 font-heading text-4xl tracking-tight sm:text-5xl">{active.name}</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-foreground/80">{active.note}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {active.pieces.map((piece) => (
                  <li key={piece} className="rounded-full bg-card px-3 py-1.5 text-sm text-foreground/80">
                    {piece}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button className="h-12 rounded-full px-6 text-base" disabled={busyId === active.id} onClick={() => void toggleSave()}>
                  {savedLook ? "Remove from saved" : "Save this look"}
                </Button>
              </div>
            </div>
          </div>

          {suggestion.looks.length > 1 ? (
            <section className="mt-10">
              <h3 className="font-heading text-2xl">Other {OCCASION_COPY[occasion].label.toLowerCase()} looks</h3>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {suggestion.looks
                  .filter((look) => look.id !== active.id)
                  .map((look) => (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => setActiveId(look.id)}
                      className="w-40 shrink-0 overflow-hidden rounded-3xl bg-card text-left"
                    >
                      <span className="relative block aspect-[3/4]">
                        <Image src={look.image} alt="" fill sizes="160px" className="object-cover" />
                      </span>
                      <span className="block px-3 py-3 text-sm">{look.name}</span>
                    </button>
                  ))}
              </div>
            </section>
          ) : null}

          {similar.length > 0 ? (
            <section className="mt-10">
              <h3 className="font-heading text-2xl">Similar to {active.name}</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {similar.map((look) => (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => {
                      if (look.occasion !== occasion) {
                        wantedId.current = look.id;
                        setPending(true);
                        setError("");
                        setOccasion(look.occasion);
                        return;
                      }
                      setActiveId(look.id);
                    }}
                    className="overflow-hidden rounded-3xl bg-card text-left"
                  >
                    <span className="relative block aspect-[3/4]">
                    <Image src={look.image} alt="" fill sizes="(max-width: 640px) 100vw, 30vw" className="object-cover" />
                  </span>
                    <span className="block px-4 pt-3 text-sm text-muted-foreground">
                      {OCCASION_COPY[look.occasion].label}
                    </span>
                    <span className="block px-4 pb-4 text-base">{look.name}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </article>
      ) : pending ? null : null}

      <p className="mt-12 text-xs text-muted-foreground">Outfit photographs from Unsplash.</p>
    </div>
  );
}
