import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const MAPPINGS = [
    { keywords: ["sushi", "japanese", "osaka", "nikkei", "oriental", "china", "chino", "muralla", "wok", "kenko"], category: "Oriental" },
    { keywords: ["hamburguesa", "burger", "perro", "dog", "pizza", "rapida", "fast", "sandwich", "qbano", "jarris", "pizz", "subway", "lucho", "donde taz", "perikles", "peters", "terrible", "gorila", "económica"], category: "Comida Rápida" },
    { keywords: ["pasta", "italy", "italiana", "toscana", "pizza", "lasagna"], category: "Italiana" },
    { keywords: ["mexico", "taco", "burrito", "fajita", "nana", "mexicana"], category: "Mexicana" },
    { keywords: ["carne", "parrilla", "asado", "steak", "mercagan", "brasa", "rodizio", "anana", "chuleta", "banano", "carbon", "surtipollo", "asadero"], category: "Carnes" },
    { keywords: ["cafe", "bakery", "panaderia", "pantry", "breakfast", "dulce", "cupcake", "reposteria", "waffleria", "repolla"], category: "Café & Panadería" },
    { keywords: ["tipica", "santandereano", "arepa", "tamal", "empanada", "fariñez", "antojos", "tierra"], category: "Comida Típica" },
];

async function categorize() {
    console.log("🔍 Fetching restaurants...");
    const { data: restaurants, error } = await supabase
        .from("restaurants")
        .select("id, name, category");

    if (error) {
        console.error("Error fetching restaurants:", error);
        return;
    }

    console.log(`📊 Found ${restaurants.length} restaurants. Categorizing...`);

    for (const restaurant of restaurants) {
        let newCategory = "Otros";
        const nameLower = restaurant.name.toLowerCase();

        for (const mapping of MAPPINGS) {
            if (mapping.keywords.some(k => nameLower.includes(k))) {
                newCategory = mapping.category;
                break;
            }
        }

        if (newCategory !== "Otros" || ["restaurant", "food", "point_of_interest", "lodging", "establishment", "bar", "store"].includes(restaurant.category.toLowerCase())) {
            const { error: updateError } = await supabase
                .from("restaurants")
                .update({ category: newCategory })
                .eq("id", restaurant.id);

            if (updateError) {
                console.error(`❌ Error updating ${restaurant.name}:`, updateError.message);
            } else {
                console.log(`✅ ${restaurant.name} -> ${newCategory}`);
            }
        }
    }

    console.log("✨ Categorization complete!");
}

categorize();
