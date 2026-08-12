// lib/auth.ts
import { NextRequest, NextResponse } from "next/server";

export function withAuth(
  handler: (req: NextRequest, context: { params: any }) => Promise<NextResponse>
) {
  return async (req: NextRequest, context: { params: any }): Promise<NextResponse> => {
    // Read lazily so tests can stub the env var before invoking the handler
    const API_KEY = process.env.API_SECRET_KEY;

    if (!API_KEY) {
      // If no API key is set on the server, bypass auth in dev, but block in prod.
      if (process.env.NODE_ENV === "development") {
        return handler(req, context);
      }
      console.error("API_SECRET_KEY is not set.");
      return NextResponse.json({ error: "Configuration error" }, { status: 500 });
    }

    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7); // "Bearer ".length
    if (token !== API_KEY) {
      return NextResponse.json({ error: "Invalid token" }, { status: 403 });
    }

    return handler(req, context);
  };
}
