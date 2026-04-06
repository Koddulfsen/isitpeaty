import { runArena } from "@/lib/arena";
import { getUserFromCookie, isSubscriber, checkUsage, incrementUsage } from "@/lib/auth";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { query } = await req.json();

  // ── Usage check ──
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const cookieHeader = req.headers.get("cookie");
  const user = getUserFromCookie(cookieHeader);
  const isSub = user ? await isSubscriber(user.email) : false;

  if (!isSub) {
    const usage = await checkUsage(ip);
    if (!usage.allowed) {
      return Response.json(
        { error: "limit_reached", used: usage.used, limit: usage.limit },
        { status: 429 }
      );
    }
  }

  // Increment usage for non-subscribers
  if (!isSub) {
    await incrementUsage(ip);
  }

  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      // Detect client disconnect via abort signal
      req.signal.addEventListener("abort", () => {
        closed = true;
        console.log("[arena] Client disconnected");
      });

      try {
        for await (const message of runArena(query)) {
          if (closed) break;
          const data = JSON.stringify(message);
          controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        }
        if (!closed) {
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        }
      } catch (error) {
        console.error("[arena] Pipeline error:", error);
        if (!closed) {
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: errorMessage })}\n\n`
            )
          );
        }
      } finally {
        if (!closed) {
          controller.close();
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
