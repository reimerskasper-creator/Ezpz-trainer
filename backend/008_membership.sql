-- Only the authenticated membership function (service role) can read/write.
-- The first public sign-in creates the one trial. Reinstalls do not restart it.
create table public.ezpz_memberships (
 user_id uuid primary key references auth.users(id) on delete cascade,
 started_at timestamptz not null default now(),
 purchase_token text unique check (length(purchase_token) between 1 and 4096)
);
alter table public.ezpz_memberships enable row level security;
revoke all on public.ezpz_memberships from public, anon, authenticated;
grant select, insert, update on public.ezpz_memberships to service_role;
