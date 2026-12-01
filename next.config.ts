import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 75 ist der Standard; 90 nutzen große Hero-Fotos (siehe HomeHero).
    qualities: [75, 90],
  },
  experimental: {
    // Der Proxy (src/proxy.ts) puffert Anfragen an /api/admin nur bis zu diesem
    // Limit (Standard 10 MB) – größere Foto-Uploads kämen sonst abgeschnitten an.
    proxyClientMaxBodySize: "30mb",
  },
  // Läuft jetzt als echter Node-Prozess (Plesk/Passenger, siehe server.js).
  // Für den reinen statischen Export (kein Node-Hosting) stattdessen
  // output: "export" + trailingSlash: true setzen und `out/` deployen.
};

export default nextConfig;
