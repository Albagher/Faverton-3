create table requests(
 id serial primary key,owner uuid references profiles not null,
 item text not null check(item in ('tiny','yurts','workshop','community','herbs','teas')),
 quantity int not null check(quantity between 1 and 20),requested date not null,
 status text default 'pending' not null check(status in ('pending','review','closed')),
 created timestamptz not null default now()
);
create index request_owner on requests(owner);
create table observations(
 id serial primary key,node text references nodes not null, measured timestamptz not null,
 metric text not null check(metric in ('kWh','litres','kg')),value numeric not null check(value>=0),
 source text not null, unique(node,metric,measured)
);
alter table requests enable row level security;
alter table observations enable row level security;
revoke all on requests,observations,faverton_migrations from public;
alter table faverton_migrations enable row level security;
alter table donations add column failed_at timestamptz;
