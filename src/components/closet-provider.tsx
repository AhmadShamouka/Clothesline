"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Bookmark, Palette, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client-api";
import type { SavedLook } from "@/lib/closet";
import { DEFAULT_ACCENT, inkFor, isAccent } from "@/lib/outfits";

type Me = {
  name: string;
  simulated: boolean;
  accent: string;
  saved: SavedLook[];
};

type ClosetContextValue = {
  name: string;
  simulated: boolean;
  accent: string;
  saved: SavedLook[];
  previewAccent: (hex: string) => void;
  commitAccent: (hex: string) => Promise<void>;
  saveLook: (outfitId: string) => Promise<SavedLook>;
  removeLook: (id: string) => Promise<void>;
};

const ClosetContext = createContext<ClosetContextValue | null>(null);

export function useCloset(): ClosetContextValue {
  const value = useContext(ClosetContext);
  if (!value) throw new Error("Closet is only available inside the app frame.");
  return value;
}

const NAV = [
  { href: "/", label: "Today", icon: Sparkles },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/settings", label: "Settings", icon: Palette },
];

export function ClosetProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<"loading" | "ready" | "error" | "signedout">("loading");
  const [name, setName] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [accent, setAccent] = useState(DEFAULT_ACCENT);
  const [saved, setSaved] = useState<SavedLook[]>([]);
  const [attempt, setAttempt] = useState(0);
  const savedAccent = useRef(DEFAULT_ACCENT);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", accent);
    root.style.setProperty("--ring", accent);
    root.style.setProperty("--primary-foreground", inkFor(accent));
  }, [accent]);

  useEffect(() => {
    const controller = new AbortController();
    api<Me>("/api/me", { signal: controller.signal })
      .then((me) => {
        setName(me.name);
        setSimulated(me.simulated);
        const nextAccent = isAccent(me.accent) ? me.accent : DEFAULT_ACCENT;
        savedAccent.current = nextAccent;
        setAccent(nextAccent);
        setSaved(me.saved);
        setStatus("ready");
      })
      .catch((error: Error & { status?: number }) => {
        if (controller.signal.aborted) return;
        setStatus(error.status === 401 ? "signedout" : "error");
      });
    return () => controller.abort();
  }, [attempt]);

  const previewAccent = useCallback((hex: string) => {
    if (!isAccent(hex)) return;
    setAccent(hex.toLowerCase());
  }, []);

  const commitAccent = useCallback(async (hex: string) => {
    if (!isAccent(hex)) return;
    const next = hex.toLowerCase();
    const previous = savedAccent.current;
    setAccent(next);
    try {
      const result = await api<{ accent: string }>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({ accent: next }),
      });
      savedAccent.current = result.accent;
      setAccent(result.accent);
    } catch (error) {
      setAccent(previous);
      throw error;
    }
  }, []);

  const saveLook = useCallback(async (outfitId: string) => {
    const result = await api<{ look: SavedLook }>("/api/looks", {
      method: "POST",
      body: JSON.stringify({ outfitId }),
    });
    setSaved((current) =>
      current.some((look) => look.id === result.look.id) ? current : [result.look, ...current],
    );
    return result.look;
  }, []);

  const removeLook = useCallback(async (id: string) => {
    await api<{ ok: boolean }>(`/api/looks/${id}`, { method: "DELETE" });
    setSaved((current) => current.filter((look) => look.id !== id));
  }, []);

  return (
    <ClosetContext.Provider
      value={{ name, simulated, accent, saved, previewAccent, commitAccent, saveLook, removeLook }}
    >
      <div className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-heading text-2xl tracking-tight text-foreground">
              Clothesline
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-4 py-2 text-sm transition-colors ${
                      active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                    {item.href === "/saved" && status === "ready" ? ` (${saved.length})` : ""}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>
        {status === "ready" && simulated ? (
          <p className="border-b border-border bg-card/70 px-5 py-2 text-center text-sm text-muted-foreground">
            Previewing as a sample account. After you publish and open Clothesline signed in, this closet is yours.
          </p>
        ) : null}
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-28 md:pb-16">
          {status === "error" ? (
            <ErrorState onRetry={() => setAttempt((value) => value + 1)} />
          ) : status === "signedout" ? (
            <SignedOut />
          ) : (
            children
          )}
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 backdrop-blur-md md:hidden">
          <div className="mx-auto grid max-w-lg grid-cols-3 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </ClosetContext.Provider>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto max-w-md rounded-[28px] bg-card px-6 py-10 text-center shadow-sm">
      <h1 className="font-heading text-3xl">The closet did not open</h1>
      <p className="mt-3 text-muted-foreground">Clothesline could not load your account. Nothing was changed.</p>
      <Button className="mt-6 h-11 rounded-full px-5" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function SignedOut() {
  return (
    <div className="mx-auto max-w-md rounded-[28px] bg-card px-6 py-10 text-center shadow-sm">
      <h1 className="font-heading text-3xl">Sign in to keep a closet</h1>
      <p className="mt-3 text-muted-foreground">
        Clothesline remembers a color and saved looks for each signed-in person. Open it while you are signed in.
      </p>
    </div>
  );
}
