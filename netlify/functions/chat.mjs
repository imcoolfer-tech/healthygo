
export default async (request) => {
  return new Response(
    JSON.stringify({
      message: "Healthy.go backend berhasil dijalankan!"
    }),
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  );
};
