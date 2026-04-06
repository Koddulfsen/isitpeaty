import { db } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const after = req.nextUrl.searchParams.get("after");

  const result = after
    ? await db.execute({
        sql: "SELECT id, nickname, message, created_at FROM chat_messages WHERE id > ? ORDER BY id ASC LIMIT 50",
        args: [parseInt(after)],
      })
    : await db.execute(
        "SELECT id, nickname, message, created_at FROM chat_messages ORDER BY id DESC LIMIT 50"
      );

  const messages = result.rows.map((row) => ({
    id: row.id as number,
    nickname: row.nickname as string,
    message: row.message as string,
    createdAt: row.created_at as string,
  }));

  // Reverse if we fetched latest (no "after" param) so oldest is first
  if (!after) messages.reverse();

  return Response.json(messages);
}

export async function POST(req: NextRequest) {
  const { nickname, message } = await req.json();

  if (!nickname || !message || typeof message !== "string" || message.trim().length === 0) {
    return Response.json({ error: "Invalid" }, { status: 400 });
  }

  const trimmed = message.trim().slice(0, 500);

  const result = await db.execute({
    sql: "INSERT INTO chat_messages (nickname, message) VALUES (?, ?) RETURNING id, created_at",
    args: [nickname, trimmed],
  });

  return Response.json({
    id: result.rows[0].id,
    nickname,
    message: trimmed,
    createdAt: result.rows[0].created_at,
  });
}
