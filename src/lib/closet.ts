import { sql } from "./db";
import { DEFAULT_ACCENT, outfitById, type Occasion } from "./outfits";

export type SavedLook = {
  id: string;
  outfitId: string;
  occasion: Occasion;
  createdAt: string;
};

const MAX_SAVES = 36;

type LookRow = {
  id: string;
  outfit_id: string;
  occasion: string;
  created_at: Date | string;
};

function stamp(value: Date | string): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(value).toISOString();
}

function toLook(row: LookRow): SavedLook | undefined {
  const outfit = outfitById(row.outfit_id);
  if (!outfit) return undefined;
  return {
    id: row.id,
    outfitId: outfit.id,
    occasion: outfit.occasion,
    createdAt: stamp(row.created_at),
  };
}

export async function readAccent(owner: string): Promise<string> {
  const rows = await sql<{ accent: string }>(
    `insert into profiles (owner) values ($1)
     on conflict (owner) do update set owner = excluded.owner
     returning accent`,
    [owner],
  );
  return rows[0]?.accent ?? DEFAULT_ACCENT;
}

export async function writeAccent(owner: string, accent: string): Promise<string> {
  const rows = await sql<{ accent: string }>(
    `insert into profiles (owner, accent) values ($1, $2)
     on conflict (owner) do update set accent = excluded.accent, updated_at = now()
     returning accent`,
    [owner, accent],
  );
  return rows[0]?.accent ?? accent;
}

export async function listLooks(owner: string): Promise<SavedLook[]> {
  const rows = await sql<LookRow>(
    `select id, outfit_id, occasion, created_at
     from saved_looks
     where owner = $1
     order by created_at desc`,
    [owner],
  );
  return rows.flatMap((row) => {
    const look = toLook(row);
    return look ? [look] : [];
  });
}

export async function saveLook(owner: string, outfitId: string): Promise<SavedLook | "full"> {
  const outfit = outfitById(outfitId);
  if (!outfit) throw new Error("unknown-outfit");

  const existing = await sql<LookRow>(
    `select id, outfit_id, occasion, created_at
     from saved_looks
     where owner = $1 and outfit_id = $2`,
    [owner, outfit.id],
  );
  const already = existing[0] ? toLook(existing[0]) : undefined;
  if (already) return already;

  const counts = await sql<{ count: string | number }>(
    "select count(*)::int as count from saved_looks where owner = $1",
    [owner],
  );
  if (Number(counts[0]?.count ?? 0) >= MAX_SAVES) return "full";

  const id = crypto.randomUUID();
  try {
    const rows = await sql<LookRow>(
      `insert into saved_looks (id, owner, outfit_id, occasion)
       values ($1, $2, $3, $4)
       returning id, outfit_id, occasion, created_at`,
      [id, owner, outfit.id, outfit.occasion],
    );
    const saved = rows[0] ? toLook(rows[0]) : undefined;
    if (!saved) throw new Error("save-failed");
    return saved;
  } catch (error) {
    if (isUnique(error)) {
      const again = await sql<LookRow>(
        `select id, outfit_id, occasion, created_at
         from saved_looks
         where owner = $1 and outfit_id = $2`,
        [owner, outfit.id],
      );
      const look = again[0] ? toLook(again[0]) : undefined;
      if (look) return look;
    }
    throw error;
  }
}

export async function removeLook(owner: string, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    "delete from saved_looks where id = $1 and owner = $2 returning id",
    [id, owner],
  );
  return rows.length > 0;
}

function isUnique(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: unknown }).code === "23505";
}
