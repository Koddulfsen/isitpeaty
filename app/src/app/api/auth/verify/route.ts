import { verifyMagicLink, signToken, COOKIE_NAME_EXPORT } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/?auth=invalid", req.url));
  }

  const email = await verifyMagicLink(token);

  if (!email) {
    return NextResponse.redirect(new URL("/?auth=expired", req.url));
  }

  const jwt = signToken(email);
  const response = NextResponse.redirect(new URL("/?auth=success", req.url));

  response.cookies.set(COOKIE_NAME_EXPORT, jwt, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    path: "/",
  });

  return response;
}
