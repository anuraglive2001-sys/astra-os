create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in (
    'owner',
    'admin',
    'operations_manager',
    'finance_manager',
    'support_manager',
    'support_agent',
    'dispatch_manager',
    'provider_manager',
    'marketing_manager'
  )),
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id),
  unique (business_id, name)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  category_id uuid,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  description text,
  price numeric(12, 2) not null default 0 check (price >= 0),
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id),
  foreign key (business_id, category_id)
    references public.service_categories (business_id, id)
    on delete restrict
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 160),
  email text,
  phone text,
  city text,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.providers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  profile_id uuid references public.profiles (id) on delete set null,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 160),
  email text,
  phone text,
  city text,
  availability text not null default 'offline'
    check (availability in ('available', 'busy', 'offline')),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_id uuid not null,
  service_id uuid not null,
  provider_id uuid,
  scheduled_at timestamptz not null,
  status text not null default 'pending'
    check (status in (
      'pending',
      'confirmed',
      'assigned',
      'accepted',
      'in_progress',
      'completed',
      'cancelled',
      'rejected',
      'refunded'
    )),
  amount numeric(12, 2) not null default 0 check (amount >= 0),
  currency char(3) not null default 'INR'
    check (currency ~ '^[A-Z]{3}$'),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id),
  foreign key (business_id, customer_id)
    references public.customers (business_id, id)
    on delete restrict,
  foreign key (business_id, service_id)
    references public.services (business_id, id)
    on delete restrict,
  foreign key (business_id, provider_id)
    references public.providers (business_id, id)
    on delete restrict
);

create table public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  booking_id uuid not null,
  previous_status text,
  new_status text not null check (new_status in (
    'pending',
    'confirmed',
    'assigned',
    'accepted',
    'in_progress',
    'completed',
    'cancelled',
    'rejected',
    'refunded'
  )),
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (business_id, booking_id)
    references public.bookings (business_id, id)
    on delete cascade
);

create table public.booking_notes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  booking_id uuid not null,
  author_id uuid references auth.users (id) on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  created_at timestamptz not null default now(),
  foreign key (business_id, booking_id)
    references public.bookings (business_id, id)
    on delete cascade
);

create index business_members_user_idx
  on public.business_members (user_id, business_id);
create index customers_business_name_idx
  on public.customers (business_id, full_name);
create index providers_business_active_idx
  on public.providers (business_id, is_active, availability);
create index services_business_active_idx
  on public.services (business_id, is_active);
create index bookings_business_schedule_idx
  on public.bookings (business_id, scheduled_at desc);
create index bookings_business_status_idx
  on public.bookings (business_id, status, scheduled_at desc);
create index bookings_business_customer_idx
  on public.bookings (business_id, customer_id, scheduled_at desc);
create index bookings_business_provider_idx
  on public.bookings (business_id, provider_id, scheduled_at desc);
create index booking_history_business_booking_idx
  on public.booking_status_history (business_id, booking_id, created_at);
