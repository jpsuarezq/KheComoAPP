export interface Restaurant {
    id: string;
    owner_id?: string;
    name: string;
    category: string;
    location?: {
        lat: number;
        lng: number;
    };
    latitude?: number;
    longitude?: number;
    address?: string;
    price_range?: number;
    social_links?: {
        instagram?: string;
        whatsapp?: string;
    };
    menu_digital_url?: string;
    avg_rating: number;
    is_premium: boolean;
    created_at: string;
}
