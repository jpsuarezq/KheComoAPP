class Restaurant {
  final String id;
  final String? ownerId;
  final String name;
  final String category;
  final double? latitude;
  final double? longitude;
  final String? address;
  final int? priceRange;
  final Map<String, dynamic>? socialLinks;
  final String? menuDigitalUrl;
  final double avgRating;
  final bool isPremium;
  final DateTime createdAt;

  Restaurant({
    required this.id,
    this.ownerId,
    required this.name,
    required this.category,
    this.latitude,
    this.longitude,
    this.address,
    this.priceRange,
    this.socialLinks,
    this.menuDigitalUrl,
    this.avgRating = 0,
    this.isPremium = false,
    required this.createdAt,
  });

  factory Restaurant.fromJson(Map<String, dynamic> json) {
    return Restaurant(
      id: json['id'],
      ownerId: json['owner_id'],
      name: json['name'],
      category: json['category'],
      latitude: (json['latitude'] as num?)?.toDouble(),
      longitude: (json['longitude'] as num?)?.toDouble(),
      address: json['address'],
      priceRange: json['price_range'],
      socialLinks: json['social_links'],
      menuDigitalUrl: json['menu_digital_url'],
      avgRating: (json['avg_rating'] as num?)?.toDouble() ?? 0,
      isPremium: json['is_premium'] ?? false,
      createdAt: DateTime.parse(json['created_at']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'owner_id': ownerId,
      'name': name,
      'category': category,
      'address': address,
      'price_range': priceRange,
      'social_links': socialLinks,
      'menu_digital_url': menuDigitalUrl,
      'avg_rating': avgRating,
      'is_premium': isPremium,
      'created_at': createdAt.toIso8601String(),
    };
  }
}
