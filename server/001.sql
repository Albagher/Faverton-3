create table profiles(
 id uuid primary key, role text not null default 'donor' check(role in ('donor','investor','editor','finance','admin')),
 updates boolean not null default false, erase_requested timestamptz, changed timestamptz default now()
);
create table nodes(id text primary key, definition jsonb not null);
create table relationships(id text primary key, source text references nodes not null,target text references nodes not null,definition jsonb not null);
create index inbound on relationships(target);
create index outbound on relationships(source);
create table facilities(id text primary key, node text references nodes not null, label jsonb not null);
create table campaigns(id text primary key, content jsonb not null, target integer check(target>0), published boolean not null default false, created timestamptz default now());
create table donations(
 id uuid primary key, campaign text not null references campaigns, owner uuid references profiles,
 amount integer not null check(amount between 100 and 1000000), frequency text not null check(frequency in ('once','monthly')),
 lang text not null check(lang in ('en','fr')), recognition text, consent_at timestamptz not null default now(),
 checkout text unique, customer text, subscription text unique, active boolean default false, closed boolean default false
);
create index donor_history on donations(owner);
create index campaign_index on donations(campaign);
create table payments(
 id text primary key, donation uuid references donations not null, amount integer check(amount>0) not null,
 refunded integer default 0 not null check(refunded between 0 and amount), created timestamptz default now()
);
create index payment_history on payments(donation);
create table refunds(id text primary key,payment text references payments not null,amount integer not null check(amount>0),status text not null,created timestamptz default now());
create table events(id text primary key, kind text not null, reference text not null, created timestamptz default now());
create table notifications(payment text primary key references payments, email text not null, sent timestamptz);
create table allocations(id serial primary key,campaign text not null references campaigns,amount integer not null check(amount>0), note jsonb not null, created timestamptz default now());
create table leads(id serial primary key,channel text not null check(channel in ('sponsor','invest')),campaign text references campaigns not null, name text not null,email text not null,message text not null, meeting boolean not null,lang text not null, status text not null default 'new' check(status in ('new','contacted','closed')),consent_at timestamptz default now());
create index lead_queue on leads(channel,status);
create table documents(id serial primary key,owner uuid references profiles not null,title text not null,object_key text unique not null);
create table audit(id serial primary key,actor uuid references profiles, action text not null, reference text not null,created timestamptz default now());
create table limits(bucket text primary key, hits integer default 1,created timestamptz default now());
-- No direct client access, including through Supabase PostgREST.
do $$ declare t text; begin
foreach t in array array['profiles','nodes','relationships','facilities','campaigns','donations','payments','refunds','events','notifications','allocations','leads','documents','audit','limits'] loop
execute format('alter table %I enable row level security',t);
execute format('revoke all on %I from public',t);
end loop;
end $$;
