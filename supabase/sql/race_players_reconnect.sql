-- Jalankan sekali di Supabase SQL Editor.
-- `race_rooms` harus sudah dibuat terlebih dahulu.

create table if not exists public.race_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.race_rooms(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 24),
  seat smallint not null check (seat in (1, 2)),
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (room_id, seat)
);

alter table public.race_players
  add column if not exists last_seen_at timestamptz not null default now();

-- Constraint ditunda sampai transaksi selesai supaya dua kursi bisa ditukar atomik.
alter table public.race_players
  drop constraint if exists race_players_room_id_seat_key;
alter table public.race_players
  drop constraint if exists race_players_room_seat_key;
alter table public.race_players
  add constraint race_players_room_seat_key
  unique (room_id, seat) deferrable initially deferred;

create index if not exists race_players_last_seen_idx
  on public.race_players (room_id, last_seen_at);

alter table public.race_players enable row level security;
revoke all on public.race_players from anon, authenticated;

create or replace function public.join_race_room(
  p_room_code text,
  p_display_name text,
  p_returning_player_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.race_rooms%rowtype;
  v_player public.race_players%rowtype;
  v_other public.race_players%rowtype;
  v_seat smallint;
begin
  if char_length(btrim(coalesce(p_display_name, ''))) not between 1 and 24 then
    raise exception 'INVALID_DISPLAY_NAME';
  end if;

  select * into v_room
  from public.race_rooms
  where room_code = upper(btrim(p_room_code))
  for update;

  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.expires_at <= now() then raise exception 'ROOM_EXPIRED'; end if;

  -- Player ID is saved in this browser per room so a returning player can reuse
  -- their row when it still exists. If promotion removed that row, normal seat
  -- allocation below gives the returning player the newly opened seat 2.
  if p_returning_player_id is not null then
    select * into v_player
    from public.race_players
    where id = p_returning_player_id and room_id = v_room.id
    for update;

    if found then
      if v_player.seat = 1 and v_player.last_seen_at < now() - interval '30 seconds' then
        select * into v_other
        from public.race_players
        where room_id = v_room.id
          and seat = 2
          and last_seen_at >= now() - interval '30 seconds'
        for update;

        if found then
          set constraints race_players_room_seat_key deferred;
          update public.race_players set seat = 1 where id = v_other.id;
          update public.race_players
          set seat = 2, display_name = btrim(p_display_name), last_seen_at = now()
          where id = v_player.id
          returning * into v_player;
          return jsonb_build_object('room', to_jsonb(v_room), 'player', to_jsonb(v_player));
        end if;
      end if;

      if v_player.seat = 2 then
        select * into v_other
        from public.race_players
        where room_id = v_room.id
          and seat = 1
          and last_seen_at < now() - interval '30 seconds'
        for update;

        if found then
          delete from public.race_players where id = v_other.id;
          update public.race_players
          set seat = 1, display_name = btrim(p_display_name), last_seen_at = now()
          where id = v_player.id
          returning * into v_player;
          return jsonb_build_object('room', to_jsonb(v_room), 'player', to_jsonb(v_player));
        end if;
      end if;

      update public.race_players
      set display_name = btrim(p_display_name), last_seen_at = now()
      where id = v_player.id
      returning * into v_player;
      return jsonb_build_object('room', to_jsonb(v_room), 'player', to_jsonb(v_player));
    end if;
  end if;

  -- Remove abandoned seats, then move the remaining player into seat 1.
  delete from public.race_players
  where room_id = v_room.id
    and last_seen_at < now() - interval '30 seconds';

  if not exists (
    select 1 from public.race_players where room_id = v_room.id and seat = 1
  ) then
    select * into v_other
    from public.race_players
    where room_id = v_room.id and seat = 2
    for update;

    if found then
      update public.race_players set seat = 1 where id = v_other.id;
    end if;
  end if;

  if not exists (select 1 from public.race_players where room_id = v_room.id and seat = 1) then
    v_seat := 1;
  elsif not exists (select 1 from public.race_players where room_id = v_room.id and seat = 2) then
    v_seat := 2;
  else
    raise exception 'ROOM_FULL';
  end if;

  insert into public.race_players (room_id, display_name, seat, last_seen_at)
  values (v_room.id, btrim(p_display_name), v_seat, now())
  returning * into v_player;

  return jsonb_build_object('room', to_jsonb(v_room), 'player', to_jsonb(v_player));
end;
$$;

-- Dipanggil Player 2 setelah Presence memastikan Player 1 sudah keluar.
-- Baris lama host dihapus; saat kembali lewat tautan, ia akan mendapat kursi 2.
create or replace function public.promote_race_room_player(
  p_room_code text,
  p_player_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.race_rooms%rowtype;
  v_player public.race_players%rowtype;
  v_host public.race_players%rowtype;
begin
  select * into v_room
  from public.race_rooms
  where room_code = upper(btrim(p_room_code))
  for update;

  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.expires_at <= now() then raise exception 'ROOM_EXPIRED'; end if;

  select * into v_player
  from public.race_players
  where id = p_player_id and room_id = v_room.id
  for update;

  if not found then raise exception 'PLAYER_NOT_FOUND'; end if;
  if v_player.seat <> 2 then raise exception 'PLAYER_NOT_SEAT_2'; end if;

  select * into v_host
  from public.race_players
  where room_id = v_room.id and seat = 1
  for update;

  if found and v_host.last_seen_at >= now() - interval '12 seconds' then
    raise exception 'PLAYER_1_STILL_ACTIVE';
  end if;

  delete from public.race_players
  where room_id = v_room.id and seat = 1 and id <> v_player.id;

  update public.race_players
  set seat = 1, last_seen_at = now()
  where id = v_player.id
  returning * into v_player;

  return jsonb_build_object('room', to_jsonb(v_room), 'player', to_jsonb(v_player));
end;
$$;

revoke all on function public.join_race_room(text, text, uuid) from public, anon, authenticated;
grant execute on function public.join_race_room(text, text, uuid) to service_role;
revoke all on function public.promote_race_room_player(text, uuid) from public, anon, authenticated;
grant execute on function public.promote_race_room_player(text, uuid) to service_role;
