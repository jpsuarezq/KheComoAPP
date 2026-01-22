import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/restaurant.dart';
import '../models/review.dart';

class SupabaseService {
  static final client = Supabase.instance.client;

  // Fetch restaurants with optional spatial filtering
  Future<List<Restaurant>> getNearbyRestaurants({
    required double lat,
    required double lng,
    String? category,
    double radiusMeters = 5000,
  }) async {
    try {
      final response = await client.rpc(
        'nearby_restaurants',
        params: {
          'lat': lat,
          'lng': lng,
          'category_filter': category,
          'radius_meters': radiusMeters,
        },
      );

      if (response == null) return [];

      final List<dynamic> data = response as List<dynamic>;
      return data.map((json) => Restaurant.fromJson(json)).toList();
    } catch (e) {
      debugPrint('Error fetching restaurants: $e');
      return [];
    }
  }

  // Fetch a single restaurant by ID
  Future<Restaurant?> getRestaurantById(String id) async {
    try {
      final response = await client
          .from('restaurants')
          .select()
          .eq('id', id)
          .maybeSingle();

      if (response == null) return null;
      return Restaurant.fromJson(response);
    } catch (e) {
      debugPrint('Error fetching restaurant $id: $e');
      return null;
    }
  }

  // Fetch reviews for the social feed
  Future<List<Review>> getFeed() async {
    try {
      final response = await client
          .from('reviews')
          .select('*, profiles(username, full_name), restaurants(name)')
          .eq('status', 'processed')
          .order('created_at', ascending: false);

      final List<dynamic> data = response as List<dynamic>;
      return data.map((json) => Review.fromJson(json)).toList();
    } catch (e) {
      debugPrint('Error fetching feed: $e');
      return [];
    }
  }

  // Fetch current user's profile
  Future<Map<String, dynamic>?> getProfile() async {
    try {
      final userId = client.auth.currentUser?.id;
      if (userId == null) return null;

      return await client
          .from('profiles')
          .select()
          .eq('id', userId)
          .maybeSingle();
    } catch (e) {
      debugPrint('Error fetching profile: $e');
      return null;
    }
  }
}
