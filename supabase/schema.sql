-- Supabase schema for Wuroud1
-- Enable pgcrypto for gen_random_uuid
create extension if not exists pgcrypto;

-- Products table
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  description text,
  price numeric,
  image_url text,
  product_code text,
  custom_code text,
  sizes jsonb,
  is_active boolean default true,
  created_date timestamptz default now(),
  updated_date timestamptz
);

create index if not exists products_created_date_idx on products (created_date desc);
create index if not exists products_product_code_idx on products (product_code);

-- Pre-orders / Orders table
create table if not exists pre_orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete set null,
  product_name text,
  product_code text,
  custom_code text,
  selected_size text,
  selected_color text,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  pickup_date date,
  pickup_time time,
  status text default 'pending',
  notes text,
  created_date timestamptz default now(),
  updated_date timestamptz
);

create index if not exists pre_orders_created_date_idx on pre_orders (created_date desc);
create index if not exists pre_orders_customer_email_idx on pre_orders (customer_email);
