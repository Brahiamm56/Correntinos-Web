"use server";

import { revalidatePath } from "next/cache";
import { getOrden as getData, listOrdenes as listData, updateOrdenProcesada } from "@/lib/amplify-data";

export async function getOrdenesAction() {
  try {
    return { data: await listData(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function getOrden(id: string) {
  try {
    const data = await getData(id);
    return { data, error: data ? null : "Orden no encontrada" };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function marcarOrdenProcesada(id: string) {
  try {
    await updateOrdenProcesada(id);
    revalidatePath("/admin");
    revalidatePath("/admin/pedidos");
    revalidatePath(`/admin/pedidos/${id}`);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export { getOrdenesAction as getOrdenes };
