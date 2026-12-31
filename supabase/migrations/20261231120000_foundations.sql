-- Earth Voyagers: the foundations for playing together (Supabase, Postgres 17)
-- What is kept: nothing that says who somebody is. No e-mail, no typed name, no address. A player is a random id, two words
-- from a fixed list ("Brave Penguin") and how their explorer looks.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- ---------- tables ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name_a smallint not null default 0 check (name_a between 0 and 15),     -- which word from the first list
  name_b smallint not null default 0 check (name_b between 0 and 15),     -- which word from the second list
  look jsonb not null default '{}'::jsonb check (jsonb_typeof(look) = 'object' and pg_column_size(look) < 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.saves (                                              -- the saved game, so it can follow a player to another device later
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 65536),
  updated_at timestamptz not null default now()
);
create table public.rooms (                                              -- one group of friends. The host's device runs the rules
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-HJKMNP-Z2-9]{6}$'),
  map text not null check (map ~ '^[a-z0-9_]{1,16}$'),
  host uuid not null references auth.users (id) on delete cascade,
  max smallint not null default 4 check (max between 2 and 4),
  open boolean not null default true,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index rooms_host on public.rooms (host);
create index rooms_seen on public.rooms (seen_at);
create table public.room_members (
  room uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room, user_id)
);
create index room_members_user on public.room_members (user_id);
create table public.team_results (                                       -- how fast a team solved a job. No names in here
  id bigint generated always as identity primary key,
  map text not null,
  ms integer not null check (ms between 5000 and 3600000),
  players smallint not null check (players between 1 and 4),
  by_user uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index team_results_best on public.team_results (map, ms);
create index team_results_by on public.team_results (by_user);
create table private.reports (                                           -- only readable in the Supabase dashboard
  id bigint generated always as identity primary key,
  room uuid, reporter uuid, reported uuid,
  lines jsonb not null default '[]'::jsonb check (pg_column_size(lines) < 4096),
  created_at timestamptz not null default now()
);
create table private.tries (user_id uuid not null, at timestamptz not null default now());
create index tries_user on private.tries (user_id, at);

-- ---------- who may see what ----------
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.team_results enable row level security;
alter table private.reports enable row level security;
alter table private.tries enable row level security;
revoke all on public.profiles, public.saves, public.rooms, public.room_members, public.team_results from anon, authenticated;
grant select, insert, update, delete on public.profiles, public.saves to authenticated;
grant select on public.rooms, public.room_members to authenticated;
grant select (map, ms, players, created_at) on public.team_results to authenticated;

create function private.in_room(p_room uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.room_members m where m.room = p_room and m.user_id = (select auth.uid())) $$;

create policy "your own profile" on public.profiles for all to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "your own saved game" on public.saves for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "rooms you are in" on public.rooms for select to authenticated using ((select private.in_room(id)));
create policy "players in your room" on public.room_members for select to authenticated using ((select private.in_room(room)));
create policy "best times are for everybody" on public.team_results for select to authenticated using (true);

create function private.stamp() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
create trigger profiles_stamp before update on public.profiles for each row execute function private.stamp();
create trigger saves_stamp before update on public.saves for each row execute function private.stamp();

-- ---------- making, joining and leaving a room. These are the only ways to change a room ----------
create function private.create_room(p_map text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; b bytea; r public.rooms; n int := 0;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  if p_map !~ '^[a-z0-9_]{1,16}$' then raise exception 'map'; end if;
  delete from public.rooms where host = me or seen_at < now() - interval '30 minutes';      -- one room each, and old ones are swept away
  loop
    b := extensions.gen_random_bytes(6); c := '';
    for i in 0..5 loop c := c || substr(letters, 1 + get_byte(b, i) % 31, 1); end loop;
    begin
      insert into public.rooms (code, map, host) values (c, p_map, me) returning * into r; exit;
    exception when unique_violation then n := n + 1; if n > 8 then raise; end if; end;
  end loop;
  insert into public.room_members (room, user_id) values (r.id, me);
  return jsonb_build_object('id', r.id, 'code', r.code, 'map', r.map, 'host', r.host, 'me', me);
end $$;

create function private.join_room(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms; n int;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  delete from private.tries where at < now() - interval '10 minutes';
  insert into private.tries (user_id) values (me);
  select count(*) into n from private.tries where user_id = me;
  if n > 30 then return jsonb_build_object('no', 'fast'); end if;                            -- nobody can guess codes
  select * into r from public.rooms where code = upper(p_code) and open and seen_at > now() - interval '3 minutes' for update;
  if not found then return jsonb_build_object('no', 'room'); end if;
  select count(*) into n from public.room_members where room = r.id and user_id <> me;
  if n >= r.max then return jsonb_build_object('no', 'full'); end if;
  insert into public.room_members (room, user_id) values (r.id, me) on conflict do nothing;
  perform realtime.send(jsonb_build_object('id', me), 'member', 'room:' || r.id, true);      -- tells the host to listen to the new player
  return jsonb_build_object('id', r.id, 'code', r.code, 'map', r.map, 'host', r.host, 'me', me);
end $$;

create function private.leave_room(p_room uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.rooms where id = p_room and host = auth.uid();                          -- the host leaves: the room is over
  delete from public.room_members where room = p_room and user_id = auth.uid();
end $$;

create function private.keep_room(p_room uuid) returns void language sql security definer set search_path = '' as
$$ update public.rooms set seen_at = now() where id = p_room and host = (select auth.uid()) $$;

create function private.team_done(p_room uuid, p_ms integer, p_players integer) returns void language plpgsql security definer set search_path = '' as $$
declare r public.rooms;
begin
  select * into r from public.rooms where id = p_room and host = auth.uid();
  if not found or p_ms < 5000 or p_ms > 3600000 or p_ms > extract(epoch from now() - r.created_at) * 1000 + 5000 then return; end if;
  insert into public.team_results (map, ms, players, by_user) values (r.map, p_ms, greatest(1, least(4, p_players)), auth.uid());
end $$;

create function private.report_player(p_room uuid, p_who uuid, p_lines jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.in_room(p_room) or (select count(*) from private.reports where reporter = auth.uid() and created_at > now() - interval '1 hour') > 10 then return; end if;
  insert into private.reports (room, reporter, reported, lines) values (p_room, auth.uid(), p_who, coalesce(p_lines, '[]'::jsonb));
end $$;

-- the game calls these. They only pass the call on, so nothing in the public part runs with extra rights
create function public.create_room(p_map text) returns jsonb language sql set search_path = '' as $$ select private.create_room(p_map) $$;
create function public.join_room(p_code text) returns jsonb language sql set search_path = '' as $$ select private.join_room(p_code) $$;
create function public.leave_room(p_room uuid) returns void language sql set search_path = '' as $$ select private.leave_room(p_room) $$;
create function public.keep_room(p_room uuid) returns void language sql set search_path = '' as $$ select private.keep_room(p_room) $$;
create function public.team_done(p_room uuid, p_ms integer, p_players integer) returns void language sql set search_path = '' as $$ select private.team_done(p_room, p_ms, p_players) $$;
create function public.report_player(p_room uuid, p_who uuid, p_lines jsonb) returns void language sql set search_path = '' as $$ select private.report_player(p_room, p_who, p_lines) $$;

-- ---------- the live channels ----------
--   room:<room id>             the host speaks, everybody in the room listens
--   up:<room id>:<player id>   one player speaks, only the host listens
create function private.can_hear(p_topic text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); a text[] := string_to_array(p_topic, ':');
begin
  if me is null or p_topic !~ '^(room:[0-9a-f-]{36}|up:[0-9a-f-]{36}:[0-9a-f-]{36})$' then return false; end if;
  if a[1] = 'room' then return exists (select 1 from public.room_members where room = a[2]::uuid and user_id = me); end if;
  return (a[3]::uuid = me and exists (select 1 from public.room_members where room = a[2]::uuid and user_id = me)) or exists (select 1 from public.rooms where id = a[2]::uuid and host = me);
end $$;
create function private.can_speak(p_topic text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); a text[] := string_to_array(p_topic, ':');
begin
  if me is null or p_topic !~ '^(room:[0-9a-f-]{36}|up:[0-9a-f-]{36}:[0-9a-f-]{36})$' then return false; end if;
  if a[1] = 'room' then return exists (select 1 from public.rooms where id = a[2]::uuid and host = me); end if;
  return a[3]::uuid = me and exists (select 1 from public.room_members where room = a[2]::uuid and user_id = me);
end $$;
create policy "hear your own room" on realtime.messages for select to authenticated using (realtime.messages.extension = 'broadcast' and (select private.can_hear((select realtime.topic()))));
create policy "speak in your own room" on realtime.messages for insert to authenticated with check (realtime.messages.extension = 'broadcast' and (select private.can_speak((select realtime.topic()))));

-- ---------- only players who are signed in (as a guest is enough) can call any of this ----------
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;
revoke execute on function private.stamp() from authenticated;
revoke execute on function public.create_room(text), public.join_room(text), public.leave_room(uuid), public.keep_room(uuid), public.team_done(uuid, integer, integer), public.report_player(uuid, uuid, jsonb) from public, anon;
grant execute on function public.create_room(text), public.join_room(text), public.leave_room(uuid), public.keep_room(uuid), public.team_done(uuid, integer, integer), public.report_player(uuid, uuid, jsonb) to authenticated;
