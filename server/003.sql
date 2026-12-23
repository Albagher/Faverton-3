alter table profiles add column display_name varchar(80) not null default '';
alter table profiles add column suspended boolean not null default false;
create table sessions(
 digest text primary key, owner uuid references profiles on delete cascade not null,
 expires timestamptz not null default now()+interval '30 minutes'
);
create index session_owner on sessions(owner);
create index session_expiry on sessions(expires);

-- Service capacity is per dated slot. Products have no dates.
create table offers(
 id serial primary key,
 kind text not null check(kind in ('service','product')),
 code text not null check(code ~ '^[a-z][a-z0-9_-]{0,49}$'),
 label jsonb not null, price int not null check(price between 0 and 1000000),
 available int not null check(available>=0),
 starts timestamptz, ends timestamptz, listed boolean not null default false,
 version int not null default 1,
 check((kind='service' and starts is not null and ends is not null and starts<ends)
  or (kind='product' and starts is null and ends is null))
);
create unique index product_code on offers(code) where kind='product';
create index service_calendar on offers(code,starts,ends) where kind='service';
create table purchases(
 id uuid primary key, owner uuid not null references profiles,
 kind text not null check(kind in ('service','product')),
 state text not null default 'pending' check(state in ('pending','confirmed','completed','cancelled')),
 created timestamptz not null default now(),changed timestamptz not null default now()
);
create index customer_history on purchases(owner,created desc);
create index pending_purchases on purchases(state,created);
create table purchase_lines(
 purchase uuid references purchases not null,offer int references offers not null,
 quantity int not null check(quantity between 1 and 20),
 price int not null check(price between 0 and 1000000),
 label jsonb not null, primary key(purchase,offer)
);
create index reserved_inventory on purchase_lines(offer);
alter table sessions enable row level security;
alter table offers enable row level security;
alter table purchases enable row level security;
alter table purchase_lines enable row level security;
revoke all on sessions,offers,purchases,purchase_lines from public;
