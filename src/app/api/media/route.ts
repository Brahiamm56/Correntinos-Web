import { NextRequest, NextResponse } from "next/server";
import { getUrl } from "aws-amplify/storage/server";
import { runWithAmplifyServerContext } from "@/lib/amplify-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key") ?? "";
  if (!key.startsWith("public/") || key.includes("..") || key.length > 1024) {
    return NextResponse.json({ error: "Ruta de imagen inválida" }, { status: 400 });
  }

  try {
    const result = await runWithAmplifyServerContext({
      nextServerContext: null,
      operation: (contextSpec) =>
        getUrl(contextSpec, {
          path: key,
          options: { expiresIn: 900, validateObjectExistence: true },
        }),
    });
    return NextResponse.redirect(result.url, 307);
  } catch (error) {
    console.error("Error resolving Amplify Storage media:", error);
    return NextResponse.json({ error: "Imagen no disponible" }, { status: 404 });
  }
}
