import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { uploadData } from "aws-amplify/storage/server";
import { getServerIdentity, runWithAmplifyServerContext } from "@/lib/amplify-server";

export const runtime = "nodejs";

function safeFileName(name: string) {
  const normalized = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  return normalized.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "imagen";
}

async function uploadToCloudinary(buffer: Buffer, mimeType: string) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "correntinos";
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest("hex");
  const body = new FormData();
  body.append("file", `data:${mimeType};base64,${buffer.toString("base64")}`);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("signature", signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: "POST",
    body,
  });
  if (!response.ok) throw new Error(`Cloudinary respondió ${response.status}`);
  const result = await response.json() as { secure_url?: string };
  if (!result.secure_url) throw new Error("Cloudinary no devolvió una URL");
  return result.secure_url;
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

    // Convert the Web File to a Buffer before handing it to the Node server
    // adapter. This avoids the File/Blob mismatch that can surface as a 500
    // in the hosting runtime while keeping the upload entirely server-side.
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const path = `public/correntinos/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    try {
      const result = await runWithAmplifyServerContext({
        nextServerContext: { cookies },
        operation: (contextSpec) =>
          uploadData(contextSpec, {
            path,
            data: fileBuffer,
            options: {
              contentType: file.type,
              cacheControl: "max-age=31536000,public",
            },
          }).result,
      });

      return NextResponse.json({ url: `/api/media?key=${encodeURIComponent(result.path)}` });
    } catch (storageError) {
      console.warn("Amplify Storage no está disponible; probando Cloudinary:", storageError);
      const cloudinaryUrl = await uploadToCloudinary(fileBuffer, file.type);
      if (cloudinaryUrl) return NextResponse.json({ url: cloudinaryUrl });
      throw storageError;
    }
  } catch (error) {
    console.error("Error uploading to Amplify Storage:", error);
    return NextResponse.json({ error: "Error al subir la imagen a Amplify Storage" }, { status: 500 });
  }
}
