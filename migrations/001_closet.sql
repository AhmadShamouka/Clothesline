create table if not exists profiles (
  owner text primary key,
  accent text not null default '#c4536a',
  updated_at timestamptz not null default now()
);

create table if not exists saved_looks (
  id text primary key,
  owner text not null,
  outfit_id text not null,
  occasion text not null,
  created_at timestamptz not null default now(),
  unique (owner, outfit_id)
);

create index if not exists saved_looks_owner_idx on saved_looks (owner, created_at desc);
