import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { record_id, bucket, path } = await req.json()

        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')
        if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not set')

        // 1. Download audio from storage
        const { data: fileData, error: downloadError } = await supabase.storage
            .from(bucket)
            .download(path)

        if (downloadError) throw downloadError

        // 2. Convert to Base64 for Gemini
        const arrayBuffer = await fileData.arrayBuffer()
        const uint8Array = new Uint8Array(arrayBuffer)
        let binary = ''
        for (let i = 0; i < uint8Array.byteLength; i++) {
            binary += String.fromCharCode(uint8Array[i])
        }
        const base64Audio = btoa(binary)

        // 3. Process with Gemini 1.5 Flash (Transcription + Analysis)
        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        {
                            text: `Eres un experto crítico gastronómico para la app "Khé Como?". 
                Escucha el audio y extrae:
                - transcript (transcripción completa)
                - rating (número 1-5)
                - sentiment (positivo, negativo, neutral)
                - summary (máx 100 caracteres)
                - tags (array de strings, ej: "buen ambiente", "caro")
                Responde ÚNICAMENTE en formato JSON válido.` },
                        {
                            inline_data: {
                                mime_type: "audio/mpeg", // Whisper used audio.m4a, Gemini supports many formats
                                data: base64Audio
                            }
                        }
                    ]
                }],
                generationConfig: {
                    response_mime_type: "application/json",
                }
            })
        })

        const geminiResult = await geminiResponse.json()
        const content = JSON.parse(geminiResult.candidates[0].content.parts[0].text)

        // 4. Update review in DB
        const { error: updateError } = await supabase
            .from('reviews')
            .update({
                content: content.transcript,
                rating: content.rating,
                summary: content.summary,
                sentiment: content.sentiment,
                ai_tags: content.tags,
                status: 'processed'
            })
            .eq('id', record_id)

        if (updateError) throw updateError

        return new Response(JSON.stringify({ success: true, analysis: content }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })

    } catch (error) {
        console.error('Error:', error)
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})
