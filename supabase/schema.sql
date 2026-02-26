-- Anderwork Supabase Schema

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Users Table
create table public.users (
    id uuid references auth.users on delete cascade not null primary key,
    email text unique not null,
    subscription_status text check (subscription_status in ('free', 'active', 'inactive')) default 'free',
    subscription_expiry timestamptz,
    voice_mode_enabled boolean default true,
    tone_preference text check (tone_preference in ('encouraging', 'calm', 'direct')) default 'calm',
    productivity_style text check (productivity_style in ('steady', 'fast-paced', 'flexible')) default 'steady',
    day_start_time text default '08:00',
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

create policy "Users can update their own profile"
on public.users for update
using (auth.uid() = id);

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
