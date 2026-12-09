import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { aiSourceFromReferer } from "@/lib/ai-source";
import { allow, clientIp } from "@/lib/rate-limit";
import { authEnabled, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/config";

// Request limits for each visitor address. They are generous on purpose: a
// whole office can share one address, and a 10-question round makes about
// 20 requests. They only stop floods.
//   - anything that sends data (answers, reports, forms): 300 a minute
//   - the sign-in page's form, which sends emails: 30 every 10 minutes
function overLimit(request: NextRequest): boolean {
  if (request.method !== "POST") return false;
  const ip = clientIp(request.headers);
  if (!ip) return false;
  if (!allow(`post:${ip}`, 300, 60_000)) return true;
  return request.nextUrl.pathname === "/signin" && !allow(`signin:${ip}`, 30, 10 * 60_000);
}

// Keeps the player's sign-in fresh: on each page request it refreshes the
// session token if needed and writes the new cookie back.
export async function middleware(request: NextRequest) {
  if (overLimit(request)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429, headers: { "Retry-After": "60" } });
  }
  let response = NextResponse.next({ request });
  if (!authEnabled) return rememberSource(request, response);

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  await supabase.auth.getClaims();
  return rememberSource(request, response);
}

// Keeps the first ?utm_source= of a visit (e.g. "website" or "linkedin")
// for 30 days, so the sign-in page can record where a new player came from
// even after they've clicked around. A visitor sent by an AI assistant has
// no utm_source, so the assistant's name (e.g. "ai-chatgpt") is kept instead.
function rememberSource(request: NextRequest, response: NextResponse) {
  const utm = request.nextUrl.searchParams.get("utm_source")?.replace(/[^\w.-]/g, "").slice(0, 40);
  const source = utm || aiSourceFromReferer(request.headers.get("referer"));
  if (source && !request.cookies.has("ob_src")) {
    response.cookies.set("ob_src", source, {
      maxAge: 60 * 60 * 24 * 30,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}

export const config = {
  // Skip static files and images.
  matcher: ["/((?!_next/static|_next/image|fonts/|icon.png|apple-icon.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)"],
};
