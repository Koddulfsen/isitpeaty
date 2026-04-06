import crypto from "crypto";

const API_KEY = process.env.TWITTER_API_KEY!;
const API_SECRET = process.env.TWITTER_API_SECRET!;
const ACCESS_TOKEN = process.env.TWITTER_ACCESS_TOKEN!;
const ACCESS_SECRET = process.env.TWITTER_ACCESS_SECRET!;

// ── OAuth 1.0a signature ──
function percentEncode(str: string): string {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}

function oauthSignature(method: string, url: string, params: Record<string, string>, tokenSecret: string): string {
  const sortedParams = Object.keys(params).sort().map((k) => `${percentEncode(k)}=${percentEncode(params[k])}`).join("&");
  const baseString = `${method}&${percentEncode(url)}&${percentEncode(sortedParams)}`;
  const signingKey = `${percentEncode(API_SECRET)}&${percentEncode(tokenSecret)}`;
  return crypto.createHmac("sha1", signingKey).update(baseString).digest("base64");
}

function oauthHeader(method: string, url: string, extraParams: Record<string, string> = {}): string {
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: ACCESS_TOKEN,
    oauth_version: "1.0",
  };

  const allParams = { ...oauthParams, ...extraParams };
  oauthParams.oauth_signature = oauthSignature(method, url, allParams, ACCESS_SECRET);

  const header = Object.keys(oauthParams)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(oauthParams[k])}"`)
    .join(", ");

  return `OAuth ${header}`;
}

// ── Upload media ──
async function uploadMedia(imageBuffer: Buffer): Promise<string> {
  const base64 = imageBuffer.toString("base64");
  const url = "https://upload.twitter.com/1.1/media/upload.json";

  const params = {
    media_data: base64,
  };

  const body = new URLSearchParams(params);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: oauthHeader("POST", url, params),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Media upload failed: ${response.status} ${text}`);
  }

  const data = await response.json();
  return data.media_id_string;
}

// ── Post tweet ──
async function postTweet(text: string, mediaId?: string): Promise<string> {
  const url = "https://api.x.com/2/tweets";

  const body: Record<string, unknown> = { text };
  if (mediaId) {
    body.media = { media_ids: [mediaId] };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: oauthHeader("POST", url),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Tweet failed: ${response.status} ${text}`);
  }

  const data = await response.json();
  return data.data.id;
}

// ── Auto-post a search result ──
export async function tweetSearchResult(query: string, score: number, slug: string) {
  if (!API_KEY || !ACCESS_TOKEN) {
    console.log("[twitter] No API keys configured, skipping tweet");
    return;
  }

  try {
    // Generate the OG image
    const baseUrl = process.env.NODE_ENV === "production" ? "https://isitpeaty.com" : "http://localhost:3001";
    const imageRes = await fetch(`${baseUrl}/api/og?slug=${slug}`);
    if (!imageRes.ok) throw new Error("Failed to generate image");

    const imageBuffer = Buffer.from(await imageRes.arrayBuffer());

    // Upload to Twitter
    const mediaId = await uploadMedia(imageBuffer);

    // Post tweet — short, no link in main tweet (link goes in reply)
    const caption = `"${query}" — ${score.toFixed(1)}/10`;
    const tweetId = await postTweet(caption, mediaId);

    // Reply with link
    const replyUrl = "https://api.x.com/2/tweets";
    const replyBody = {
      text: `isitpeaty.com/s/${slug}`,
      reply: { in_reply_to_tweet_id: tweetId },
    };

    await fetch(replyUrl, {
      method: "POST",
      headers: {
        Authorization: oauthHeader("POST", replyUrl),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(replyBody),
    });

    console.log(`[twitter] Tweeted: ${query} (${score}) — tweet ID: ${tweetId}`);
  } catch (err) {
    console.error("[twitter] Failed to tweet:", err);
  }
}
