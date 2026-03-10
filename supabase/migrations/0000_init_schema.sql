-- Setup basic extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Create Enums
CREATE TYPE booking_status AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
CREATE TYPE pet_size AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'GIANT');
CREATE TYPE service_type AS ENUM ('HOSTING', 'VISITING', 'WALKING');

-- Create Users table (extends auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  is_host BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ensure RLS is enabled for users
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create Pets table
CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  breed TEXT,
  size pet_size NOT NULL,
  medical_notes TEXT,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

-- Create Accommodations table
CREATE TABLE public.accommodations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  base_price_per_night NUMERIC(10, 2) NOT NULL,
  accepted_pet_sizes pet_size[] NOT NULL,
  address_street TEXT NOT NULL,
  address_city TEXT NOT NULL,
  address_state TEXT NOT NULL,
  address_zip TEXT NOT NULL,
  location GEOGRAPHY(POINT) NOT NULL,
  primary_photo_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for PostGIS queries 
CREATE INDEX accommodations_location_idx ON public.accommodations USING GIST (location);
ALTER TABLE public.accommodations ENABLE ROW LEVEL SECURITY;

-- Create Accommodation Photos table
CREATE TABLE public.accommodation_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  accommodation_id UUID NOT NULL REFERENCES public.accommodations(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.accommodation_photos ENABLE ROW LEVEL SECURITY;

-- Create Bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  accommodation_id UUID NOT NULL REFERENCES public.accommodations(id) ON DELETE RESTRICT,
  pet_owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  status booking_status DEFAULT 'PENDING' NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  deposit_amount_paid NUMERIC(10, 2) NOT NULL,
  host_notes TEXT,
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create Booking Pets (m:n relation)
CREATE TABLE public.booking_pets (
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE RESTRICT,
  PRIMARY KEY (booking_id, pet_id)
);

ALTER TABLE public.booking_pets ENABLE ROW LEVEL SECURITY;

-- Initial simplified basic RLS policies (allow all authenticated for now just for development phase to avoid being stuck here)
-- WARNING: In production, strict policies based on auth.uid() are mandatory.
CREATE POLICY "Public profiles are viewable by everyone." ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Everyone can view active accommodations" ON public.accommodations FOR SELECT USING (is_active = true);
CREATE POLICY "Hosts can view all their accommodations" ON public.accommodations FOR SELECT USING (auth.uid() = host_id);
CREATE POLICY "Hosts can insert accommodations" ON public.accommodations FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Hosts can update their accommodations" ON public.accommodations FOR UPDATE USING (auth.uid() = host_id);
