import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "MAHARA",
    version: "0.1.0",
    message: "MAHARA foundation is running"
  });
}