import Stripe from "stripe";
import { db } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  // If we have a webhook secret, verify signature. Otherwise accept raw.
  if (process.env.STRIPE_WEBHOOK_SECRET && sig) {
    try {
      event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch {
      return new Response("Webhook signature verification failed", { status: 400 });
    }
  } else {
    event = JSON.parse(body) as Stripe.Event;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email = session.customer_email;
    const customerId = session.customer as string;
    const subscriptionId = session.subscription as string;

    if (email) {
      await db.execute({
        sql: `INSERT INTO subscribers (email, stripe_customer_id, stripe_subscription_id, status)
              VALUES (?, ?, ?, 'active')
              ON CONFLICT(email) DO UPDATE SET
                stripe_customer_id = ?,
                stripe_subscription_id = ?,
                status = 'active'`,
        args: [email, customerId, subscriptionId, customerId, subscriptionId],
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId = subscription.customer as string;

    await db.execute({
      sql: "UPDATE subscribers SET status = 'cancelled' WHERE stripe_customer_id = ?",
      args: [customerId],
    });
  }

  return new Response("ok");
}
