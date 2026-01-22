import { createClient } from '@supabase/supabase-js';
import { Restaurant } from '@/types/restaurant';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getNearbyRestaurants(
    lat: number,
    lng: number,
    category?: string,
    radiusMeters: number = 5000
): Promise<Restaurant[]> {
    try {
        const { data, error } = await supabase.rpc('nearby_restaurants', {
            lat,
            lng,
            category_filter: category,
            radius_meters: radiusMeters,
        });

        if (error) throw error;
        return data as Restaurant[];
    } catch (error) {
        console.error('Error fetching restaurants:', error);
        return [];
    }
}

export async function getRestaurantById(id: string): Promise<Restaurant | null> {
    try {
        const { data, error } = await supabase
            .from('restaurants')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data as Restaurant;
    } catch (error) {
        console.error(`Error fetching restaurant ${id}:`, error);
        return null;
    }
}

export async function getFeed() {
    try {
        const { data, error } = await supabase
            .from('reviews')
            .select('*, profiles(username, full_name), restaurants(name)')
            .eq('status', 'processed')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching feed:', error);
        return [];
    }
}
