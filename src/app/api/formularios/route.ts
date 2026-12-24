import { NextResponse } from "next/server";
import { createFormularioSumate } from "@/lib/amplify-data";

const AREAS = new Set([
  "Voluntariado ambiental",
  "Investigación y datos",
  "Comunicación y difusión",
  "Alianzas institucionales",
  "Otra forma de colaborar",
]);

const DISPONIBILIDADES = new Set([
  "Puntual, en jornadas o actividades",
  "Algunas horas por semana",
  "Proyecto o alianza institucional",
]);

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Campo señuelo: los bots lo completan, las personas no lo ven.
    if (text(body?.website, 120)) {
      return NextResponse.json({ ok: true });
    }

    const payload = {
      nombre: text(body?.nombre, 120),
      email: text(body?.email, 180).toLowerCase(),
      telefono: text(body?.telefono, 40),
      area_interes: text(body?.area_interes, 80),
      disponibilidad: text(body?.disponibilidad, 80),
      mensaje: text(body?.mensaje, 1600),
    };

    if (payload.nombre.length < 2) {
      return NextResponse.json({ error: "Ingresá tu nombre completo." }, { status: 400 });
    }
    if (!isEmail(payload.email)) {
      return NextResponse.json({ error: "Ingresá un email válido." }, { status: 400 });
    }
    if (!AREAS.has(payload.area_interes)) {
      return NextResponse.json({ error: "Elegí un área de interés." }, { status: 400 });
    }
    if (!DISPONIBILIDADES.has(payload.disponibilidad)) {
      return NextResponse.json({ error: "Elegí tu disponibilidad." }, { status: 400 });
    }
    if (payload.mensaje.length < 12) {
      return NextResponse.json({ error: "Contanos un poco más sobre cómo te gustaría participar." }, { status: 400 });
    }

    await createFormularioSumate(payload);
    return NextResponse.json({ ok: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("No se pudo guardar el formulario de Sumate:", error);
    return NextResponse.json({ error: "No pudimos enviar el formulario. Probá de nuevo en unos minutos." }, { status: 500 });
  }
}
