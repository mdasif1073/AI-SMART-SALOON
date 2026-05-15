import { NextResponse } from "next/server";

const FACE_API_URL = process.env.FACE_API_URL ?? "http://127.0.0.1:8001";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await fetch(`${FACE_API_URL}/api/identify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = await response.json();
      return NextResponse.json(payload, { status: response.status });
    }

    const text = await response.text();
    return NextResponse.json(
      { detail: text || "Face identification backend returned a non-JSON response" },
      { status: response.status }
    );
  } catch (error) {
    return NextResponse.json(
      {
        detail:
          error instanceof Error
            ? `Could not reach face identification backend: ${error.message}`
            : "Could not reach face identification backend",
      },
      { status: 502 }
    );
  }
}
