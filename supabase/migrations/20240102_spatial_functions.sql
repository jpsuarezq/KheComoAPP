-- ============================================
-- Spatial Functions for Restaurant Discovery
-- ============================================

-- Function to find nearby restaurants using PostGIS
CREATE OR REPLACE FUNCTION nearby_restaurants(
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  category_filter TEXT DEFAULT NULL,
  radius_meters DOUBLE PRECISION DEFAULT 5000
)
RETURNS TABLE (
  id UUID,
  owner_id UUID,
  name TEXT,
  category TEXT,
  address TEXT,
  price_range INTEGER,
  social_links JSONB,
  menu_digital_url TEXT,
  avg_rating DECIMAL,
  is_premium BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  distance DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id, r.owner_id, r.name, r.category, r.address, r.price_range, 
    r.social_links, r.menu_digital_url, r.avg_rating, r.is_premium, r.created_at,
    ST_Y(location::geometry) as latitude,
    ST_X(location::geometry) as longitude,
    ST_Distance(
      location,
      ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
    ) as distance
  FROM restaurants r
  WHERE 
    ST_DWithin(
      location,
      ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
      radius_meters
    )
    AND (category_filter IS NULL OR r.category ILIKE '%' || category_filter || '%' OR r.name ILIKE '%' || category_filter || '%')
  ORDER BY 
    is_premium DESC,
    distance ASC,
    avg_rating DESC;
END;
$$ LANGUAGE plpgsql;
