-- ============================================
-- Schema Updates for AI Review Engine
-- ============================================

ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS sentiment TEXT,
ADD COLUMN IF NOT EXISTS ai_tags TEXT[],
ADD COLUMN IF NOT EXISTS rating INTEGER,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'processed', 'error'));

-- Create storage bucket for reviews
-- NOTE: This usually needs to be done via Supabase Dashboard or API, 
-- but we can document the intent here.
-- The bucket name should be 'reviews' and path 'audio'
