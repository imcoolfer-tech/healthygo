
const allowedOrigin =
  "https://imcoolfer-tech.github.io";

export default async (request) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (request.headers.get("origin") !== allowedOrigin) {
    return Response.json(
      { error: "Origin tidak diizinkan." },
      { status: 403 }
    );
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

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

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("API key tidak ditemukan.");
    }

    const aiResponse = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: `
            Kamu adalah Healthy, asisten informasi kesehatan.

            Gunakan bahasa Indonesia yang mudah dipahami.
            Jawab dengan ramah, jelas, dan berdasarkan
            informasi kesehatan yang dapat dipercaya.

            Jangan memberikan diagnosis pasti,
            resep obat, atau menggantikan tenaga medis.

            Jangan meminta informasi pribadi yang tidak diperlukan.
            Jika ada keadaan darurat, sarankan mencari
            pertolongan medis segera.
          `,
          input: message
        })
      }
    );

    const data = await aiResponse.json();

    if (!aiResponse.ok) {
      console.error("OpenAI API error:", data.error);

      return Response.json(
        { error: "AI gagal memproses pesan." },
        { status: 502, headers }
      );
    }

    const reply = data.output
      ?.flatMap(item => item.content || [])
      ?.filter(item => item.type === "output_text")
      ?.map(item => item.text)
      ?.join("\n");

    if (!reply) {
      throw new Error("Jawaban AI kosong.");
    }

    return Response.json({ reply }, { headers });

  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500, headers }
    );
  }
};
