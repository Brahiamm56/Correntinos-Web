import { notFound } from "next/navigation";
import ProductoDetail from "./ProductoDetail";
import type { Categoria, Producto } from "@/types/database";
import { getProducto } from "@/lib/amplify-data";

type ProductWithCategory = Omit<Producto, "categoria"> & { categoria: Categoria | null };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const producto = await getProducto(id);
    if (!producto) return { title: "Producto no encontrado" };

    return {
      title: producto.nombre,
      description: producto.descripcion || `Comprá ${producto.nombre} en la tienda de la fundación.`,
    };
  } catch {
    return { title: "Producto no encontrado" };
  }
}

async function loadProduct(id: string): Promise<ProductWithCategory | null> {
  try {
    const product = await getProducto(id);
    if (!product) return null;
    return product as ProductWithCategory;
  } catch {
    return null;
  }
}

export default async function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();
  return <ProductoDetail producto={product} />;
}
