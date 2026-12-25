import type { NextConfig } from "next";
import { BACKEND_URL } from "./src/constants";

const nextConfig: NextConfig = {
  // the browser only talks to next.js, which passes api calls to the backend
  rewrites: async () => [{ source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` }],
  redirects: async () => [{ source: "/", destination: "/documents", permanent: false }],
  // next.js cuts off larger uploads, the backend allows images of 25 MB
  experimental: { proxyClientMaxBodySize: "30mb" },
};

export default nextConfig;
