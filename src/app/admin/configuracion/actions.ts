"use server";

import { revalidatePath } from "next/cache";
import { createConfiguracion, getConfiguracionRow, updateConfiguracion as updateData } from "@/lib/amplify-data";
import { requireAdmin } from "@/lib/amplify-server";

const defaults = {
  email_fundacion: "correntinosclim@gmail.com",
  telefono_fundacion: "+54 379 405 9015",
  whatsapp_contacto: "+54 379 405 9015",
  ubicacion_fundacion: "Corrientes, Argentina",
  direccion_retiro: "Retiro o entrega a coordinar por WhatsApp",
  instrucciones_pedido: "Después de enviar el pedido, coordinamos el pago y la entrega por WhatsApp.",
  texto_home: "Somos una fundación socioambiental comprometida con la acción climática.",
};

export async function getConfiguracion() {
  try {
    await requireAdmin();
    const data = (await getConfiguracionRow({ admin: true })) ?? await createConfiguracion(defaults);
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function updateConfiguracion(id: string, payload: typeof defaults) {
  try {
    await updateData(id, payload);
    revalidatePath("/", "layout");
    revalidatePath("/admin/configuracion");
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
