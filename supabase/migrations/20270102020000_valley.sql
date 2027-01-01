-- Earth Voyagers: the Valley of the Beginning. Public rooms, parties of up to five, and when the host leaves, the next player's
-- device takes over, so the room goes on.

-- ---------- rooms: open to everybody (pub) or a party with a code ----------
alter table public.rooms add column pub boolean not null default false;
alter table public.rooms drop constraint rooms_max_check;
alter table public.rooms add constraint rooms_max_check check (max between 2 and 12);
create index rooms_pub on public.rooms (map, pub, seen_at);

-- how many fit: a party has five places, the public server eight in each room (then the next room opens), a team job four
create function private.room_size(p_map text, p_pub boolean) returns smallint language sql immutable set search_path = '' as
$$ select (case when p_pub then 8 when p_map = 'valley' then 5 else 4 end)::smallint $$;

create function private.new_room(p_map text, p_pub boolean) returns public.rooms language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; b bytea; r public.rooms; n int := 0;
begin
  loop
    b := extensions.gen_random_bytes(6); c := '';
    for i in 0..5 loop c := c || substr(letters, 1 + get_byte(b, i) % 31, 1); end loop;
    begin
      insert into public.rooms (code, map, host, pub, max) values (c, p_map, me, p_pub, private.room_size(p_map, p_pub)) returning * into r; exit;
    exception when unique_violation then n := n + 1; if n > 8 then raise; end if; end;
  end loop;
  insert into public.room_members (room, user_id) values (r.id, me);
  return r;
end $$;

-- leave a room. If others are still there, the one who came first becomes the host, and everybody hears about it
create or replace function private.leave_room(p_room uuid) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms; nx uuid;
begin
  if me is null then return; end if;
  select * into r from public.rooms where id = p_room for update;
  if not found then return; end if;
  delete from public.room_members where room = p_room and user_id = me;
  if not found or r.host <> me then return; end if;
  select user_id into nx from public.room_members where room = p_room order by joined_at, user_id limit 1;
  if nx is null or r.map <> 'valley' then delete from public.rooms where id = p_room; return; end if;
  update public.rooms set host = nx, seen_at = now() where id = p_room;
  perform realtime.send(jsonb_build_object('id', nx), 'host', 'room:' || p_room, true);
end $$;

-- out of every room you are still in (from a visit before), and sweep away rooms nobody looks after any more
create function private.tidy(p_keep uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare x record;
begin
  for x in select room from public.room_members where user_id = auth.uid() and room is distinct from p_keep loop perform private.leave_room(x.room); end loop;
  delete from public.rooms where (host = auth.uid() and id is distinct from p_keep) or seen_at < now() - interval '30 minutes';
end $$;

create function private.room_json(r public.rooms) returns jsonb language sql stable set search_path = '' as
$$ select jsonb_build_object('id', r.id, 'code', r.code, 'map', r.map, 'host', r.host, 'pub', r.pub, 'max', r.max, 'me', auth.uid()) $$;

create or replace function private.create_room(p_map text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '28000'; end if;
  if p_map !~ '^[a-z0-9_]{1,16}$' then raise exception 'map'; end if;
  perform private.tidy();
  return private.room_json(private.new_room(p_map, false));
end $$;

-- the public server: the fullest open room with a free place. If there is none, a new one opens, and you are its first host
create function private.quick_room(p_map text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms; n int;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  if p_map !~ '^[a-z0-9_]{1,16}$' then raise exception 'map'; end if;
  delete from private.tries where at < now() - interval '10 minutes';
  insert into private.tries (user_id) values (me);
  select count(*) into n from private.tries where user_id = me;
  if n > 30 then return jsonb_build_object('no', 'fast'); end if;
  perform private.tidy();
  perform pg_advisory_xact_lock(hashtext('quick:' || p_map));                                 -- one after the other, so two players never open two half-empty rooms
  select q.* into r from public.rooms q where q.pub and q.open and q.map = p_map and q.seen_at > now() - interval '25 seconds'
    and (select count(*) from public.room_members m where m.room = q.id) < q.max
    order by (select count(*) from public.room_members m where m.room = q.id) desc, q.created_at limit 1;
  if not found then return private.room_json(private.new_room(p_map, true)); end if;
  insert into public.room_members (room, user_id) values (r.id, me) on conflict do nothing;
  perform realtime.send(jsonb_build_object('id', me), 'member', 'room:' || r.id, true);
  return private.room_json(r);
end $$;

create or replace function private.join_room(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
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
  perform private.tidy(r.id);
  insert into public.room_members (room, user_id) values (r.id, me) on conflict do nothing;
  perform realtime.send(jsonb_build_object('id', me), 'member', 'room:' || r.id, true);      -- tells the host to listen to the new player
  return private.room_json(r);
end $$;

-- the host says every few seconds: I am here, and these players are here. Players who have been gone for a while lose their place
create function private.tend_room(p_room uuid, p_here uuid[]) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.rooms set seen_at = now() where id = p_room and host = auth.uid();
  if not found then return false; end if;                                                    -- somebody else is the host by now
  delete from public.room_members where room = p_room and user_id <> auth.uid() and joined_at < now() - interval '40 seconds' and not (user_id = any (coalesce(p_here, '{}'::uuid[])));
  return true;
end $$;

-- the host's device went dark without a word. The first player who asks takes over, but only if the host has really been silent
create function private.take_over(p_room uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms; old uuid;
begin
  if not private.in_room(p_room) then return jsonb_build_object('no', 'room'); end if;
  select * into r from public.rooms where id = p_room for update;
  if not found then return jsonb_build_object('no', 'room'); end if;
  if r.host <> me and r.seen_at < now() - interval '12 seconds' then
    old := r.host;
    update public.rooms set host = me, seen_at = now() where id = p_room returning * into r;
    delete from public.room_members where room = p_room and user_id = old;
    perform realtime.send(jsonb_build_object('id', me), 'host', 'room:' || p_room, true);
  end if;
  return private.room_json(r);
end $$;

create function public.quick_room(p_map text) returns jsonb language sql set search_path = '' as $$ select private.quick_room(p_map) $$;
create function public.tend_room(p_room uuid, p_here uuid[]) returns boolean language sql set search_path = '' as $$ select private.tend_room(p_room, p_here) $$;
create function public.take_over(p_room uuid) returns jsonb language sql set search_path = '' as $$ select private.take_over(p_room) $$;

-- ---------- only signed-in guests may call these, and the inner helpers are for the functions themselves ----------
revoke execute on function private.room_size(text, boolean), private.new_room(text, boolean), private.tidy(uuid), private.room_json(public.rooms), private.quick_room(text), private.tend_room(uuid, uuid[]), private.take_over(uuid) from public, anon;
grant execute on function private.quick_room(text), private.tend_room(uuid, uuid[]), private.take_over(uuid) to authenticated;
revoke execute on function public.quick_room(text), public.tend_room(uuid, uuid[]), public.take_over(uuid) from public, anon;
grant execute on function public.quick_room(text), public.tend_room(uuid, uuid[]), public.take_over(uuid) to authenticated;
