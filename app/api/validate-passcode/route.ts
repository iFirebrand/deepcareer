import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { passcode } = await req.json();
    const expected = process.env.SITE_PASSCODE;

    if (!expected) {
      // If no passcode is configured, allow through
      return NextResponse.json({ ok: true });
    }

    if (!passcode || passcode !== expected) {
      return NextResponse.json({ error: "Invalid code" }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
