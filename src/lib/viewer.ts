import { connection } from "next/server";
import { requireIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function requireViewer(request: Request): Promise<VerifiedIdentity | Response> {
  await connection();
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("cache-control", "private, no-store");
    return identity;
  }
  return identity;
}

/** Preview traffic is stored apart from the published app's data. */
export function ownerKey(identity: VerifiedIdentity): string {
  const stage = identity.stage === "preview" ? "preview" : "production";
  return `${stage}:${identity.sub}`;
}

export function greetingName(identity: VerifiedIdentity): string {
  const name = identity.name.trim();
  if (name === "") return "";
  return name.split(/\s+/)[0] ?? name;
}
