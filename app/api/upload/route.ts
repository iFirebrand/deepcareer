import { NextRequest, NextResponse } from "next/server";
import { extractTextFromPDF } from "@/lib/utils/pdf-parser";

function validatePasscode(req: NextRequest): boolean {
  const expected = process.env.SITE_PASSCODE;
  if (!expected) return true;
  return req.headers.get("x-site-passcode") === expected;
}

export async function POST(req: NextRequest) {
  try {
    if (!validatePasscode(req)) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 10MB" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await extractTextFromPDF(buffer);

    if (!text || text.trim().length < 50) {
      return NextResponse.json(
        {
          error:
            "Could not extract text from this PDF. It may be a scanned image. Please paste the job description as text instead.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text: text.trim() });
  } catch (error) {
    console.error("PDF upload error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to process the PDF. Please paste the job description as text instead.",
      },
      { status: 500 }
    );
  }
}