create index booking_notes_business_booking_idx
  on public.booking_notes (business_id, booking_id, created_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.is_business_member(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.business_members as member
    where member.business_id = p_business_id
      and member.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_business_role(
  p_business_id uuid,
  p_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.business_members as member
    where member.business_id = p_business_id
      and member.user_id = (select auth.uid())
      and member.role = any (p_roles)
  );
$$;

create or replace function public.create_business(
  p_name text,
  p_slug text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_business_id uuid;
  v_slug text := lower(btrim(coalesce(p_slug, '')));
begin
  if v_user_id is null then
    raise exception 'Authentication is required to create a business.'
      using errcode = '28000';
  end if;

  if char_length(btrim(coalesce(p_name, ''))) not between 2 and 120 then
    raise exception 'Business name must be between 2 and 120 characters.'
      using errcode = '22023';
  end if;

  if v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Business slug must contain lowercase letters, numbers, and single hyphens.'
      using errcode = '22023';
  end if;

  insert into public.businesses (name, slug, created_by)
  values (btrim(p_name), v_slug, v_user_id)
  returning id into v_business_id;

  insert into public.business_members (business_id, user_id, role)
  values (v_business_id, v_user_id, 'owner');

  return v_business_id;
end;
$$;

create or replace function public.enforce_booking_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = new.status then
    return new;
  end if;

  if not (
    (old.status = 'pending' and new.status in ('confirmed', 'cancelled', 'rejected'))
    or (old.status = 'confirmed' and new.status in ('assigned', 'cancelled', 'rejected'))
    or (old.status = 'assigned' and new.status in ('accepted', 'cancelled', 'rejected'))
    or (old.status = 'accepted' and new.status in ('in_progress', 'cancelled'))
    or (old.status = 'in_progress' and new.status in ('completed', 'cancelled'))
    or (old.status = 'completed' and new.status = 'refunded')
  ) then
    raise exception 'Invalid booking status transition: % -> %.', old.status, new.status
      using errcode = '22023';
  end if;

  return new;
end;
$$;

create or replace function public.record_booking_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_previous_status text;
begin
  if tg_op = 'UPDATE' then
    v_previous_status := old.status;
  end if;

  insert into public.booking_status_history (
    business_id,
    booking_id,
    previous_status,
    new_status,
    changed_by
  )
  values (
    new.business_id,
    new.id,
    v_previous_status,
    new.status,
    auth.uid()
  );

  return new;
end;
$$;

create or replace function public.set_booking_actor()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    new.created_by := auth.uid();
  end if;
  return new;
end;
$$;

create or replace function public.set_booking_note_author()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    new.author_id := auth.uid();
  end if;
  return new;
end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists auth_user_profile_created on auth.users;
create trigger auth_user_profile_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists service_categories_set_updated_at on public.service_categories;
create trigger service_categories_set_updated_at
  before update on public.service_categories
  for each row execute function public.set_updated_at();

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists providers_set_updated_at on public.providers;
create trigger providers_set_updated_at
  before update on public.providers
  for each row execute function public.set_updated_at();

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

drop trigger if exists bookings_set_actor on public.bookings;
create trigger bookings_set_actor
  before insert on public.bookings
  for each row execute function public.set_booking_actor();

drop trigger if exists booking_notes_set_author on public.booking_notes;
create trigger booking_notes_set_author
  before insert on public.booking_notes
  for each row execute function public.set_booking_note_author();

drop trigger if exists bookings_enforce_status_transition on public.bookings;
create trigger bookings_enforce_status_transition
  before update of status on public.bookings
  for each row execute function public.enforce_booking_status_transition();

drop trigger if exists bookings_record_initial_status on public.bookings;
create trigger bookings_record_initial_status
  after insert on public.bookings
  for each row execute function public.record_booking_status_change();

drop trigger if exists bookings_record_status_change on public.bookings;
create trigger bookings_record_status_change
  after update of status on public.bookings
  for each row
  when (old.status is distinct from new.status)
  execute function public.record_booking_status_change();

alter table public.businesses enable row level security;
alter table public.profiles enable row level security;
alter table public.business_members enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.customers enable row level security;
alter table public.providers enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.booking_notes enable row level security;

revoke all on public.businesses, public.profiles, public.business_members,
  public.service_categories, public.services, public.customers, public.providers,
  public.bookings, public.booking_status_history, public.booking_notes
  from anon, authenticated;

grant select, update on public.businesses to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.business_members to authenticated;
grant select, insert, update on public.service_categories to authenticated;
grant select, insert, update on public.services to authenticated;
grant select, insert, update on public.customers to authenticated;
grant select, insert, update on public.providers to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select on public.booking_status_history to authenticated;
grant select, insert on public.booking_notes to authenticated;

revoke all on function public.is_business_member(uuid) from public, anon;
revoke all on function public.has_business_role(uuid, text[]) from public, anon;
revoke all on function public.create_business(text, text) from public, anon;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.enforce_booking_status_transition() from public, anon, authenticated;
revoke all on function public.record_booking_status_change() from public, anon, authenticated;
revoke all on function public.set_booking_actor() from public, anon, authenticated;
revoke all on function public.set_booking_note_author() from public, anon, authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
grant execute on function public.is_business_member(uuid) to authenticated;
grant execute on function public.has_business_role(uuid, text[]) to authenticated;
grant execute on function public.create_business(text, text) to authenticated;

drop policy if exists "Members can read their businesses" on public.businesses;
create policy "Members can read their businesses"
  on public.businesses for select to authenticated
  using (public.is_business_member(id));

drop policy if exists "Business owners and admins can update businesses" on public.businesses;
create policy "Business owners and admins can update businesses"
  on public.businesses for update to authenticated
  using (public.has_business_role(id, array['owner', 'admin']))
  with check (public.has_business_role(id, array['owner', 'admin']));

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Members can read memberships in their businesses" on public.business_members;
create policy "Members can read memberships in their businesses"
  on public.business_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or public.has_business_role(business_id, array['owner', 'admin'])
  );

drop policy if exists "Members can read service categories" on public.service_categories;
create policy "Members can read service categories"
  on public.service_categories for select to authenticated
  using (public.is_business_member(business_id));

drop policy if exists "Service managers can create service categories" on public.service_categories;
create policy "Service managers can create service categories"
  on public.service_categories for insert to authenticated
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ));

