import { getUserFromCookie, isSubscriber, checkUsage } from "@/lib/auth";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const cookieHeader = req.headers.get("cookie");
  const user = getUserFromCookie(cookieHeader);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const usage = await checkUsage(ip);

  if (!user) {
    return Response.json({
      loggedIn: false,
      subscriber: false,
      usage: { used: usage.used, limit: usage.limit },
    });
  }

  const sub = await isSubscriber(user.email);

  return Response.json({
    loggedIn: true,
    email: user.email,
    subscriber: sub,
    usage: sub ? null : { used: usage.used, limit: usage.limit },
  });
}
