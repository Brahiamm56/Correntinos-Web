"use server";

import { revalidatePath } from "next/cache";
import type { Noticia } from "@/types/database";
import { createNoticia as createData, deleteNoticia as deleteData, getNoticia as getData, listNoticias, updateNoticia as updateData } from "@/lib/amplify-data";
import { requireAdmin } from "@/lib/amplify-server";

interface NoticiaPayload {
  titulo: string;
  contenido: string;
  imagen_url: string | null;
  publicada: boolean;
  fecha_publicacion: string | null;
}

function revalidateNews(id?: string) {
  revalidatePath("/");
  revalidatePath("/noticias");
  if (id) revalidatePath(`/noticias/${id}`);
}

export async function createNoticia(payload: NoticiaPayload) {
  try {
    const identity = await requireAdmin();
    await createData(payload, identity.id);
    revalidateNews();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function updateNoticia(id: string, payload: NoticiaPayload) {
  try {
    await updateData(id, payload);
    revalidateNews(id);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function deleteNoticia(id: string) {
  try {
    await deleteData(id);
    revalidateNews(id);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function toggleNoticiaPublicada(id: string, publicada: boolean) {
  return updateNoticia(id, {
    titulo: (await getData(id))?.titulo ?? "",
    contenido: (await getData(id))?.contenido ?? "",
    imagen_url: (await getData(id))?.imagen_url ?? null,
    publicada: !publicada,
    fecha_publicacion: !publicada ? new Date().toISOString() : null,
  });
}

export async function getNoticia(id: string) {
  try {
    await requireAdmin();
    const data = await getData(id);
    return { data, error: data ? null : "Noticia no encontrada" };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function getNoticias() {
  try {
    await requireAdmin();
    const data: Noticia[] = await listNoticias();
    return { data, error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
