import { writeAccent } from "@/lib/closet";
import { fail, json, readJson, sameOrigin } from "@/lib/http";
import { isAccent } from "@/lib/outfits";
import { ownerKey, requireViewer } from "@/lib/viewer";

export async function PATCH(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  if (!sameOrigin(request)) return fail(403, "Save your color from the Clothesline page.");

  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return fail(400, "Send a color as JSON.");
  }
  const accent = typeof body === "object" && body !== null && "accent" in body ? (body as { accent: unknown }).accent : "";
  if (typeof accent !== "string" || !isAccent(accent)) {
    return fail(400, "Pick a hex color like #c4536a.");
  }

  const saved = await writeAccent(ownerKey(identity), accent.toLowerCase());
  return json({ accent: saved });
}
