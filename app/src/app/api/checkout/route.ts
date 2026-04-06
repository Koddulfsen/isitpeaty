import Stripe from "stripe";
import { getUserFromCookie } from "@/lib/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const { email: bodyEmail } = await req.json().catch(() => ({ email: null }));

  // Use logged-in email or the one provided
  const cookieHeader = req.headers.get("cookie");
  const user = getUserFromCookie(cookieHeader);
  const email = user?.email || bodyEmail;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: email || undefined,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Is It Peaty? Unlimited",
            description: "Unlimited searches — evaluate anything through Ray Peat's framework",
          },
          unit_amount: 200, // $2.00
          recurring: { interval: "month" },
        },
        quantity: 1,
      },
    ],
    success_url: `${req.headers.get("origin") || "https://isitpeaty.com"}/api/auth/post-checkout?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${req.headers.get("origin") || "https://isitpeaty.com"}/`,
  });

  return Response.json({ url: session.url });
}
