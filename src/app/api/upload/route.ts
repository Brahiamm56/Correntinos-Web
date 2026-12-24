import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { uploadData } from "aws-amplify/storage/server";
import { getServerIdentity, runWithAmplifyServerContext } from "@/lib/amplify-server";

export const runtime = "nodejs";

function safeFileName(name: string) {
  const normalized = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  return normalized.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "imagen";
}

export async function POST(request: NextRequest) {
  try {
    const identity = await getServerIdentity();
    if (!identity?.isAdmin) {
      return NextResponse.json({ error: "Solo los administradores pueden subir imágenes" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No se recibió ningún archivo" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Solo se permiten imágenes" }, { status: 400 });
    }

    const MAX_SIZE_MB = 10;
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return NextResponse.json(
        { error: `La imagen no puede superar ${MAX_SIZE_MB}MB` },
        { status: 400 }
      );
    }

    const path = `public/correntinos/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    const result = await runWithAmplifyServerContext({
      nextServerContext: { cookies },
      operation: (contextSpec) =>
        uploadData(contextSpec, {
          path,
          data: file,
          options: {
            contentType: file.type,
            cacheControl: "max-age=31536000,public",
          },
        }).result,
    });

    return NextResponse.json({
      url: `/api/media?key=${encodeURIComponent(result.path)}`,
    });
  } catch (error) {
    console.error("Error uploading to Amplify Storage:", error);
    return NextResponse.json({ error: "Error al subir la imagen a Amplify Storage" }, { status: 500 });
  }
}
