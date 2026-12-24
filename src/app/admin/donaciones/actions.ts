"use server";

import { revalidatePath } from "next/cache";
import type { ProgramaDonacion } from "@/types/database";
import { createProgramaDonacion as createData, deleteProgramaDonacion as deleteData, listProgramasDonacion, updateProgramaDonacion as updateData } from "@/lib/amplify-data";
import { requireAdmin } from "@/lib/amplify-server";

export interface ProgramaDonacionPayload {
  titulo: string;
  descripcion: string | null;
  imagen_url: string | null;
  link_mercadopago: string;
  activo: boolean;
  orden?: number;
}

function normalizeUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function revalidateDonaciones() {
  revalidatePath("/donaciones");
  revalidatePath("/admin/donaciones");
}

export async function getProgramasDonacion(): Promise<{ data: ProgramaDonacion[]; error: string | null }> {
  try {
    await requireAdmin();
    return { data: await listProgramasDonacion(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function createProgramaDonacion(payload: ProgramaDonacionPayload) {
  try {
    const titulo = payload.titulo.trim();
    const link = normalizeUrl(payload.link_mercadopago);
    if (!titulo) return { error: "El título es obligatorio." };
    if (!link) return { error: "Ingresá un link válido de Mercado Pago." };
    await createData({ ...payload, titulo, link_mercadopago: link, orden: payload.orden ?? 0 });
    revalidateDonaciones();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function updateProgramaDonacion(id: string, payload: ProgramaDonacionPayload) {
  try {
    const titulo = payload.titulo.trim();
    const link = normalizeUrl(payload.link_mercadopago);
    if (!titulo) return { error: "El título es obligatorio." };
    if (!link) return { error: "Ingresá un link válido de Mercado Pago." };
    await updateData(id, { ...payload, titulo, link_mercadopago: link, orden: payload.orden ?? 0 });
    revalidateDonaciones();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function toggleProgramaDonacionActivo(id: string, activo: boolean) {
  try {
    await requireAdmin();
    const current = (await listProgramasDonacion()).find((item: ProgramaDonacion) => item.id === id);
    if (!current) return { error: "Programa no encontrado." };
    await updateData(id, { ...current, imagen_url: current.imagen_url, link_mercadopago: current.link_mercadopago, activo: !activo });
    revalidateDonaciones();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function deleteProgramaDonacion(id: string) {
  try {
    await deleteData(id);
    revalidateDonaciones();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
