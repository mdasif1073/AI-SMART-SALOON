import { NextResponse } from "next/server";

const HAIRSTYLE_API_URL = process.env.HAIRSTYLE_API_URL || "http://127.0.0.1:8002";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const res = await fetch(`${HAIRSTYLE_API_URL}/recommend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json(
        { detail: errorText },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Hairstyle recommendation proxy error:", error);
    return NextResponse.json(
      { detail: "Failed to connect to Hairstyle Recommendation backend" },
      { status: 502 }
    );
  }
}
