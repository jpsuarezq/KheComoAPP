-- ============================================
-- KheComo Platform - Initial Database Schema
-- Migration: 20240101_initial_schema.sql
-- ============================================

-- Extensiones para Geolocalización
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Usuarios (Perfil extendido de Auth)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT CHECK (role IN ('user', 'restaurant')),
  tragacoins_balance INTEGER DEFAULT 0,
  dietary_preferences TEXT[], -- Alergias: ['gluten-free', 'vegan']
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Restaurantes
CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'hamburguesa', 'sushi', etc.
  location GEOGRAPHY(POINT),
  address TEXT,
  price_range INTEGER CHECK (price_range BETWEEN 1 AND 4), -- $ to $$$$
  social_links JSONB, -- {instagram: '', whatsapp: ''}
  menu_digital_url TEXT,
  avg_rating DECIMAL(3,2) DEFAULT 0,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Items del Menú
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10,2),
  description TEXT,
  image_url TEXT
);

-- 4. Reseñas con IA
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  restaurant_id UUID REFERENCES restaurants(id),
  content TEXT, -- Transcripción de IA si fue voz
  audio_url TEXT, -- Link al storage si fue voz
  images TEXT[],
  rating_service INTEGER CHECK (rating_service BETWEEN 1 AND 5),
  rating_food INTEGER CHECK (rating_food BETWEEN 1 AND 5),
  rating_drinks INTEGER CHECK (rating_drinks BETWEEN 1 AND 5),
  rating_spot INTEGER CHECK (rating_spot BETWEEN 1 AND 5),
  total_score DECIMAL(3,2),
  earned_tragacoins INTEGER DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Suscripciones y Pagos (Marketing Restaurante)
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id),
  plan_type TEXT, -- 'weekly_boost', 'premium_partner'
  status TEXT CHECK (status IN ('active', 'expired', 'pending')),
  amount DECIMAL(10,2),
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  payment_method_id TEXT
);

-- 6. Reservas
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  restaurant_id UUID REFERENCES restaurants(id),
  booking_date TIMESTAMP WITH TIME ZONE,
  guests_count INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled'))
);

-- ============================================
-- Índices para búsqueda rápida
-- ============================================

-- Índice espacial para búsquedas por ubicación
CREATE INDEX idx_restaurant_geo ON restaurants USING GIST (location);

-- Índice para filtrado por categoría
CREATE INDEX idx_restaurant_category ON restaurants (category);

-- Índice para búsqueda de reseñas por restaurante
CREATE INDEX idx_reviews_restaurant ON reviews (restaurant_id);

-- Índice para búsqueda de reseñas por usuario
CREATE INDEX idx_reviews_user ON reviews (user_id);

-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Políticas para restaurants
CREATE POLICY "Restaurants are viewable by everyone"
  ON restaurants FOR SELECT
  USING (true);

CREATE POLICY "Restaurant owners can update their own"
  ON restaurants FOR UPDATE
  USING (auth.uid() = owner_id);

-- Políticas para reviews
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);
