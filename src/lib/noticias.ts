import { listNoticias as listAmplifyNoticias, getNoticia as getAmplifyNoticia } from "@/lib/amplify-data";
import type { Noticia } from "@/types/database";

export type PublicNoticiaPreview = Pick<
  Noticia,
  "id" | "titulo" | "contenido" | "imagen_url" | "fecha_publicacion"
>;

interface GetPublishedNoticiasOptions {
  limit?: number;
  excludeId?: string;
}

export async function getPublishedNoticias(options: GetPublishedNoticiasOptions = {}) {
  try {
    return (await listAmplifyNoticias({
      publishedOnly: true,
      limit: options.limit,
      excludeId: options.excludeId,
    })).map(({ id, titulo, contenido, imagen_url, fecha_publicacion }) => ({
      id,
      titulo,
      contenido,
      imagen_url,
      fecha_publicacion,
    })) as PublicNoticiaPreview[];
  } catch (error) {
    console.error("Error cargando noticias publicadas:", error);
    return [] as PublicNoticiaPreview[];
  }
}

export async function getPublishedNoticia(id: string) {
  try {
    return await getAmplifyNoticia(id, true);
  } catch (error) {
    console.error("Error cargando noticia pública:", error);
    return null;
  }
}

export function getNoticiaExcerpt(html: string, maxLength = 160) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text.length <= maxLength ? text : `${text.slice(0, maxLength).trimEnd()}...`;
}
