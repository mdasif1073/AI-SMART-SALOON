import { NextResponse } from "next/server";

const FACE_API_URL = process.env.FACE_API_URL ?? "http://127.0.0.1:8001";

export async function GET() {
  try {
    const response = await fetch(`${FACE_API_URL}/api/health`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = await response.json();
      return NextResponse.json(payload, { status: response.status });
    }

    const text = await response.text();
    return NextResponse.json(
      { detail: text || "Face health backend returned a non-JSON response" },
      { status: response.status }
    );
  } catch (error) {
    return NextResponse.json(
      {
        detail:
          error instanceof Error
            ? `Could not reach face health backend: ${error.message}`
            : "Could not reach face health backend",
      },
      { status: 502 }
    );
  }
}
