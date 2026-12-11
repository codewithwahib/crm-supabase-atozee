// app/api/auth/logout/route.ts
import { NextResponse } from "next/server";

const COOKIE_NAME = "estimation_session";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0, // ← immediately expire
  });
  return res;
}