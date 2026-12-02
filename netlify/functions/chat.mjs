
const ALLOWED_ORIGIN = "https://imcoolfer-tech.github.io";

function getCorsHeaders(origin) {
    const headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400"
    };

    if (origin === ALLOWED_ORIGIN) {
        headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
    }

    return headers;
}

export default async (request) => {
    const origin = request.headers.get("origin");
    const headers = getCorsHeaders(origin);

    // Handle browser preflight request
    if (request.method === "OPTIONS") {
        if (origin !== ALLOWED_ORIGIN) {
            return new Response(null, {
                status: 403,
                headers
            });
        }

        return new Response(null, {
            status: 204,
            headers
        });
    }

    // Check website origin
    if (origin !== ALLOWED_ORIGIN) {
        return Response.json(
            { error: "Origin tidak diizinkan." },
            { status: 403, headers }
        );
    }

    // Only accept POST
    if (request.method !== "POST") {
        return Response.json(
            { error: "Method tidak diizinkan." },
            { status: 405, headers }
        );
    }

    try {
        const { message } = await request.json();

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.length > 2000
        ) {
            return Response.json(
                { error: "Pesan tidak valid." },
                { status: 400, headers }
            );
        }

        // Groq API Key
        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            throw new Error("GROQ_API_KEY tidak ditemukan.");
        }

        // Send request to Groq
        const aiResponse = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },

                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",

                    messages: [
                        {
                            role: "system",
                            content: `
                                Kamu adalah Healthy AI,
                                asisten informasi kesehatan.

                                Gunakan bahasa Indonesia yang mudah dipahami.
                                Jawab dengan ramah, jelas, dan informatif.

                                Berikan informasi berdasarkan pengetahuan
                                kesehatan yang dapat dipercaya.

                                Jangan memberikan diagnosis pasti
                                atau menggantikan tenaga medis.

                                Jangan meminta informasi pribadi
                                yang tidak diperlukan.

                                Jika pengguna mengalami keadaan darurat,
                                sarankan mencari pertolongan medis segera.
                            `
                        },
                        {
                            role: "user",
                            content: message.trim()
                        }
                    ],

                    temperature: 0.7,
                    max_tokens: 1024
                })
            }
        );

        const data = await aiResponse.json();

        if (!aiResponse.ok) {
            console.error("Groq API Error:", data);

            return Response.json(
                { error: "Groq gagal memproses pesan." },
                { status: 502, headers }
            );
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
            throw new Error("Jawaban AI kosong.");
        }

        return Response.json(
            { reply },
            { headers }
        );

    } catch (error) {
        console.error("Backend Error:", error);

        return Response.json(
            { error: "Terjadi kesalahan pada server." },
            { status: 500, headers }
        );
    }
};
