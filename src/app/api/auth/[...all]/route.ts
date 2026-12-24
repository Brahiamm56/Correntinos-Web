import { NextResponse } from "next/server";

export function GET(request: Request) {
  return NextResponse.redirect(new URL("/auth/login", request.url));
}

export function POST() {
  return NextResponse.json({ error: "Usá los endpoints de Cognito de Amplify." }, { status: 410 });
}
