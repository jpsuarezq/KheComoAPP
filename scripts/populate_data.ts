import { Client, PlaceInputType } from "@googlemaps/google-maps-services-js";
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

const googleClient = new Client({});
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const GOOGLE_KEY = process.env.GOOGLE_MAPS_API_KEY!;

const CITIES = [
    { name: "Bucaramanga", lat: 7.1193, lng: -73.1227 },
    { name: "Floridablanca", lat: 7.0621, lng: -73.0858 },
    { name: "Girón", lat: 7.0673, lng: -73.1685 },
];

async function setupSystemUser() {
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    const botUser = users?.users.find(u => u.email === "google_bot@khecomo.com");
    let userId = botUser?.id;

    if (!botUser) {
        const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
            email: "google_bot@khecomo.com",
            password: "password_not_needed_for_admin",
            email_confirm: true,
            user_metadata: { full_name: "Google Import Bot" }
        });

        if (createError) {
            console.error("Error creating bot user:", createError.message);
            return null;
        }
        userId = newUser.user!.id;
    }

    // Ensure profile exists with correct data
    await supabase.from("profiles").upsert({
        id: userId,
        username: "google_bot",
        full_name: "Google Import Bot",
        role: "user"
    });

    return userId;
}

async function populate() {
    console.log("🚀 Starting data population...");
    const systemUserId = await setupSystemUser();
    if (!systemUserId) return;
    const threeMonthsAgo = Math.floor(Date.now() / 1000) - 90 * 24 * 60 * 60;

    for (const city of CITIES) {
        console.log(`\n📍 Searching in ${city.name}...`);

        try {
            const response = await googleClient.placesNearby({
                params: {
                    location: { lat: city.lat, lng: city.lng },
                    radius: 5000,
                    type: "restaurant",
                    key: GOOGLE_KEY,
                },
            });

            for (const place of response.data.results) {
                if (!place.place_id) continue;

                console.log(`   - Fetching details for: ${place.name}`);

                const details = await googleClient.placeDetails({
                    params: {
                        place_id: place.place_id,
                        fields: ["name", "formatted_address", "geometry", "rating", "reviews", "types", "price_level"],
                        key: GOOGLE_KEY,
                    },
                });

                const res = details.data.result;
                if (!res) continue;

                // Check if restaurant already exists
                let { data: restaurant, error: rFetchError } = await supabase
                    .from("restaurants")
                    .select("id")
                    .eq("name", res.name)
                    .maybeSingle();

                if (rFetchError) {
                    console.error(`     ❌ Error checking restaurant ${res.name}:`, rFetchError.message);
                    continue;
                }

                if (!restaurant) {
                    const { data: newRest, error: rError } = await supabase
                        .from("restaurants")
                        .insert({
                            name: res.name,
                            category: res.types?.[0] || "Restaurante",
                            address: res.formatted_address,
                            location: `POINT(${res.geometry?.location.lng} ${res.geometry?.location.lat})`,
                            price_range: res.price_level || 2,
                            avg_rating: res.rating || 0,
                            is_premium: Math.random() > 0.8,
                        })
                        .select()
                        .single();

                    if (rError) {
                        console.error(`     ❌ Error inserting restaurant ${res.name}:`, rError.message);
                        continue;
                    }
                    restaurant = newRest;
                }

                // Insert Reviews
                if (res.reviews && restaurant) {
                    const recentReviews = res.reviews.filter(r => (r as any).time > threeMonthsAgo);
                    console.log(`     ✅ Found ${recentReviews.length} recent reviews.`);

                    for (const review of recentReviews) {
                        const { data: existingReview } = await supabase
                            .from("reviews")
                            .select("id")
                            .eq("restaurant_id", restaurant.id)
                            .eq("content", review.text)
                            .maybeSingle();

                        if (existingReview) continue;

                        const { error: rvError } = await supabase.from("reviews").insert({
                            user_id: systemUserId,
                            restaurant_id: restaurant.id,
                            content: review.text,
                            rating_food: review.rating,
                            rating_service: review.rating,
                            rating_drinks: review.rating,
                            rating_spot: review.rating,
                            total_score: review.rating,
                            status: "processed",
                            created_at: new Date((review as any).time * 1000).toISOString(),
                        });

                        if (rvError) console.error(`     ❌ Error inserting review:`, rvError.message);
                    }
                }
            }
        } catch (e: any) {
            console.error(`   ❌ Error searching in ${city.name}:`, e.message);
        }
    }

    console.log("\n✨ Population complete!");
}

populate();
