import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";

dotenv.config();

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function check() {
    const { count: rCount } = await supabase.from("restaurants").select("*", { count: "exact", head: true });
    const { count: rvCount } = await supabase.from("reviews").select("*", { count: "exact", head: true });
    console.log(`Restaurants: ${rCount}`);
    console.log(`Reviews: ${rvCount}`);

    const { data: samples } = await supabase.from("restaurants").select("name, category").limit(10);
    console.log("Samples:", samples);
}

check();
