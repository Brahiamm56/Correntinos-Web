"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const initialForm = {
  nombre: "",
  email: "",
  telefono: "",
  area_interes: "",
  disponibilidad: "",
  mensaje: "",
  website: "",
};

export default function SumateForm() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (status === "error") setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/formularios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No pudimos enviar el formulario.");
      setForm(initialForm);
      setStatus("success");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "No pudimos enviar el formulario.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex min-h-[30rem] flex-col justify-center border border-[var(--border)] bg-white p-7 sm:p-10" role="status">
        <CheckCircle2 className="h-10 w-10 text-[var(--verde-hoja)]" aria-hidden="true" />
        <h3 className="mt-6 text-3xl">Gracias por acercarte.</h3>
        <p className="mt-4 max-w-md leading-relaxed text-[var(--gris-calido)]">
          Recibimos tus datos. El equipo de la fundación va a leer tu propuesta y contactarte para encontrar el mejor espacio para vos.
        </p>
        <button type="button" className="action-link mt-7" onClick={() => setStatus("idle")}>
          Enviar otra respuesta <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-[var(--border)] bg-white p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="sumate-nombre" className="mb-1.5 block text-sm font-semibold">Nombre y apellido *</label>
          <input id="sumate-nombre" name="nombre" value={form.nombre} onChange={(event) => updateField("nombre", event.target.value)} className="field" required minLength={2} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="sumate-email" className="mb-1.5 block text-sm font-semibold">Email *</label>
          <input id="sumate-email" name="email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="field" required autoComplete="email" />
        </div>
        <div>
          <label htmlFor="sumate-telefono" className="mb-1.5 block text-sm font-semibold">Teléfono o WhatsApp <span className="font-normal text-[var(--gris-calido)]">(opcional)</span></label>
          <input id="sumate-telefono" name="telefono" type="tel" value={form.telefono} onChange={(event) => updateField("telefono", event.target.value)} className="field" autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="sumate-area" className="mb-1.5 block text-sm font-semibold">¿Cómo te gustaría participar? *</label>
          <select id="sumate-area" name="area_interes" value={form.area_interes} onChange={(event) => updateField("area_interes", event.target.value)} className="field" required>
            <option value="">Elegí un área</option>
            <option>Voluntariado ambiental</option>
            <option>Investigación y datos</option>
            <option>Comunicación y difusión</option>
            <option>Alianzas institucionales</option>
            <option>Otra forma de colaborar</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="sumate-disponibilidad" className="mb-1.5 block text-sm font-semibold">Disponibilidad *</label>
          <select id="sumate-disponibilidad" name="disponibilidad" value={form.disponibilidad} onChange={(event) => updateField("disponibilidad", event.target.value)} className="field" required>
            <option value="">Elegí una opción</option>
            <option>Puntual, en jornadas o actividades</option>
            <option>Algunas horas por semana</option>
            <option>Proyecto o alianza institucional</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="sumate-mensaje" className="mb-1.5 block text-sm font-semibold">Contanos sobre vos *</label>
          <textarea id="sumate-mensaje" name="mensaje" value={form.mensaje} onChange={(event) => updateField("mensaje", event.target.value)} className="field min-h-32 resize-y" required minLength={12} maxLength={1600} placeholder="Qué te motiva, qué sabés hacer o qué idea te gustaría compartir..." />
          <p className="mt-1.5 text-xs text-[var(--gris-calido)]">Con unas líneas alcanza. Queremos conocerte.</p>
        </div>
      </div>

      <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-px w-px opacity-0" name="website" value={form.website} onChange={(event) => updateField("website", event.target.value)} />

      {status === "error" && <p role="alert" className="mt-5 border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex flex-col items-start gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-[var(--gris-calido)]">Usamos estos datos solo para responder a tu propuesta de participación.</p>
        <button type="submit" disabled={status === "sending"} className="action-primary inline-flex w-full items-center justify-center gap-2 sm:w-auto">
          {status === "sending" ? "Enviando..." : "Quiero sumarme"}<Send size={17} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
