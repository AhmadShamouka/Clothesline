import { removeLook } from "@/lib/closet";
import { fail, json, sameOrigin } from "@/lib/http";
import { ownerKey, requireViewer } from "@/lib/viewer";

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  if (!sameOrigin(request)) return fail(403, "Remove a look from the Clothesline page.");

  const { id } = await context.params;
  if (!ID.test(id)) return fail(400, "That saved look is not valid.");

  const removed = await removeLook(ownerKey(identity), id);
  if (!removed) return fail(404, "That look is not in your closet.");
  return json({ ok: true });
}
