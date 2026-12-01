import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const proxy = auth((request) => {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/login" || pathname === "/register") {
    if (request.auth?.user.id) return NextResponse.redirect(new URL("/dashboard", request.url));
    return;
  }

  if (!request.auth?.user.id) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(login);
  }

  if ((pathname === "/admin" || pathname.startsWith("/admin/")) && request.auth.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
});

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*", "/favourites/:path*", "/sell-car", "/login", "/register"] };
