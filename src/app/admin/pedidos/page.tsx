import PedidosAdminClient from "./PedidosAdminClient";
import { getOrdenes } from "@/app/admin/pedidos/actions";

export const dynamic = "force-dynamic";

async function loadOrders() {
  try {
    const result = await getOrdenes();
    return result.data;
  } catch (error) {
    console.error("Error cargando órdenes:", error);
    return [];
  }
}

export default async function AdminPedidosPage() {
  const orders = await loadOrders();
  return <PedidosAdminClient ordenes={orders} />;
}
