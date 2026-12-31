-- One row per payment attempt. No card details, names, emails or addresses are kept here.
create table public.payments (
  reference text primary key,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency text not null default 'NGN',
  status text not null default 'pending' check (status in ('pending', 'failed', 'paid', 'review')),
  -- What was bought, priced by the server.
  items jsonb not null,
  return_url text not null,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index payments_created_at on public.payments (created_at);

-- Only the server functions may touch payments. The app never reads this table directly.
alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select, insert, update on public.payments to service_role;
