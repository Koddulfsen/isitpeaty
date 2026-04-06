import Stripe from "stripe";
import { signToken, COOKIE_NAME_EXPORT } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const email = session.customer_email || session.customer_details?.email;

    if (!email) {
      return NextResponse.redirect(new URL("/?auth=subscribed", req.url));
    }

    // Sign them in immediately
    const jwt = signToken(email);
    const response = NextResponse.redirect(new URL("/?auth=subscribed", req.url));

    response.cookies.set(COOKIE_NAME_EXPORT, jwt, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.redirect(new URL("/?auth=subscribed", req.url));
  }
}
