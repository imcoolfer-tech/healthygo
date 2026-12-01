
export default async (request) => {
  return Response.json({
    backend: "online",
    apiKeyConfigured: Boolean(
      process.env.OPENAI_API_KEY
    )
  });
};
