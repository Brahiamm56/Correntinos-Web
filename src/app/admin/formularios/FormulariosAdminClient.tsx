"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Download, Mail, MessageCircle, Phone, Search, UserRound } from "lucide-react";
import { actualizarEstadoFormulario } from "./actions";
import type { FormularioSumate, FormularioSumateEstado } from "@/types/database";

const statusLabels: Record<FormularioSumateEstado, string> = {
  nuevo: "Nuevo",
  en_revision: "En revisión",
  contactado: "Contactado",
  cerrado: "Cerrado",
};

const statusClasses: Record<FormularioSumateEstado, string> = {
  nuevo: "bg-amber-50 text-amber-700",
  en_revision: "bg-blue-50 text-blue-700",
  contactado: "bg-emerald-50 text-emerald-700",
  cerrado: "bg-gray-100 text-gray-600",
};

function whatsappHref(phone: string | null) {
  const digits = phone?.replace(/[^\d]/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export default function FormulariosAdminClient({ formularios, error }: { formularios: FormularioSumate[]; error: string | null }) {
  const [search, setSearch] = useState("");
  const [filterEstado, setFilterEstado] = useState<FormularioSumateEstado | "">("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [items, setItems] = useState(formularios);

  const filtered = useMemo(() => items.filter((item) => {
    const query = search.toLowerCase();
    const matchesSearch = [item.nombre, item.email, item.area_interes, item.mensaje].some((value) => value.toLowerCase().includes(query));
    return matchesSearch && (!filterEstado || item.estado === filterEstado);
  }), [items, search, filterEstado]);

  async function updateStatus(id: string, estado: FormularioSumateEstado) {
    setSavingId(id);
    const result = await actualizarEstadoFormulario(id, estado);
    if (!result.error) setItems((current) => current.map((item) => item.id === id ? { ...item, estado } : item));
    setSavingId(null);
  }

  function exportCSV() {
    const headers = ["Fecha", "Nombre", "Email", "Teléfono", "Área", "Disponibilidad", "Mensaje", "Estado"];
    const rows = filtered.map((item) => [
      new Date(item.creado_en).toLocaleString("es-AR"), item.nombre, item.email, item.telefono ?? "", item.area_interes, item.disponibilidad, item.mensaje, statusLabels[item.estado],
    ]);
    const csvCell = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `formularios-sumate-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <header className="flex flex-col gap-4 border-b border-gray-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Participación</p><h1 className="mt-2 text-3xl font-bold text-gray-950">Formularios</h1><p className="mt-1 text-sm text-gray-500">{items.length} propuestas de participación recibidas desde “Sumate”.</p></div>
        <button type="button" onClick={exportCSV} className="inline-flex min-h-11 items-center gap-2 border-b border-gray-500 px-2 text-sm font-semibold text-gray-700 transition-colors hover:border-gray-950 hover:text-gray-950"><Download className="h-4 w-4" />Exportar CSV</button>
      </header>

      {error && <p role="alert" className="mt-6 border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="mb-5 mt-7 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre, email o área..." aria-label="Buscar formularios" className="w-full border-b border-gray-300 bg-transparent py-3 pl-10 pr-4 text-sm focus:border-[var(--verde-hoja)] focus:outline-none" /></div>
        <select value={filterEstado} onChange={(event) => setFilterEstado(event.target.value as FormularioSumateEstado | "")} className="border-b border-gray-300 bg-transparent px-3 py-3 text-sm focus:border-[var(--verde-hoja)] focus:outline-none" aria-label="Filtrar por estado"><option value="">Todos los estados</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </div>

      <div className="overflow-hidden border-t border-gray-300 bg-white">
        {filtered.length === 0 ? <div className="p-10 text-center text-sm text-gray-500">No se encontraron formularios.</div> : <div className="divide-y divide-gray-100">
          {filtered.map((item) => {
            const isOpen = openId === item.id;
            const wa = whatsappHref(item.telefono);
            return <article key={item.id} className="transition-colors hover:bg-gray-50/60">
              <div className="grid gap-4 px-4 py-4 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.75fr)_10rem_auto] md:items-center md:px-5">
                <button type="button" onClick={() => setOpenId(isOpen ? null : item.id)} className="flex min-w-0 items-start gap-3 text-left"><span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--verde-palido)] text-[var(--verde-hoja)]"><UserRound className="h-4 w-4" /></span><span className="min-w-0"><strong className="block truncate text-sm text-gray-950">{item.nombre}</strong><span className="block truncate text-xs text-gray-500">{item.email}</span></span></button>
                <div className="text-sm"><p className="font-medium text-gray-800">{item.area_interes}</p><p className="mt-0.5 text-xs text-gray-500">{item.disponibilidad}</p></div>
                <div className="text-xs text-gray-500">{new Date(item.creado_en).toLocaleDateString("es-AR")}<span className={`mt-1 inline-flex px-2 py-1 text-[11px] font-semibold ${statusClasses[item.estado]}`}>{statusLabels[item.estado]}</span></div>
                <button type="button" onClick={() => setOpenId(isOpen ? null : item.id)} className="justify-self-start p-2 text-gray-500 hover:text-gray-950 md:justify-self-end" aria-label={isOpen ? "Ocultar detalle" : "Ver detalle"}>{isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>
              </div>
              {isOpen && <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-5 md:px-16"><p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{item.mensaje}</p><div className="mt-5 flex flex-wrap items-center gap-2"><a href={`mailto:${item.email}`} className="inline-flex items-center gap-2 border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[var(--verde-hoja)]"><Mail className="h-3.5 w-3.5" />Email</a>{item.telefono && <a href={`tel:${item.telefono}`} className="inline-flex items-center gap-2 border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[var(--verde-hoja)]"><Phone className="h-3.5 w-3.5" />Llamar</a>}{wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[var(--verde-hoja)]"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>}<label className="ml-auto flex items-center gap-2 text-xs font-semibold text-gray-600">Estado<select value={item.estado} disabled={savingId === item.id} onChange={(event) => updateStatus(item.id, event.target.value as FormularioSumateEstado)} className="border border-gray-300 bg-white px-2 py-2 font-normal text-gray-800 focus:border-[var(--verde-hoja)] focus:outline-none">{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div></div>}
            </article>;
          })}
        </div>}
      </div>
    </div>
  );
}
