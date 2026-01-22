-- ============================================
-- Top 100 Algorithm Implementation
-- ============================================

-- Function to get top restaurants based on rating, distance, and boost
CREATE OR REPLACE FUNCTION get_top_restaurants(
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  radius_meters DOUBLE PRECISION DEFAULT 10000
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  category TEXT,
  avg_rating DECIMAL,
  distance_meters DOUBLE PRECISION,
  ranking_score DOUBLE PRECISION,
  is_boosted BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.name,
    r.category,
    r.avg_rating,
    ST_Distance(r.location, ST_SetSRID(ST_Point(lng, lat), 4326)::geography) AS distance_meters,
    (
      (COALESCE(r.avg_rating, 0) * 7.0) + -- Weight 70% (1-5 scaled to 1-35)
      ((1.0 - LEAST(ST_Distance(r.location, ST_SetSRID(ST_Point(lng, lat), 4326)::geography) / radius_meters, 1.0)) * 20.0) + -- Weight 20%
      (CASE WHEN EXISTS (SELECT 1 FROM subscriptions s WHERE s.restaurant_id = r.id AND s.status = 'active' AND s.plan_type = 'weekly_boost') THEN 10.0 ELSE 0.0 END) -- Weight 10%
    ) AS ranking_score,
    EXISTS (SELECT 1 FROM subscriptions s WHERE s.restaurant_id = r.id AND s.status = 'active' AND s.plan_type = 'weekly_boost') AS is_boosted
  FROM restaurants r
  WHERE ST_DWithin(r.location, ST_SetSRID(ST_Point(lng, lat), 4326)::geography, radius_meters)
  ORDER BY ranking_score DESC
  LIMIT 100;
END;
$$ LANGUAGE plpgsql;
