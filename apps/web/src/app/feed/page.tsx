'use client';

import { useEffect, useState } from 'react';
import { getFeed } from '@/services/supabase';
import { Star, MessageSquare, AudioLines, Coins } from 'lucide-react';

export default function FeedPage() {
    const [reviews, setReviews] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchFeed() {
            const data = await getFeed();
            setReviews(data);
            setIsLoading(false);
        }
        fetchFeed();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-12">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                    <MessageSquare className="w-8 h-8 text-violet-600" />
                    Comunidad Khé Como?
                </h1>

                {reviews.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                        <p className="text-slate-500 text-lg">Aún no hay reseñas procesadas. ¡Sé el primero en el móvil!</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {reviews.map((review) => (
                            <div key={review.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 transition-all hover:shadow-md">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 font-bold uppercase">
                                            {review.profiles?.full_name?.[0] || review.profiles?.username?.[0] || 'U'}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 leading-tight">
                                                {review.profiles?.full_name || review.profiles?.username || 'Usuario Anónimo'}
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                Reseñó <span className="text-violet-600 font-medium">{review.restaurants?.name}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-lg text-orange-600 font-bold text-sm">
                                        <Star className="w-4 h-4 fill-current" />
                                        {review.rating || 5}
                                    </div>
                                </div>

                                {review.summary && (
                                    <h4 className="text-lg font-semibold text-slate-800 mb-2 italic">
                                        "{review.summary}"
                                    </h4>
                                )}

                                {review.content && (
                                    <p className="text-slate-600 mb-4 line-clamp-3">
                                        {review.content}
                                    </p>
                                )}

                                {review.ai_tags && review.ai_tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {review.ai_tags.map((tag: string) => (
                                            <span key={tag} className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-sm">
                                    <div className="flex items-center gap-4 text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <AudioLines className="w-4 h-4" />
                                            AI Processed
                                        </span>
                                        <span>
                                            {new Date(review.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-orange-600 font-bold">
                                        <Coins className="w-4 h-4" />
                                        +{review.earned_tragacoins} coins
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
