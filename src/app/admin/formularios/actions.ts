"use server";

import { revalidatePath } from "next/cache";
import {
  listFormulariosSumate,
  updateFormularioSumateEstado,
} from "@/lib/amplify-data";
import type { FormularioSumateEstado } from "@/types/database";

const estados: FormularioSumateEstado[] = ["nuevo", "en_revision", "contactado", "cerrado"];

export async function getFormularios() {
  try {
    return { data: await listFormulariosSumate(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function actualizarEstadoFormulario(id: string, estado: FormularioSumateEstado) {
  try {
    if (!estados.includes(estado)) return { error: "Estado inválido." };
    await updateFormularioSumateEstado(id, estado);
    revalidatePath("/admin/formularios");
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
