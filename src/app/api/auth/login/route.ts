import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { signToken, COOKIE_NAME } from "@/lib/auth";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const MAX_AGE = 60 * 60 * 24 * 7;

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Required fields missing" }, { status: 400 });
    }

    const { data: user, error } = await supabase
      .from("estimation_users")
      .select("id, username, password")
      .eq("username", username.trim())
      .single();

    // DEBUG LOGS 👇
    console.log("--- LOGIN DEBUG ---");
    console.log("User from DB:", user);
    console.log("Supabase Error:", error);

    if (error || !user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log("Password Match:", isPasswordValid);

    if (!isPasswordValid) {
      return NextResponse.json({ success: false, error: "Password mismatch" }, { status: 401 });
    }

    const token = signToken({ sub: user.id, username: user.username, iat: Date.now() });

    const res = NextResponse.json({ success: true, user: { id: user.id, username: user.username } });

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
    });

    return res;
  } catch (err: unknown) {
    console.error("Server Error:", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}