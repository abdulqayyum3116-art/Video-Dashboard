import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const isLogin = request.nextUrl.pathname === "/login";

  if (!user && !isLogin) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/login";
    return NextResponse.redirect(nextUrl);
  }
  if (user && isLogin) {
    const nextUrl = request.nextUrl.clone();
    nextUrl.pathname = "/dashboard";
    return NextResponse.redirect(nextUrl);
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
