-- Аккаунты (имя + пароль) и облачный прогресс через функции.
-- Запускать в Supabase → SQL Editor целиком. Можно запускать повторно, прогресс не трогает.
--
-- Защита:
--   • новый аккаунт только с паролем (от 6 символов); сохранить прогресс без пароля нельзя
--   • старые аккаунты без пароля: прогресс читается, но сохранить его можно только после того, как задан пароль
--   • 5 неверных паролей подряд: имя закрыто на 5 минут (даже для верного пароля), потом счётчик сначала
--   • старые короткие пароли (3–5 символов) продолжают работать, новые и смена пароля только от 6

create extension if not exists pgcrypto with schema extensions;

create table if not exists players (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  pass_hash text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create unique index if not exists players_name_lower on players (lower(name));
alter table players add column if not exists fails int not null default 0;
alter table players add column if not exists lock_until timestamptz;
alter table players add column if not exists my_sets jsonb not null default '{}'::jsonb; -- свои наборы слов

-- Без политик: напрямую таблицу players не прочитать и не изменить, только через функции ниже.
alter table players enable row level security;

-- Проверка имени и пароля со счётчиком ошибок.
-- free: имени нет · open: имя без пароля · ok: пароль верный · wrong: неверный · wait: закрыто после 5 ошибок
drop function if exists _pass_ok(text, text);
create or replace function _check(p_name text, p_pass text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare r players;
begin
  select * into r from players where lower(name) = lower(p_name) for update;
  if not found then return 'free'; end if;
  if r.lock_until is not null and r.lock_until > now() then return 'wait'; end if;
  if r.pass_hash is null then return 'open'; end if;
  if r.pass_hash = crypt(coalesce(p_pass, ''), r.pass_hash) then
    if r.fails > 0 or r.lock_until is not null then update players set fails = 0, lock_until = null where id = r.id; end if;
    return 'ok';
  end if;
  if r.fails + 1 >= 5 then
    update players set fails = 0, lock_until = now() + interval '5 minutes' where id = r.id;
  else
    update players set fails = r.fails + 1 where id = r.id;
  end if;
  return 'wrong';
end $$;

-- status: free | open | ok | locked (неверный пароль) | wait (закрыто на 5 минут)
create or replace function load_progress(p_name text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c text := _check(p_name, p_pass);
begin
  if c = 'free' then return jsonb_build_object('status', 'free'); end if;
  if c = 'wrong' then return jsonb_build_object('status', 'locked'); end if;
  if c = 'wait' then return jsonb_build_object('status', 'wait'); end if;
  return jsonb_build_object('status', c, 'data', (select data from players where lower(name) = lower(p_name)));
end $$;

-- Сохранять можно только в аккаунт с паролем и только с верным паролем
create or replace function save_progress(p_name text, p_pass text, p_data jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare c text;
begin
  if char_length(coalesce(p_name, '')) not between 1 and 20 then return 'bad_name'; end if;
  if octet_length(p_data::text) > 300000 then return 'too_big'; end if;
  c := _check(p_name, p_pass);
  if c in ('free', 'open') then return 'need_pass'; end if;
  if c = 'wait' then return 'wait'; end if;
  if c <> 'ok' then return 'locked'; end if;
  update players set data = p_data, updated_at = now() where lower(name) = lower(p_name);
  return 'ok';
end $$;

-- Свои наборы слов: отдельно от прогресса, до 200 КБ на аккаунт (около 2000 слов)
create or replace function load_sets(p_name text, p_pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare c text := _check(p_name, p_pass);
begin
  if c <> 'ok' then return jsonb_build_object('status', c); end if;
  return jsonb_build_object('status', 'ok', 'data', (select my_sets from players where lower(name) = lower(p_name)));
end $$;

create or replace function save_sets(p_name text, p_pass text, p_data jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare c text;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then return 'bad'; end if;
  if octet_length(p_data::text) > 200000 then return 'too_big'; end if;
  c := _check(p_name, p_pass);
  if c <> 'ok' then return c; end if;
  update players set my_sets = p_data where lower(name) = lower(p_name);
  return 'ok';
end $$;

-- Новое имя создаётся здесь (с паролем). Старое имя без пароля можно занять, задав пароль.
create or replace function set_password(p_name text, p_old text, p_new text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare c text;
begin
  if char_length(coalesce(p_name, '')) not between 1 and 20 then return 'bad_name'; end if;
  if char_length(coalesce(p_new, '')) < 6 then return 'short'; end if;
  c := _check(p_name, p_old);
  if c = 'wait' then return 'wait'; end if;
  if c not in ('free', 'open', 'ok') then return 'locked'; end if;
  insert into players (name, pass_hash) values (p_name, crypt(p_new, gen_salt('bf')))
  on conflict ((lower(name))) do update set pass_hash = crypt(p_new, gen_salt('bf')), fails = 0, lock_until = null;
  return 'ok';
end $$;

-- Таблица лидеров больше не используется: убираем функцию и таблицу очков
drop function if exists add_score(text, text, text, text, int);
drop table if exists scores;

-- Права: снаружи доступны только эти функции
revoke all on function _check(text, text) from public, anon, authenticated;
revoke all on function load_progress(text, text), save_progress(text, text, jsonb), set_password(text, text, text), load_sets(text, text), save_sets(text, text, jsonb) from public;
grant execute on function load_progress(text, text), save_progress(text, text, jsonb), set_password(text, text, text), load_sets(text, text), save_sets(text, text, jsonb) to anon;
