import crypto from "node:crypto";
import { NextResponse } from "next/server";

function getSpamSecret() {
  return (process.env.SESSION_SECRET || "bikeinsu-spam-secret") + "-spam";
}

export function signSpamChallenge(a: number, b: number, ts: number): string {
  return crypto
    .createHmac("sha256", getSpamSecret())
    .update(`${a}:${b}:${ts}`)
    .digest("hex");
}

export async function GET() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  const ts = Date.now();
  const token = signSpamChallenge(a, b, ts);

  return NextResponse.json({
    question: `${a} + ${b} = ?`,
    a,
    b,
    ts,
    token,
  });
}

