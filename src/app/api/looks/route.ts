import { saveLook } from "@/lib/closet";
import { fail, json, readJson, sameOrigin } from "@/lib/http";
import { outfitById } from "@/lib/outfits";
import { ownerKey, requireViewer } from "@/lib/viewer";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  if (!sameOrigin(request)) return fail(403, "Save a look from the Clothesline page.");

  let body: unknown;
  try {
    body = await readJson(request);
  } catch {
    return fail(400, "Send the look as JSON.");
  }
  const outfitId =
    typeof body === "object" && body !== null && "outfitId" in body ? (body as { outfitId: unknown }).outfitId : "";
  if (typeof outfitId !== "string" || !outfitById(outfitId)) {
    return fail(400, "That look is not in today's edit.");
  }

  const saved = await saveLook(ownerKey(identity), outfitId);
  if (saved === "full") {
    return fail(409, "Your closet is full. Remove a look to save another.");
  }
  return json({ look: saved }, 201);
}
