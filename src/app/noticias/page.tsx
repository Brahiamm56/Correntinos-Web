import NoticiasClient from "./NoticiasClient";
import { listNoticias } from "@/lib/amplify-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Noticias",
  description: "Últimas noticias de la Fundación Correntinos sobre medio ambiente y cambio climático.",
};

async function loadNoticias() {
  try {
    const noticiasRows = await listNoticias({ publishedOnly: true });
    return { noticias: noticiasRows, total: noticiasRows.length };
  } catch (error) {
    console.error("Error cargando noticias públicas:", error);
    return { noticias: [], total: 0 };
  }
}

export default async function NoticiasPage() {
  const data = await loadNoticias();
  return <NoticiasClient noticias={data.noticias} total={data.total} />;
}
