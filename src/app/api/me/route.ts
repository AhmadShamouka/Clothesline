import { connection } from "next/server";
import { listLooks, readAccent } from "@/lib/closet";
import { json } from "@/lib/http";
import { greetingName, ownerKey, requireViewer } from "@/lib/viewer";

export async function GET(request: Request) {
  await connection();
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const owner = ownerKey(identity);
  const [accent, saved] = await Promise.all([readAccent(owner), listLooks(owner)]);
  return json({
    name: greetingName(identity),
    simulated: identity.simulated,
    accent,
    saved,
  });
}
