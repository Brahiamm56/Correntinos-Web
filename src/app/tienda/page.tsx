import TiendaClient from "./TiendaClient";
import { listCategorias, listProductos } from "@/lib/amplify-data";

export const metadata = {
  title: "Tienda",
  description: "Comprá productos de la Fundación Correntinos y apoyá la causa ambiental.",
};

async function loadStore() {
  try {
    const [productosRows, categoriasRows] = await Promise.all([
      listProductos({ activeOnly: true }),
      listCategorias(),
    ]);
    return { productos: productosRows, categorias: categoriasRows };
  } catch (error) {
    console.error("Error cargando productos de tienda:", error);
    return { productos: [], categorias: [] };
  }
}

export default async function TiendaPage() {
  const store = await loadStore();
  return <TiendaClient productos={store.productos} categorias={store.categorias} />;
}
