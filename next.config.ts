import type { NextConfig } from "next";

// URL ของ PHP backend (ฝั่ง server เท่านั้น) เช่น http://localhost:8000
// ถ้ายังไม่ตั้งค่า จะไม่ proxy และ frontend ใช้ข้อมูล mock แทน
const phpApiUrl = process.env.PHP_API_URL;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // ส่งต่อ /api/* ไปที่ PHP backend: browser เรียก origin เดียวกันจึงไม่ติด CORS
  async rewrites() {
    if (!phpApiUrl) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${phpApiUrl.replace(/\/$/, "")}/:path*`,
      },
    ];
  },
};

export default nextConfig;
