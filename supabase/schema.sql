-- Accelerate Learning: registrations of interest
-- Run once in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submission_key uuid not null unique,          -- prevents duplicate submissions

  programme_id text not null check (programme_id in ('gcse-maths','alevel-maths','alevel-chemistry')),
  programme_title text not null,
  price_per_week integer, -- null when the programme has no published price

  parent_name text not null,
  parent_email text not null,
  parent_phone text not null,
  contact_method text not null check (contact_method in ('Email','Telephone')),

  student_name text not null,
  year_group text not null,
  working_grade text not null,
  exam_board text not null,
  school text not null default '',

  support_areas text[] not null default '{}',
  comments text not null default '',
  preferred_days text[] not null default '{}',
  preferred_times text[] not null default '{}',
  interest_level text not null,

  consent_on_behalf boolean not null,
  consent_privacy boolean not null,
  consent_marketing boolean not null default false,
  consent_recorded_at timestamptz not null,
  privacy_policy_url text,

  status text not null default 'New enquiry' check (status in (
    'New enquiry','Contacted','Baseline assessment required','Assessment completed',
    'Group allocated','Enrolment confirmed','Not proceeding')),

  admin_notified_at timestamptz,
  parent_confirmed_at timestamptz,
  notification_error text,

  -- Reserved for the future weekly subscription (not used yet)
  stripe_customer_id text,
  stripe_subscription_id text
);

create index if not exists registrations_created_idx on public.registrations (created_at desc);
create index if not exists registrations_programme_idx on public.registrations (programme_id);
create index if not exists registrations_status_idx on public.registrations (status);

-- Lock the table down. With RLS on and no policies, the public (anon) key
-- cannot read or write anything. Only the server, using the service-role key,
-- can access registrations.
alter table public.registrations enable row level security;
revoke all on public.registrations from anon, authenticated;
