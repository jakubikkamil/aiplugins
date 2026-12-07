import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Who may show this app inside a frame. Default: nobody (clickjacking protection).
// A preview tool (e.g. the app factory) sets FRAME_ANCESTORS to its own origin.
const frameAncestors = process.env.FRAME_ANCESTORS ?? "'none'";

const csp = [
  "default-src 'self'",
  // Next.js injects inline bootstrap scripts; dev mode additionally needs eval for fast refresh.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "form-action 'self' https://login.microsoftonline.com",
  `frame-ancestors ${frameAncestors}`,
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Any host may reach the dev server (preview proxies use their own hostnames).
  allowedDevOrigins: ["*"],
  serverExternalPackages: ["@electric-sql/pglite"],
  // AGENTS.md is owned by the company standards. Next.js must not append its own blocks, and
  // framework upgrades happen centrally through the template, not per app.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
