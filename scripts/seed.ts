import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import outputs from "../amplify_outputs.json";
import type { Schema } from "../amplify/data/resource";

Amplify.configure(outputs);
const client = generateClient<Schema>({ authMode: "apiKey" });

const categoriasIniciales = [
  { nombre: "Remeras", descripcion: "Remeras de la fundación" },
  { nombre: "Accesorios", descripcion: "Accesorios y merchandise" },
  { nombre: "Plantines", descripcion: "Plantines y semillas nativas" },
];

async function seed() {
  console.log("🌱 Sembrando datos iniciales en Amplify Data / DynamoDB...");

  const categories = await client.models.Categoria.list({ authMode: "apiKey" });
  for (const category of categoriasIniciales) {
    if (!categories.data.some((item) => item.nombre === category.nombre)) {
      const result = await client.models.Categoria.create(category, { authMode: "apiKey" });
      if (result.errors?.length) throw new Error(JSON.stringify(result.errors));
      console.log(`✓ Categoría creada: ${category.nombre}`);
    } else {
      console.log(`- Categoría existente: ${category.nombre}`);
    }
  }

  const configuration = await client.models.Configuracion.list({ authMode: "apiKey" });
  if (configuration.data.length === 0) {
    const result = await client.models.Configuracion.create({
      singletonKey: true,
      emailFundacion: "correntinosclim@gmail.com",
      telefonoFundacion: "+54 379 405 9015",
      whatsappContacto: "+54 379 405 9015",
      ubicacionFundacion: "Corrientes, Argentina",
      direccionRetiro: "Retiro o entrega a coordinar por WhatsApp",
      instruccionesPedido: "Después de enviar el pedido, coordinamos el pago y la entrega por WhatsApp.",
      textoHome: "Somos una fundación socioambiental comprometida con la acción climática en la provincia de Corrientes, Argentina.",
    }, { authMode: "apiKey" });
    if (result.errors?.length) throw new Error(JSON.stringify(result.errors));
    console.log("✓ Configuración inicializada.");
  } else {
    console.log("- Configuración del sitio ya existe.");
  }

  console.log("\n✅ Seed completado.");
}

seed().catch((error) => {
  console.error("❌ Error en seed:", error);
  process.exitCode = 1;
});
