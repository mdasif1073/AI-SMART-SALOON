import { NextResponse } from "next/server";

const SKIN_API_URL = process.env.SKIN_API_URL ?? "http://127.0.0.1:8000";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const response = await fetch(`${SKIN_API_URL}/analyze/skin`, {
      method: "POST",
      body: formData
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = await response.json();
      return NextResponse.json(payload, { status: response.status });
    }

    const text = await response.text();
    return NextResponse.json(
      { detail: text || "Skin analysis backend returned a non-JSON response" },
      { status: response.status }
    );
  } catch (error) {
    return NextResponse.json(
      {
        detail:
          error instanceof Error
            ? `Could not reach skin analysis backend: ${error.message}`
            : "Could not reach skin analysis backend"
      },
      { status: 502 }
    );
  }
}
