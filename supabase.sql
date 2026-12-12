-- Аккаунты (имя + необязательный пароль), облачный прогресс и запись очков через функции.
-- Запускать в Supabase → SQL Editor целиком. Можно запускать повторно.

create extension if not exists pgcrypto with schema extensions;

create table if not exists players (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  pass_hash text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create unique index if not exists players_name_lower on players (lower(name));

-- Без политик: напрямую таблицу players не прочитать и не изменить, только через функции ниже.
alter table players enable row level security;

create or replace function _pass_ok(p_name text, p_pass text) returns boolean
language sql security definer set search_path = public, extensions as $$
  select coalesce(
    (select pass_hash is null or pass_hash = crypt(coalesce(p_pass, ''), pass_hash)
       from players where lower(name) = lower(p_name)),
    true)
$$;

create or replace function load_progress(p_name text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r players;
begin
  select * into r from players where lower(name) = lower(p_name);
  if not found then return jsonb_build_object('status', 'free'); end if;
  if r.pass_hash is not null and r.pass_hash <> crypt(coalesce(p_pass, ''), r.pass_hash) then
    return jsonb_build_object('status', 'locked');
  end if;
  return jsonb_build_object('status', case when r.pass_hash is null then 'open' else 'ok' end, 'data', r.data);
end $$;

create or replace function save_progress(p_name text, p_pass text, p_data jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if char_length(coalesce(p_name, '')) not between 1 and 20 then return 'bad_name'; end if;
  if not _pass_ok(p_name, p_pass) then return 'locked'; end if;
  if octet_length(p_data::text) > 300000 then return 'too_big'; end if;
  insert into players (name, data, updated_at) values (p_name, p_data, now())
  on conflict ((lower(name))) do update set data = excluded.data, updated_at = now();
  return 'ok';
end $$;

create or replace function set_password(p_name text, p_old text, p_new text) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if char_length(coalesce(p_name, '')) not between 1 and 20 then return 'bad_name'; end if;
  if char_length(coalesce(p_new, '')) < 3 then return 'short'; end if;
  if not _pass_ok(p_name, p_old) then return 'locked'; end if;
  insert into players (name, pass_hash) values (p_name, crypt(p_new, gen_salt('bf')))
  on conflict ((lower(name))) do update set pass_hash = crypt(p_new, gen_salt('bf'));
  return 'ok';
end $$;

-- Очки пишутся только через эту функцию: проверка пароля и правдоподобных пределов.
create or replace function add_score(p_name text, p_pass text, p_mode text, p_sets text, p_score int) returns text
language plpgsql security definer set search_path = public, extensions as $$
begin
  if char_length(coalesce(p_name, '')) not between 1 and 20 then return 'bad_name'; end if;
  if not _pass_ok(p_name, p_pass) then return 'locked'; end if;
  if p_mode = 'match' and p_score < 2000 then return 'implausible'; end if;
  if p_mode = 'blitz' and p_score > 400 then return 'implausible'; end if;
  if p_mode = 'survival' and p_score > 500 then return 'implausible'; end if;
  insert into scores (name, mode, sets, score) values (p_name, p_mode, coalesce(p_sets, ''), p_score);
  return 'ok';
end $$;

-- Права: читать таблицу очков можно всем, писать только через функции.
drop policy if exists "anyone can add a score" on scores;
revoke insert on scores from anon;
revoke all on function _pass_ok(text, text) from public, anon, authenticated;
revoke all on function load_progress(text, text), save_progress(text, text, jsonb), set_password(text, text, text), add_score(text, text, text, text, int) from public;
grant execute on function load_progress(text, text), save_progress(text, text, jsonb), set_password(text, text, text), add_score(text, text, text, text, int) to anon;

-- Старая запись без набора больше никуда не попадает
delete from scores where sets = '';
