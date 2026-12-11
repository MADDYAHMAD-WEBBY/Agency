import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge WAF (Web Application Firewall) Proxy for Next.js 16
 *
 * 1. Blocks Known Malicious Scanner User-Agents
 * 2. Blocks Probe Attempts for Sensitive Files & WordPress/PHP Exploits
 * 3. Blocks SQLi, XSS, and Path Traversal Payloads (with safe URI decoding)
 *
 * Note: Static security response headers (HSTS, CSP, X-Frame-Options, etc.)
 * are enforced globally in next.config.ts to avoid header duplication.
 */

// 1. Sensitive Root Paths & WordPress/PHP Vulnerability Probes
const BLOCKED_PATHS_REGEX =
  /^\/(\.env|\.git|\.htaccess|\.aws|\.docker|wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|admin|eval|cgi-bin|autodiscover|server-status)(\/|$)/i;

// 2. Dangerous File Extensions Anywhere in Path
const BLOCKED_EXTENSIONS_REGEX = /\.(?:php|bak|sql|config|ini|log|swp)$/i;

// 3. Dangerous Injection Patterns (SQLi, XSS, Path Traversal)
const DANGEROUS_PAYLOADS_REGEX =
  /(union\s+select|select\s+.*\s+from|insert\s+into|delete\s+from|drop\s+table|information_schema|<script\b|javascript:|onerror\s*=|onload\s*=|document\.cookie|\.\.\/|\.\.\\|%00)/i;

// 4. Malicious Security Scanners & Attack User-Agents
const BAD_BOTS_REGEX =
  /(sqlmap|nikto|acunetix|dirbuster|nmap|masscan|zgrab|nessus|openvas|havij|w3af)/i;

function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const userAgent = request.headers.get("user-agent") || "";

  // A. Block Malicious Scanner User-Agents
  if (BAD_BOTS_REGEX.test(userAgent)) {
    return new NextResponse("Forbidden: Automated vulnerability scanner blocked", {
      status: 403,
      headers: { "Content-Type": "text/plain" },
    });
  }

  // B. Safely Decode Path & Query String (reject malformed encodings with 400 instead of crashing)
  const decodedPathname = safeDecode(pathname);
  const decodedSearch = safeDecode(search);
  if (decodedPathname === null || decodedSearch === null) {
    return new NextResponse("Bad Request: Malformed URI encoding", {
      status: 400,
      headers: { "Content-Type": "text/plain" },
    });
  }

  // C. Block Probe Attempts for Sensitive Files & WordPress/PHP Exploits
  if (
    BLOCKED_PATHS_REGEX.test(decodedPathname) ||
    BLOCKED_EXTENSIONS_REGEX.test(decodedPathname)
  ) {
    return new NextResponse("Forbidden: Access Denied", {
      status: 403,
      headers: { "Content-Type": "text/plain" },
    });
  }

  // D. Block SQLi, XSS, and Path Traversal Payloads in Path or Query Parameters
  if (
    DANGEROUS_PAYLOADS_REGEX.test(decodedSearch) ||
    DANGEROUS_PAYLOADS_REGEX.test(decodedPathname)
  ) {
    return new NextResponse("Bad Request: Malicious Request Signature Detected", {
      status: 400,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.next();
}

// Apply WAF Proxy to all routes except static assets & _next internal files
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|images/|fonts/|logos/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2|mp4)$).*)",
  ],
};
