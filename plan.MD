# ARCHITECTURE PLAN: KheComo Platform

## 1. Visión General
**KheComo** es una plataforma híbrida (**Web/Mobile**) de reseñas gastronómicas dinámicas.  
Utiliza **IA** para procesar reseñas (texto/voz) y un sistema de **gamificación (Tragacoins)**.

---

## 2. Stack Tecnológico Recomendado
Para maximizar la eficiencia y cumplir con el despliegue en Web, iOS y Android:

- **Frontend (Web):** Next.js 14+ (App Router) con Tailwind CSS.
- **Mobile (iOS/Android):** Flutter.  
  *Razón:* Permite compartir lógica de negocio y diseño de alta fidelidad con un solo codebase para ambas tiendas, integrándose bien con servicios de IA.
- **Backend/Auth:** Supabase (PostgreSQL + Auth + Storage + Edge Functions).  
  *Razón:* Maneja tiempo real para reservas y autenticación robusta lista para usar.
- **IA:** OpenAI Whisper API (Voz a Texto) + GPT-4o (Análisis de sentimiento y categorización).
- **Despliegue:** Vercel (Web) y Codemagic (Mobile).

---

## 3. Esquema de Base de Datos (SQL)

```sql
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
  restaurant_id UUID REFERENCES restaurants(id),
  name TEXT,
  price DECIMAL(10,2),
  description TEXT,
  image_url TEXT
);

-- 4. Reseñas con IA
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),https://antigravity.google/g1-upgrade
  user_id UUID REFERENCES profiles(id),
  restaurant_id UUID REFERENCES restaurants(id),
  content TEXT, -- Transcripción de IA si fue voz
  audio_url TEXT, -- Link al storage si fue voz
  images TEXT[],
  rating_service INTEGER,
  rating_food INTEGER,
  rating_drinks INTEGER,
  rating_spot INTEGER,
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
  status TEXT DEFAULT 'pending'
);

-- Índices para búsqueda rápida por ubicación y categoría
CREATE INDEX idx_restaurant_geo ON restaurants USING GIST (location);
CREATE INDEX idx_restaurant_category ON restaurants (category);
-- 
```

## 4. Estructura de Carpetas (Monorepo)

/khecomo-root
├── /apps
│   ├── /web (Next.js + Tailwind)
│   │   ├── /src
│   │   │   ├── /app (Routes: /dashboard, /explore, /restaurant/[id])
│   │   │   ├── /components (UI Kit, Charts, ReviewCards)
│   │   │   └── /services (Supabase Client, AI Parser)
│   └── /mobile (Flutter)
│       ├── /lib
│       │   ├── /models
│       │   ├── /screens (Home, Map, AIReview, Profile)
│       │   ├── /widgets
│       │   └── /bloc_or_riverpod (State Management)
├── /supabase
│   ├── /functions (Edge Functions for AI: Whisper + GPT-4 processing)
│   └── migrations/
└── README.md


## 5. Lógica de Negocio e Integración de IA
Flujo de Reseña (Voz a Calificación)

- El usuario graba audio en la App/Web.
- El archivo se sube a Supabase Storage.
- Se dispara una Edge Function que envía el audio a OpenAI Whisper.
- El texto resultante se envía a GPT-4o con el prompt: "Extrae calificaciones de 1-5 para: Servicio, Comida, Bebida y Lugar basado en este texto"
- Se guardan los resultados en la tabla reviews y se actualiza el balance de Tragacoins.

Dashboard del Restaurante
- Visualización de métricas mediante Chart.js (Web) o FL Chart (Mobile).
- Sección de Advisor: Chat directo vía WhatsApp API o sistema interno de tickets para marketing semanal.

Algoritmo de Selección "Top 100"

Filtro dinámico combinando PostGIS (distancia < radio_km) + rating + category.

## 6. Configuración de Repositorio (GitHub)

Branches: main (producción), develop (integración), feature/* (nuevas funcionalidades).

CI/CD: GitHub Actions para correr tests de Flutter y linter de Next.js.
Deploy automático a Vercel al hacer merge a main.

