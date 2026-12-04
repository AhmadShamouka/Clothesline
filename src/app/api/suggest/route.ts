import { connection } from "next/server";
import { fail, json } from "@/lib/http";
import { dayInTimeZone, isOccasion, suggestionFor } from "@/lib/outfits";
import { requireViewer } from "@/lib/viewer";

export async function GET(request: Request) {
  await connection();
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const url = new URL(request.url);
  const occasion = url.searchParams.get("occasion") ?? "";
  if (!isOccasion(occasion)) return fail(400, "Choose work, school, or everyday.");

  const tz = url.searchParams.get("tz") ?? "UTC";
  if (tz.length > 80) return fail(400, "That time zone is not usable.");

  return json(suggestionFor(occasion, dayInTimeZone(tz)));
}
