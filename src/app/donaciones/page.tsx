import DonacionesClient from "./DonacionesClient";
import { getPublicConfiguration } from "@/lib/configuracion";
import type { ProgramaDonacion } from "@/types/database";
import { listProgramasDonacion } from "@/lib/amplify-data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Donaciones",
  description: "Conocé los programas activos y apoyá la acción climática de la Fundación Correntinos.",
};

async function getActiveProgramas(): Promise<ProgramaDonacion[]> {
  try {
    return await listProgramasDonacion({ activeOnly: true });
  } catch (error) {
    console.error("Error cargando programas de donación:", error);
    return [];
  }
}

export default async function DonacionesPage() {
  const [configuration, programas] = await Promise.all([
    getPublicConfiguration(),
    getActiveProgramas(),
  ]);

  return (
    <DonacionesClient
      programas={programas}
      email={configuration.email}
      phone={configuration.phone}
      whatsapp={configuration.whatsapp}
    />
  );
}
