/** @type {import('next').NextConfig} */

// Python wheels carry their version in the filename, so they never change at a given URL and can be
// cached for a year. The engine core files (pyodide.asm.wasm, duckdb-eh.wasm, ...) keep the same name
// across upgrades, so they get a one-day cache plus background revalidation: repeat visits skip the
// ~15 MB download, and an upgrade still reaches everyone within a day.
const immutable = "public, max-age=31536000, immutable";
const engine = "public, max-age=86400, stale-while-revalidate=604800";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      { source: "/paths", destination: "/courses", permanent: true },
      { source: "/paths/:tool", destination: "/courses/:tool", permanent: true },
      { source: "/dashboard", destination: "/courses", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/pyodide/:path*", headers: [{ key: "Cache-Control", value: engine }] },
      { source: "/pyodide/:file*.whl", headers: [{ key: "Cache-Control", value: immutable }] },
      { source: "/duckdb/:path*", headers: [{ key: "Cache-Control", value: engine }] },
      { source: "/datasets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
    ];
  },
};
export default nextConfig;