drop policy if exists "Service managers can update service categories" on public.service_categories;
create policy "Service managers can update service categories"
  on public.service_categories for update to authenticated
  using (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ))
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ));

drop policy if exists "Members can read services" on public.services;
create policy "Members can read services"
  on public.services for select to authenticated
  using (public.is_business_member(business_id));

drop policy if exists "Service managers can create services" on public.services;
create policy "Service managers can create services"
  on public.services for insert to authenticated
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ));

drop policy if exists "Service managers can update services" on public.services;
create policy "Service managers can update services"
  on public.services for update to authenticated
  using (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ))
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'operations_manager', 'provider_manager']
  ));

drop policy if exists "Members can read customers" on public.customers;
create policy "Members can read customers"
  on public.customers for select to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'dispatch_manager',
      'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Customer managers can create customers" on public.customers;
create policy "Customer managers can create customers"
  on public.customers for insert to authenticated
  with check (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Customer managers can update customers" on public.customers;
create policy "Customer managers can update customers"
  on public.customers for update to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager', 'support_agent'
    ]
  ))
  with check (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Members can read providers" on public.providers;
create policy "Members can read providers"
  on public.providers for select to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'dispatch_manager', 'provider_manager'
    ]
  ));

drop policy if exists "Provider managers can create providers" on public.providers;
create policy "Provider managers can create providers"
  on public.providers for insert to authenticated
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'provider_manager']
  ));

drop policy if exists "Provider managers can update providers" on public.providers;
create policy "Provider managers can update providers"
  on public.providers for update to authenticated
  using (public.has_business_role(
    business_id, array['owner', 'admin', 'provider_manager']
  ))
  with check (public.has_business_role(
    business_id, array['owner', 'admin', 'provider_manager']
  ));

drop policy if exists "Members can read bookings" on public.bookings;
create policy "Members can read bookings"
  on public.bookings for select to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'finance_manager', 'dispatch_manager',
      'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Operations staff can create bookings" on public.bookings;
create policy "Operations staff can create bookings"
  on public.bookings for insert to authenticated
  with check (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager',
      'support_agent', 'dispatch_manager'
    ]
  ));

drop policy if exists "Operations staff can update bookings" on public.bookings;
create policy "Operations staff can update bookings"
  on public.bookings for update to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager',
      'support_agent', 'dispatch_manager'
    ]
  ))
  with check (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager',
      'support_agent', 'dispatch_manager'
    ]
  ));

drop policy if exists "Members can read booking status history" on public.booking_status_history;
create policy "Members can read booking status history"
  on public.booking_status_history for select to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'finance_manager', 'dispatch_manager',
      'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Members can read booking notes" on public.booking_notes;
create policy "Members can read booking notes"
  on public.booking_notes for select to authenticated
  using (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'dispatch_manager',
      'support_manager', 'support_agent'
    ]
  ));

drop policy if exists "Operations staff can add booking notes" on public.booking_notes;
create policy "Operations staff can add booking notes"
  on public.booking_notes for insert to authenticated
  with check (public.has_business_role(
    business_id, array[
      'owner', 'admin', 'operations_manager', 'support_manager', 'support_agent'
    ]
  ));
