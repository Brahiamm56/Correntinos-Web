"use server";

import { revalidatePath } from "next/cache";
import type { ProductoVariante } from "@/types/database";
import {
  createCategoria as createCategoriaData,
  createProducto as createProductoData,
  deleteCategoria as deleteCategoriaData,
  deleteProducto as deleteProductoData,
  getProducto as getProductoData,
  listCategorias,
  listProductos,
  updateCategoria as updateCategoriaData,
  updateProducto as updateProductoData,
} from "@/lib/amplify-data";
import { requireAdmin } from "@/lib/amplify-server";

interface ProductoPayload {
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  variantes?: ProductoVariante[];
  imagen_url: string | null;
  categoria_id: string | null;
  activo: boolean;
}

interface CategoriaPayload {
  nombre: string;
  descripcion: string | null;
}

function revalidateStorePaths(productId?: string) {
  revalidatePath("/");
  revalidatePath("/tienda");
  revalidatePath("/admin/productos");
  if (productId) revalidatePath(`/tienda/${productId}`);
}

export async function getCategorias() {
  try {
    await requireAdmin();
    return { data: await listCategorias(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function createCategoria(payload: CategoriaPayload) {
  try {
    const nombre = payload.nombre.trim();
    if (!nombre) return { error: "El nombre de la categoría es obligatorio" };
    const data = await createCategoriaData({ nombre, descripcion: payload.descripcion?.trim() || null });
    revalidateStorePaths();
    return { data, error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function updateCategoria(id: string, payload: CategoriaPayload) {
  try {
    const nombre = payload.nombre.trim();
    if (!nombre) return { error: "El nombre de la categoría es obligatorio" };
    await updateCategoriaData(id, { nombre, descripcion: payload.descripcion?.trim() || null });
    revalidateStorePaths();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function deleteCategoria(id: string) {
  try {
    await deleteCategoriaData(id);
    revalidateStorePaths();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function getProductos() {
  try {
    return { data: await listProductos(), error: null };
  } catch (error) {
    return { data: [], error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function getProducto(id: string) {
  try {
    const data = await getProductoData(id);
    return { data, error: data ? null : "Producto no encontrado" };
  } catch (error) {
    return { data: null, error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function createProducto(payload: ProductoPayload) {
  try {
    await createProductoData(payload);
    revalidateStorePaths();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function updateProducto(id: string, payload: ProductoPayload) {
  try {
    await updateProductoData(id, payload);
    revalidateStorePaths(id);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function deleteProducto(id: string) {
  try {
    await deleteProductoData(id);
    revalidateStorePaths();
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}

export async function toggleProductoActivo(id: string, activo: boolean) {
  try {
    const product = await getProductoData(id);
    if (!product) return { error: "Producto no encontrado" };
    await updateProductoData(id, { ...product, imagen_url: product.imagen_url, categoria_id: product.categoria_id, activo: !activo });
    revalidateStorePaths(id);
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Error inesperado" };
  }
}
