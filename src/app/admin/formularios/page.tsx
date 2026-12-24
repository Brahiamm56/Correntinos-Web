import FormulariosAdminClient from "./FormulariosAdminClient";
import { getFormularios } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminFormulariosPage() {
  const result = await getFormularios();
  return <FormulariosAdminClient formularios={result.data} error={result.error} />;
}
