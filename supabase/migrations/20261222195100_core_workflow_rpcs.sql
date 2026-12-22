alter table public.bookings
  add column if not exists notes text not null default '';

create or replace function public.create_admin_booking(
  p_business_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_customer_city text,
  p_customer_address text,
  p_service_id uuid,
  p_scheduled_at timestamptz,
  p_amount numeric,
  p_payment_method text,
  p_payment_status text,
  p_call_status text,
  p_note text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_customer_id uuid;
  v_booking_id uuid;
begin
  if not public.has_business_role(
    p_business_id,
    array['owner', 'admin', 'operations_manager', 'support_manager', 'support_agent']
  ) then
    raise exception 'You do not have permission to create bookings.'
      using errcode = '42501';
  end if;

  if char_length(btrim(coalesce(p_customer_name, ''))) not between 1 and 160 then
    raise exception 'Customer name is required and must be at most 160 characters.'
      using errcode = '22023';
  end if;

  if p_amount is null or p_amount < 0 then
    raise exception 'Booking amount must be zero or greater.'
      using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.services as service
    where service.id = p_service_id
      and service.business_id = p_business_id
      and service.is_active
  ) then
    raise exception 'Select an active service in this business.'
      using errcode = '22023';
  end if;

  insert into public.customers (
    business_id, full_name, phone, email, city, address
  )
  values (
    p_business_id,
    btrim(p_customer_name),
    nullif(btrim(coalesce(p_customer_phone, '')), ''),
    nullif(btrim(coalesce(p_customer_email, '')), ''),
    nullif(btrim(coalesce(p_customer_city, '')), ''),
    nullif(btrim(coalesce(p_customer_address, '')), '')
  )
  returning id into v_customer_id;

  insert into public.bookings (
    business_id, customer_id, service_id, scheduled_at, amount, status,
    payment_method, payment_status, call_status, notes, created_by
  )
  values (
    p_business_id, v_customer_id, p_service_id, p_scheduled_at, p_amount, 'pending',
    p_payment_method, p_payment_status, p_call_status,
    coalesce(p_note, ''), auth.uid()
  )
  returning id into v_booking_id;

  if nullif(btrim(coalesce(p_note, '')), '') is not null then
    insert into public.booking_notes (business_id, booking_id, body, author_id)
    values (p_business_id, v_booking_id, btrim(p_note), auth.uid());
  end if;

  return v_booking_id;
end;
$function$;

create or replace function public.update_admin_booking(
  p_business_id uuid,
  p_booking_id uuid,
  p_customer_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_customer_city text,
  p_customer_address text,
  p_service_id uuid,
  p_provider_id uuid,
  p_scheduled_at timestamptz,
  p_amount numeric,
  p_payment_method text,
  p_payment_status text,
  p_status text,
  p_note text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_previous_note text;
begin
  if not public.has_business_role(
    p_business_id,
    array['owner', 'admin', 'operations_manager', 'support_manager', 'support_agent']
  ) then
    raise exception 'You do not have permission to edit bookings.'
      using errcode = '42501';
  end if;

  if char_length(btrim(coalesce(p_customer_name, ''))) not between 1 and 160 then
    raise exception 'Customer name is required and must be at most 160 characters.'
      using errcode = '22023';
  end if;

  if p_amount is null or p_amount < 0 then
    raise exception 'Booking amount must be zero or greater.'
      using errcode = '22023';
  end if;

  select booking.notes into v_previous_note
  from public.bookings as booking
  where booking.id = p_booking_id
    and booking.business_id = p_business_id
  for update;

  if not found then
    raise exception 'Booking not found in this business.'
      using errcode = 'P0002';
  end if;

  update public.customers
  set full_name = btrim(p_customer_name),
      phone = nullif(btrim(coalesce(p_customer_phone, '')), ''),
      email = nullif(btrim(coalesce(p_customer_email, '')), ''),
      city = nullif(btrim(coalesce(p_customer_city, '')), ''),
      address = nullif(btrim(coalesce(p_customer_address, '')), '')
  where id = p_customer_id
    and business_id = p_business_id;

  if not found then
    raise exception 'Customer not found in this business.'
      using errcode = 'P0002';
  end if;

  update public.bookings
  set service_id = p_service_id,
      provider_id = p_provider_id,
      scheduled_at = p_scheduled_at,
      amount = p_amount,
      payment_method = p_payment_method,
      payment_status = p_payment_status,
      status = p_status,
      notes = coalesce(p_note, '')
  where id = p_booking_id
    and business_id = p_business_id;

  if not found then
    raise exception 'Booking not found in this business.'
      using errcode = 'P0002';
  end if;

  if coalesce(v_previous_note, '') is distinct from coalesce(p_note, '')
    and nullif(btrim(coalesce(p_note, '')), '') is not null then
    insert into public.booking_notes (business_id, booking_id, body, author_id)
    values (p_business_id, p_booking_id, btrim(p_note), auth.uid());
  end if;
end;
$function$;

create or replace function public.assign_booking_provider(
  p_business_id uuid,
  p_booking_id uuid,
  p_provider_id uuid
)
returns void
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_status text;
begin
  if not public.has_business_role(
    p_business_id,
    array['owner', 'admin', 'operations_manager', 'dispatch_manager']
  ) then
    raise exception 'You do not have permission to assign providers.'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.providers as provider
    where provider.id = p_provider_id
      and provider.business_id = p_business_id
      and provider.is_active
  ) then
    raise exception 'Select an active provider in this business.'
      using errcode = '22023';
  end if;

  select booking.status into v_status
  from public.bookings as booking
  where booking.id = p_booking_id
    and booking.business_id = p_business_id
  for update;

  if not found then
    raise exception 'Booking not found in this business.'
      using errcode = 'P0002';
  end if;

  if v_status = 'pending' then
    update public.bookings
    set status = 'confirmed'
    where id = p_booking_id
      and business_id = p_business_id;
  elsif v_status not in ('confirmed', 'assigned') then
    raise exception 'A provider can only be assigned to pending or confirmed bookings.'
      using errcode = '22023';
  end if;

  update public.bookings
  set provider_id = p_provider_id,
      status = 'assigned'
  where id = p_booking_id
    and business_id = p_business_id;
end;
$function$;

revoke all on function public.create_admin_booking(
  uuid, text, text, text, text, text, uuid, timestamptz, numeric,
  text, text, text, text
) from public, anon;
revoke all on function public.update_admin_booking(
  uuid, uuid, uuid, text, text, text, text, text, uuid, uuid,
  timestamptz, numeric, text, text, text, text
) from public, anon;
revoke all on function public.assign_booking_provider(uuid, uuid, uuid)
  from public, anon;

grant execute on function public.create_admin_booking(
  uuid, text, text, text, text, text, uuid, timestamptz, numeric,
  text, text, text, text
) to authenticated;
grant execute on function public.update_admin_booking(
  uuid, uuid, uuid, text, text, text, text, text, uuid, uuid,
  timestamptz, numeric, text, text, text, text
) to authenticated;
grant execute on function public.assign_booking_provider(uuid, uuid, uuid)
  to authenticated;
