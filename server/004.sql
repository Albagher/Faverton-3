-- Supabase may grant public-schema objects to Data API roles by default.
-- These tables are accessed only by the server, including profile writes.
do $$
declare
  client_role text;
  relation_name text;
begin
  for client_role in select rolname from pg_roles where rolname in ('anon','authenticated')
  loop
    foreach relation_name in array array[
      'faverton_migrations','profiles','nodes','relationships','facilities','campaigns',
      'donations','payments','refunds','events','notifications','allocations','leads',
      'documents','audit','limits','requests','observations','sessions','offers',
      'purchases','purchase_lines'
    ] loop
      execute format('revoke all privileges on table %I from %I',relation_name,client_role);
    end loop;
    foreach relation_name in array array[
      'allocations','leads','documents','audit','requests','observations','offers'
    ] loop
      execute format('revoke all privileges on sequence %s from %I',
        pg_get_serial_sequence(relation_name,'id')::regclass,client_role);
    end loop;
  end loop;
end $$;
