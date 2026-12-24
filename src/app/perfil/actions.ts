"use server";

import { getOrdenesDeUsuario } from "@/lib/amplify-data";

export async function getUserOrders() {
  try {
    return { data: await getOrdenesDeUsuario(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
