"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Edit, ExternalLink, Eye, EyeOff, Heart, Plus, Search, Trash2 } from "lucide-react";
import {
  createProgramaDonacion,
  deleteProgramaDonacion,
  getProgramasDonacion,
  toggleProgramaDonacionActivo,
  updateProgramaDonacion,
} from "./actions";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Drawer from "@/components/admin/Drawer";
import ImageUpload from "@/components/admin/ImageUpload";
import type { ProgramaDonacion } from "@/types/database";

interface DrawerState {
  open: boolean;
  mode: "create" | "edit";
  item: ProgramaDonacion | null;
}

const emptyForm = {
  titulo: "",
  descripcion: "",
  imagen_url: "",
  link_mercadopago: "",
  activo: true,
  orden: 0,
};

export default function AdminDonacionesPage() {
  const [programas, setProgramas] = useState<ProgramaDonacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, mode: "create", item: null });
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProgramaDonacion | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function refreshProgramas() {
    const { data, error } = await getProgramasDonacion();
    if (error) {
      setSaveError(error);
      setProgramas([]);
      setLoading(false);
      return;
    }
    setProgramas(data);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await getProgramasDonacion();
      if (!active) return;
      if (error) {
        setSaveError(error);
        setProgramas([]);
      } else {
        setProgramas(data);
      }
      setLoading(false);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setForm(emptyForm);
    setSaveError("");
    setDrawer({ open: true, mode: "create", item: null });
  }

  function openEdit(item: ProgramaDonacion) {
    setForm({
      titulo: item.titulo,
      descripcion: item.descripcion ?? "",
      imagen_url: item.imagen_url ?? "",
      link_mercadopago: item.link_mercadopago,
      activo: item.activo,
      orden: item.orden,
    });
    setSaveError("");
    setDrawer({ open: true, mode: "edit", item });
  }

  function closeDrawer() {
    setDrawer((d) => ({ ...d, open: false }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titulo.trim() || !form.link_mercadopago.trim()) {
      setSaveError("El título y el link de Mercado Pago son obligatorios.");
      return;
    }
    setSaving(true);
    setSaveError("");

    const payload = {
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim() || null,
      imagen_url: form.imagen_url.trim() || null,
      link_mercadopago: form.link_mercadopago.trim(),
      activo: form.activo,
      orden: Number(form.orden) || 0,
    };

    const result =
      drawer.mode === "create"
        ? await createProgramaDonacion(payload)
        : drawer.item
          ? await updateProgramaDonacion(drawer.item.id, payload)
          : { error: "Programa no encontrado" };

    if (result.error) {
      setSaveError(result.error);
      setSaving(false);
      return;
    }

    await refreshProgramas();
    closeDrawer();
    setSaving(false);
  }

  async function handleToggle(item: ProgramaDonacion) {
    const result = await toggleProgramaDonacionActivo(item.id, item.activo);
    if (result.error) {
      setSaveError(result.error);
      return;
    }
    await refreshProgramas();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await deleteProgramaDonacion(deleteTarget.id);
    if (result.error) {
      setSaveError(result.error);
      setDeleting(false);
      return;
    }
    setProgramas((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleting(false);
    setDeleteTarget(null);
  }

  const filtered = programas.filter((p) =>
    p.titulo.toLowerCase().includes(search.toLowerCase()) ||
    (p.descripcion ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-gray-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Sitio público</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-950">Programas de donación</h1>
          <p className="mt-1 text-sm text-gray-500">
            Creá y gestioná los programas que se muestran en Donaciones con su link directo a Mercado Pago.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[var(--verde-profundo)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--verde-hoja)]"
        >
          <Plus className="h-4 w-4" />
          Nuevo programa
        </button>
      </div>

      {saveError && !drawer.open && (
        <div role="alert" className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
          {saveError}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar programa..."
          aria-label="Buscar programa de donación"
          className="w-full border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 focus:border-[var(--verde-profundo)] focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Cargando programas de donación...
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-gray-200 bg-white p-12 text-center">
          <Heart className="mx-auto h-8 w-8 text-gray-300" />
          <p className="mt-3 text-sm font-semibold text-gray-700">
            {search ? "No hay programas que coincidan con tu búsqueda." : "Todavía no creaste programas de donación."}
          </p>
          {!search && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-2 bg-[var(--verde-profundo)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--verde-hoja)]"
            >
              <Plus className="h-4 w-4" /> Crear el primero
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-bold uppercase tracking-[0.06em] text-gray-500">
                <th className="px-4 py-3">Programa</th>
                <th className="px-4 py-3">Link Mercado Pago</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden border border-gray-200 bg-gray-100">
                        {item.imagen_url ? (
                          <Image
                            src={item.imagen_url}
                            alt={item.titulo}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-400">
                            <Heart className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-950">{item.titulo}</p>
                        {item.descripcion && (
                          <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-gray-500">
                            {item.descripcion}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <a
                      href={item.link_mercadopago}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-[16rem] items-center gap-1.5 truncate text-xs font-medium text-[var(--verde-hoja)] hover:underline"
                    >
                      <span className="truncate">{item.link_mercadopago}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleToggle(item)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold ${
                        item.activo
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.activo ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {item.activo ? "Visible" : "Oculto"}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 text-gray-500 transition-colors hover:text-[var(--verde-profundo)]"
                        aria-label={`Editar ${item.titulo}`}
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="p-1.5 text-gray-500 transition-colors hover:text-red-600"
                        aria-label={`Eliminar ${item.titulo}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer
        open={drawer.open}
        onClose={closeDrawer}
        title={drawer.mode === "create" ? "Nuevo programa de donación" : "Editar programa de donación"}
      >
        <form onSubmit={handleSave} className="space-y-5">
          {saveError && (
            <div role="alert" className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-sm text-red-700">
              {saveError}
            </div>
          )}

          <div>
            <label htmlFor="donacion-titulo" className="mb-1.5 block text-sm font-semibold text-gray-800">
              Título del programa *
            </label>
            <input
              id="donacion-titulo"
              type="text"
              required
              value={form.titulo}
              onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
              placeholder="Ej: Reforestación de humedales en Corrientes"
              className="w-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--verde-profundo)] focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-gray-800">
              Portada
            </span>
            <ImageUpload
              value={form.imagen_url}
              onChange={(url) => setForm((f) => ({ ...f, imagen_url: url }))}
            />
          </div>

          <div>
            <label htmlFor="donacion-descripcion" className="mb-1.5 block text-sm font-semibold text-gray-800">
              Breve descripción <span className="font-normal text-gray-400">(opcional)</span>
            </label>
            <textarea
              id="donacion-descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              placeholder="Contá brevemente qué sostiene este programa..."
              className="w-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--verde-profundo)] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="donacion-link" className="mb-1.5 block text-sm font-semibold text-gray-800">
              Link de Mercado Pago *
            </label>
            <input
              id="donacion-link"
              type="url"
              required
              value={form.link_mercadopago}
              onChange={(e) => setForm((f) => ({ ...f, link_mercadopago: e.target.value }))}
              placeholder="https://link.mercadopago.com.ar/..."
              className="w-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--verde-profundo)] focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">
              Al hacer clic en Donar en el sitio público, las personas irán directamente a este enlace de Mercado Pago.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="donacion-orden" className="mb-1.5 block text-sm font-semibold text-gray-800">
                Orden de aparición
              </label>
              <input
                id="donacion-orden"
                type="number"
                value={form.orden}
                onChange={(e) => setForm((f) => ({ ...f, orden: Number(e.target.value) || 0 }))}
                className="w-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[var(--verde-profundo)] focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-gray-800">
                <input
                  type="checkbox"
                  checked={form.activo}
                  onChange={(e) => setForm((f) => ({ ...f, activo: e.target.checked }))}
                  className="h-4 w-4 accent-[var(--verde-profundo)]"
                />
                Visible en el sitio público
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={closeDrawer}
              className="border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--verde-profundo)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--verde-hoja)] disabled:opacity-60"
            >
              {saving ? "Guardando..." : drawer.mode === "create" ? "Crear programa" : "Guardar cambios"}
            </button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        busy={deleting}
        title="Eliminar programa de donación"
        description={
          deleteTarget
            ? `¿Seguro que querés eliminar "${deleteTarget.titulo}"? Dejará de mostrarse en la página de donaciones.`
            : ""
        }
        confirmLabel="Eliminar"
      />
    </div>
  );
}
