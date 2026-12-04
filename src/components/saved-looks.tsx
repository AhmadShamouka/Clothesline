"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCloset } from "@/components/closet-provider";
import { OCCASION_COPY, outfitById } from "@/lib/outfits";

export function SavedLooks() {
  const { saved, removeLook } = useCloset();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function remove(id: string) {
    setBusyId(id);
    setError("");
    try {
      await removeLook(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove that look.");
    } finally {
      setBusyId("");
    }
  }

  if (saved.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[28px] bg-card px-6 py-12 text-center">
        <h1 className="font-heading text-4xl">Nothing saved yet</h1>
        <p className="mt-3 text-muted-foreground">
          When a suggestion feels right, save it. It stays with your account.
        </p>
        <Button className="mt-6 h-11 rounded-full px-5" render={<Link href="/" />}>
          See today&apos;s looks
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Saved</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Looks you kept. They stay on this account.</p>
      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((look) => {
          const outfit = outfitById(look.outfitId);
          if (!outfit) return null;
          return (
            <li key={look.id} className="overflow-hidden rounded-[28px] bg-card">
              <div className="relative aspect-[3/4]">
                <Image src={outfit.image} alt={outfit.name} fill sizes="(max-width: 640px) 100vw, 30vw" className="object-cover" />
              </div>
              <div className="px-4 py-4">
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  {OCCASION_COPY[outfit.occasion].label}
                </p>
                <h2 className="mt-1 font-heading text-2xl">{outfit.name}</h2>
                <Button
                  variant="outline"
                  className="mt-4 h-10 rounded-full px-4"
                  disabled={busyId === look.id}
                  onClick={() => void remove(look.id)}
                >
                  Remove
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
