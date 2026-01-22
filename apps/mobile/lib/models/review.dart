class Review {
  final String id;
  final String userId;
  final String restaurantId;
  final String? content;
  final String? audioUrl;
  final List<String>? images;
  final String? summary;
  final String? sentiment;
  final List<String>? aiTags;
  final int? rating;
  final double? totalScore;
  final int earnedTragacoins;
  final String status;
  final DateTime createdAt;

  // Joins
  final String? userName;
  final String? restaurantName;

  Review({
    required this.id,
    required this.userId,
    required this.restaurantId,
    this.content,
    this.audioUrl,
    this.images,
    this.summary,
    this.sentiment,
    this.aiTags,
    this.rating,
    this.totalScore,
    required this.earnedTragacoins,
    required this.status,
    required this.createdAt,
    this.userName,
    this.restaurantName,
  });

  factory Review.fromJson(Map<String, dynamic> json) {
    return Review(
      id: json['id'],
      userId: json['user_id'],
      restaurantId: json['restaurant_id'],
      content: json['content'],
      audioUrl: json['audio_url'],
      images: json['images'] != null ? List<String>.from(json['images']) : null,
      summary: json['summary'],
      sentiment: json['sentiment'],
      aiTags: json['ai_tags'] != null
          ? List<String>.from(json['ai_tags'])
          : null,
      rating: json['rating'],
      totalScore: json['total_score'] != null
          ? (json['total_score'] as num).toDouble()
          : null,
      earnedTragacoins: json['earned_tragacoins'] ?? 0,
      status: json['status'] ?? 'pending',
      createdAt: DateTime.parse(json['created_at']),
      userName: json['profiles']?['full_name'] ?? json['profiles']?['username'],
      restaurantName: json['restaurants']?['name'],
    );
  }
}
