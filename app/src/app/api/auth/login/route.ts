import { createMagicLink, sendMagicEmail } from "@/lib/auth";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return Response.json({ error: "Invalid email" }, { status: 400 });
  }

  const token = await createMagicLink(email.toLowerCase().trim());
  await sendMagicEmail(email.toLowerCase().trim(), token);

  return Response.json({ ok: true });
}
