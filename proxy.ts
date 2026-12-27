import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // `getClaims` verifies the JWT rather than trusting a cookie-backed
  // session object. The proxy is only an early navigation guard; database
  // policies must still enforce ownership at the data layer.
  const { data: claims } = await supabase.auth.getClaims();

  const protectedRoutes = [
    "/dashboard",
    "/assessment",
    "/progress",
    "/practice",
    "/learn",
    "/mentor",
    "/train",
    "/companies",
    "/onboarding",
  ];

  const isProtectedRoute = protectedRoutes.some(
    (route) =>
      request.nextUrl.pathname === route ||
      request.nextUrl.pathname.startsWith(`${route}/`)
  );

  if (isProtectedRoute && !claims?.claims.sub) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";
    loginUrl.searchParams.set(
      "redirect",
      request.nextUrl.pathname
    );

    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/assessment/:path*",
    "/progress/:path*",
    "/practice/:path*",
    "/learn/:path*",
    "/mentor/:path*",
    "/train/:path*",
    "/companies/:path*",
    "/onboarding/:path*",
  ],
};
