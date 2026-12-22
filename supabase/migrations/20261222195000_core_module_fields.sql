alter table public.providers
  add column if not exists service text not null default '';

alter table public.providers
  add column if not exists rating numeric(2, 1);

alter table public.bookings
  add column if not exists payment_method text not null default 'Cash';

alter table public.bookings
  add column if not exists payment_status text not null default 'Unpaid';

alter table public.bookings
  add column if not exists call_status text not null default 'Pending';

do $migration$
begin
  alter table public.providers
    add constraint providers_rating_range_check
    check (rating is null or rating between 0 and 5);
exception
  when duplicate_object then null;
end;
$migration$;

do $migration$
begin
  alter table public.bookings
    add constraint bookings_payment_method_check
    check (payment_method in ('Cash', 'UPI', 'Card', 'Bank Transfer', 'Razorpay'));
exception
  when duplicate_object then null;
end;
$migration$;

do $migration$
begin
  alter table public.bookings
    add constraint bookings_payment_status_check
    check (payment_status in ('Paid', 'Unpaid', 'Pending', 'Refunded', 'Failed'));
exception
  when duplicate_object then null;
end;
$migration$;

do $migration$
begin
  alter table public.bookings
    add constraint bookings_call_status_check
    check (call_status in ('Pending', 'Connected', 'Not Connected'));
exception
  when duplicate_object then null;
end;
$migration$;
