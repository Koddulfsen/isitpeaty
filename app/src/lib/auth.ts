import jwt from "jsonwebtoken";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { db } from "./db";

const JWT_SECRET = process.env.JWT_SECRET!;
const COOKIE_NAME = "iip_session";

// ── JWT ──
export function signToken(email: string): string {
  return jwt.sign({ email }, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): { email: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { email: string };
  } catch {
    return null;
  }
}

export const COOKIE_NAME_EXPORT = COOKIE_NAME;

// ── Magic link ──
export async function createMagicLink(email: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 min

  await db.execute({
    sql: "INSERT INTO magic_links (email, token, expires_at) VALUES (?, ?, ?)",
    args: [email, token, expiresAt],
  });

  return token;
}

export async function verifyMagicLink(token: string): Promise<string | null> {
  const result = await db.execute({
    sql: "SELECT email, expires_at, used FROM magic_links WHERE token = ?",
    args: [token],
  });

  const row = result.rows[0];
  if (!row) return null;
  if (row.used) return null;
  if (new Date(row.expires_at as string) < new Date()) return null;

  await db.execute({
    sql: "UPDATE magic_links SET used = 1 WHERE token = ?",
    args: [token],
  });

  return row.email as string;
}

// ── Email ──
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.domeneshop.no",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER || "hello@studiorocinante.com",
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendMagicEmail(email: string, token: string) {
  const baseUrl = process.env.NODE_ENV === "production" ? "https://isitpeaty.com" : "http://localhost:3001";
  const url = `${baseUrl}/api/auth/verify?token=${token}`;

  await transporter.sendMail({
    from: '"Is It Peaty?" <hello@studiorocinante.com>',
    to: email,
    subject: "Your login link — Is It Peaty?",
    html: `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 32px; background: #0e0c08; color: #f5efe0; border-radius: 16px;">
        <h2 style="color: #f97316; margin-bottom: 8px;">Is It Peaty?</h2>
        <p style="color: #c8be9e; font-size: 14px;">Click below to log in. This link expires in 15 minutes.</p>
        <a href="${url}" style="display: inline-block; margin-top: 16px; padding: 12px 28px; background: #f97316; color: white; font-weight: bold; text-decoration: none; border-radius: 999px;">Log in</a>
        <p style="color: #6a6050; font-size: 12px; margin-top: 24px;">If you didn't request this, just ignore it.</p>
      </div>
    `,
  });
}

// ── Subscriber check ──
export async function isSubscriber(email: string): Promise<boolean> {
  const result = await db.execute({
    sql: "SELECT status FROM subscribers WHERE email = ? AND status = 'active'",
    args: [email],
  });
  return result.rows.length > 0;
}

// ── Usage tracking ──
const FREE_LIMIT = 5;

export async function checkUsage(ip: string): Promise<{ allowed: boolean; used: number; limit: number }> {
  const today = new Date().toISOString().split("T")[0];

  // Get or create usage record
  const result = await db.execute({
    sql: "SELECT search_count, reset_date FROM usage WHERE ip = ?",
    args: [ip],
  });

  const row = result.rows[0];

  if (!row || (row.reset_date as string) !== today) {
    // New day or new IP — reset
    await db.execute({
      sql: "INSERT OR REPLACE INTO usage (ip, search_count, reset_date) VALUES (?, 0, ?)",
      args: [ip, today],
    });
    return { allowed: true, used: 0, limit: FREE_LIMIT };
  }

  const used = row.search_count as number;
  return { allowed: used < FREE_LIMIT, used, limit: FREE_LIMIT };
}

export async function incrementUsage(ip: string) {
  const today = new Date().toISOString().split("T")[0];
  await db.execute({
    sql: "INSERT OR REPLACE INTO usage (ip, search_count, reset_date) VALUES (?, COALESCE((SELECT search_count FROM usage WHERE ip = ? AND reset_date = ?), 0) + 1, ?)",
    args: [ip, ip, today, today],
  });
}

// ── Get user from cookie ──
export function getUserFromCookie(cookieHeader: string | null): { email: string } | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`${COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  return verifyToken(match[1]);
}
