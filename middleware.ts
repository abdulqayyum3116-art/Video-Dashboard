import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { getSupabaseConfig, hasSupabaseConfig } from "@/lib/supabase/config";

function withNoStoreHeaders(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!hasSupabaseConfig()) {
    return withNoStoreHeaders(response);
  }

  const { url, key } = getSupabaseConfig();

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (headers) {
          Object.entries(headers).forEach(([headerName, value]) => {
            response.headers.set(headerName, value);
          });
        }
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const isLogin = request.nextUrl.pathname === "/login";

  if (!user && !isLogin) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/login";
    return withNoStoreHeaders(NextResponse.redirect(nextUrl));
  }
  if (user && isLogin) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/dashboard";
    return withNoStoreHeaders(NextResponse.redirect(nextUrl));
  }
  return withNoStoreHeaders(response);
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
