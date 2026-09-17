export default function robots() {
  return {
    rules: [
      {
        userAgent: "*", // applies to all bots
        allow: "/",
      },
    ],
    sitemap: `${process.env.BASE_URL}/sitemap.xml`,
  };
}
