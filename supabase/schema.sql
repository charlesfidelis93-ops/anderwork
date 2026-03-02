-- Anderwork Supabase Schema

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Users Table
create table public.users (
    id uuid references auth.users on delete cascade not null primary key,
    email text unique not null,
    subscription_status text check (subscription_status in ('free', 'starter', 'premium', 'active', 'inactive')) default 'free',
    subscription_expiry timestamptz,
    voice_mode_enabled boolean default true,
    tone_preference text check (tone_preference in ('encouraging', 'calm', 'direct')) default 'calm',
    productivity_style text check (productivity_style in ('steady', 'fast-paced', 'flexible')) default 'steady',
    day_start_time text default '08:00',
    voice_sample_path text,
    use_cloned_voice boolean default false,
    onboarding_completed boolean default false,
    created_at timestamptz default now()
);

-- Tasks Table
create table public.tasks (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.users(id) on delete cascade not null,
    title text not null,
    description text,
    scheduled_time timestamptz not null,
    is_completed boolean default false,
    reminder_sent boolean default false,
    created_at timestamptz default now()
);

-- Indices
create index tasks_user_id_idx on public.tasks(user_id);
create index tasks_scheduled_time_idx on public.tasks(scheduled_time);

-- RLS Policies
alter table public.users enable row level security;
alter table public.tasks enable row level security;

-- Users policies
create policy "Users can view their own profile"
on public.users for select
using (auth.uid() = id);

-- Loophole Fix: Prevent users from self-upgrading subscription_status
create policy "Users can update their own preferences"
on public.users for update
using (auth.uid() = id)
with check (
  -- Ensure sensitive columns are NOT being updated by the user directly
  -- In Supabase, 'with check' or triggers are usually better for column-level security.
  -- Here we use a trigger for better reliability across all update methods.
  true
);

-- Tasks policies
create policy "Users can view their own tasks"
on public.tasks for select
using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
on public.tasks for insert
with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
on public.tasks for update
using (auth.uid() = user_id);

create policy "Users can delete their own tasks"
on public.tasks for delete
using (auth.uid() = user_id);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.users (id, email)
    values (new.id, new.email);
    return new;
end;
$$ language plpgsql security definer;

-- Trigger on auth.users signup
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- Limit Enforcement Logic
create or replace function public.enforce_task_limits()
returns trigger as $$
declare
    task_count int;
    sub_status text;
    sub_expiry timestamptz;
begin
    -- Get current task count (for today)
    select count(*) into task_count 
    from public.tasks 
    where user_id = new.user_id 
    and (scheduled_time::date) = current_date;

    -- Get user subscription and expiry
    select subscription_status, subscription_expiry 
    into sub_status, sub_expiry
    from public.users 
    where id = new.user_id;

    -- Loophole Fix: If subscription is expired, treat as 'free'
    if sub_expiry is not null and sub_expiry < now() then
        sub_status := 'free';
    end if;

    if sub_status = 'free' and task_count >= 1 then
        raise exception 'Daily limit reached (1 task). Please upgrade for more focus.';
    elsif sub_status = 'starter' and task_count >= 10 then
        raise exception 'Daily limit reached (10 tasks). Please upgrade to Premium.';
    elsif sub_status = 'premium' and task_count >= 100 then
        raise exception 'Daily limit reached (100 tasks). Please contact support for high-volume use.';
    end if;

    return new;
end;
$$ language plpgsql;

create trigger tr_enforce_task_limits
    before insert on public.tasks
    for each row execute procedure public.enforce_task_limits();

-- Early Completion Prevention
create or replace function public.prevent_early_completion()
returns trigger as $$
begin
    if new.is_completed = true and old.is_completed = false and new.scheduled_time > now() then
        raise exception 'Focus on the present. You can complete this once its time arrives.';
    end if;
    return new;
end;
$$ language plpgsql;

create trigger tr_prevent_early_completion
    before update on public.tasks
    for each row execute procedure public.prevent_early_completion();

-- Loophole Fix: Prevent users from self-upgrading preferences
create or replace function public.prevent_self_upgrade()
returns trigger as $$
begin
    if (new.subscription_status != old.subscription_status or 
        new.subscription_expiry != old.subscription_expiry or
        new.email != old.email or
        new.id != old.id) then
        
        -- Allow if done by service_role (Supabase internal) or authenticated via webhook route (context-dependent)
        -- For simplicity and robustness, we check if the user is attempting to change them via standard RLS-bound update.
        -- In a real production setup, we'd use 'SECURITY DEFINER' functions or checking the current_setting('role').
        if (current_setting('role') = 'authenticated') then
            raise exception 'Unauthorized to update sensitive billing columns directly.';
        end if;
    end if;
    return new;
end;
$$ language plpgsql;

create trigger tr_prevent_self_upgrade
    before update on public.users
    for each row execute procedure public.prevent_self_upgrade();

-- Storage RLS for voice-samples bucket
-- Note: This assumes the 'voice-samples' bucket exists.
-- These must be run in the Supabase SQL editor or via a migration.

-- Policy: Only Premium users can upload
create policy "Premium users can upload samples"
on storage.objects for insert
with check (
  bucket_id = 'voice-samples' AND
  (select subscription_status from public.users where id = auth.uid()) = 'premium'
);

-- Policy: Users can only see their own samples
create policy "Users can view their own samples"
on storage.objects for select
using (
  bucket_id = 'voice-samples' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can delete their own samples
create policy "Users can delete their own samples"
on storage.objects for delete
using (
  bucket_id = 'voice-samples' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
