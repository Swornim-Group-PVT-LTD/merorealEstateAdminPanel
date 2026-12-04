import { NextResponse } from "next/server";

// This function can be marked `async` if using `await` inside
export async function middleware(request) {
  const authToken = request.cookies.get("token") || null;
  const loggedInUserAccessPaths =
    request.nextUrl.pathname === "/dashboard" ||
    request.nextUrl.pathname.startsWith("/dashboard/");
  const publicPaths = ["/", "/login", "/register"];

  if (!authToken && loggedInUserAccessPaths) {
    return NextResponse.redirect(new URL("/login", request.url));
  } else if (authToken && publicPaths.includes(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return null;
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ["/", "/dashboard/:path*", "/dashboard", "/login", "/register"],
};
