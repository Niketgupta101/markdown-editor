import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  // the browser only talks to next.js, which passes api calls to the backend
  rewrites: async () => [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }],
};

export default nextConfig;
