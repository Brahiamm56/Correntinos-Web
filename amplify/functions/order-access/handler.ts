import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import { env } from "../../../.amplify/generated/env/order-access.js";
import type { Schema } from "../../data/resource.js";

const { resourceConfig, libraryOptions } = await getAmplifyDataClientConfig(env);
Amplify.configure(resourceConfig, libraryOptions);
const client = generateClient<Schema>();

export const handler: Schema["reserveProductoStock"]["functionHandler"] = async (event) => {
  const { productId, quantity } = event.arguments;
  if (!productId || !quantity || quantity <= 0) {
    throw new Error("Producto o cantidad inválidos");
  }

  const product = await client.models.Producto.get({ id: productId });
  if (!product.data || !product.data.activo) throw new Error("Producto no disponible");
  const stock = Number(product.data.stock ?? 0);
  if (stock < quantity) throw new Error("Stock insuficiente");

  const updated = await client.models.Producto.update({
    id: productId,
    stock: stock - quantity,
    actualizadoEn: new Date().toISOString(),
  });
  if (updated.errors?.length || !updated.data) throw new Error("No se pudo actualizar el stock");

  return { productId, stock: Number(updated.data.stock ?? 0) };
};
