import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow dev server access via LAN IP (prevents blocked HMR websocket when using 172.16.x.x URLs)
  allowedDevOrigins: [
    "172.16.0.104",
    "localhost",
  ],
};

export default nextConfig;
