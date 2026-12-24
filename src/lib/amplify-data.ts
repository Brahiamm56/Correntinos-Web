/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";

import type {
  Categoria,
  Configuracion,
  Noticia,
  Orden,
  Producto,
  ProductoVariante,
  ProgramaDonacion,
  FormularioSumate,
  FormularioSumateEstado,
} from "@/types/database";
import {
  assertDataResult,
  dataClient,
  nowIso,
  parseJson,
  requireAdmin,
} from "@/lib/amplify-server";

const models = dataClient.models as any;
const userPool = { authMode: "userPool" as const };
type ProductWithCategory = Omit<Producto, "categoria"> & { categoria: Categoria | null };

const asIso = (value: unknown) =>
  typeof value === "string" && value ? value : new Date().toISOString();

function mapNoticia(row: any): Noticia {
  return {
    id: row.id,
    titulo: row.titulo,
    contenido: row.contenido,
    imagen_url: row.imagenUrl ?? null,
    fecha_creacion: asIso(row.fechaCreacion ?? row.createdAt),
    fecha_publicacion: row.fechaPublicacion ?? null,
    publicada: row.publicada ?? false,
    autor_id: row.autorId ?? null,
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

function mapCategoria(row: any): Categoria {
  return {
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion ?? null,
  };
}

function mapProducto(row: any, categoria?: Categoria | null): ProductWithCategory {
  return {
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion ?? null,
    precio: Number(row.precio ?? 0),
    stock: Number(row.stock ?? 0),
    variantes: parseJson<ProductoVariante[]>(row.variantes, []),
    imagen_url: row.imagenUrl ?? null,
    categoria_id: row.categoriaId ?? null,
    categoria: categoria ?? null,
    activo: row.activo ?? true,
    creado_en: asIso(row.creadoEn ?? row.createdAt),
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

function mapOrden(row: any): Orden {
  return {
    id: row.id,
    usuario_id: row.usuarioId ?? null,
    cliente_nombre: row.clienteNombre,
    cliente_email: row.clienteEmail,
    cliente_telefono: row.clienteTelefono,
    cliente_direccion: row.clienteDireccion,
    cliente_ciudad: row.clienteCiudad,
    productos: parseJson<Orden["productos"]>(row.productos, []),
    total: Number(row.total ?? 0),
    estado: (row.estado ?? "pendiente") as Orden["estado"],
    numero_orden: row.numeroOrden ?? "",
    creado_en: asIso(row.creadoEn ?? row.createdAt),
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

function mapConfiguracion(row: any): Configuracion {
  return {
    id: row.id,
    email_fundacion: row.emailFundacion ?? null,
    telefono_fundacion: row.telefonoFundacion ?? null,
    whatsapp_contacto: row.whatsappContacto ?? null,
    ubicacion_fundacion: row.ubicacionFundacion ?? null,
    direccion_retiro: row.direccionRetiro ?? null,
    instrucciones_pedido: row.instruccionesPedido ?? null,
    texto_home: row.textoHome ?? null,
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

function mapPrograma(row: any): ProgramaDonacion {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion ?? null,
    imagen_url: row.imagenUrl ?? null,
    link_mercadopago: row.linkMercadopago,
    activo: row.activo ?? true,
    orden: Number(row.orden ?? 0),
    creado_en: asIso(row.creadoEn ?? row.createdAt),
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

function mapFormularioSumate(row: any): FormularioSumate {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    telefono: row.telefono ?? null,
    area_interes: row.areaInteres,
    disponibilidad: row.disponibilidad,
    mensaje: row.mensaje,
    estado: (row.estado ?? "nuevo") as FormularioSumateEstado,
    creado_en: asIso(row.creadoEn ?? row.createdAt),
    actualizado_en: asIso(row.actualizadoEn ?? row.updatedAt),
  };
}

export async function listCategorias(): Promise<Categoria[]> {
  const result = await models.Categoria.list();
  const rows: any[] = result.data ?? [];
  return rows
    .map(mapCategoria)
    .sort((a: Categoria, b: Categoria) => a.nombre.localeCompare(b.nombre, "es"));
}

async function categoriesById(): Promise<Map<string, Categoria>> {
  const categories = await listCategorias();
  return new Map(categories.map((category) => [category.id, category]));
}

export async function listProductos({ activeOnly = false } = {}): Promise<ProductWithCategory[]> {
  const result = await models.Producto.list();
  const categories = await categoriesById();
  const rows: any[] = result.data ?? [];
  return rows
    .filter((row: any) => !activeOnly || row.activo)
    .map((row: any) => mapProducto(row, categories.get(row.categoriaId) ?? null))
    .sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

export async function getProducto(id: string): Promise<ProductWithCategory | null> {
  const result = await models.Producto.get({ id });
  if (!result.data) return null;
  const categories = await categoriesById();
  return mapProducto(result.data, categories.get(result.data.categoriaId) ?? null);
}

export async function listNoticias({ publishedOnly = false, limit, excludeId }: {
  publishedOnly?: boolean;
  limit?: number;
  excludeId?: string;
} = {}): Promise<Noticia[]> {
  const result = await models.Noticia.list();
  const sourceRows: any[] = result.data ?? [];
  const rows = sourceRows
    .filter((row: any) => !publishedOnly || row.publicada)
    .filter((row: any) => !excludeId || row.id !== excludeId)
    .map(mapNoticia)
    .sort((a: Noticia, b: Noticia) =>
      (b.fecha_publicacion ?? b.fecha_creacion).localeCompare(a.fecha_publicacion ?? a.fecha_creacion),
    );
  return typeof limit === "number" ? rows.slice(0, limit) : rows;
}

export async function getNoticia(id: string, publishedOnly = false) {
  const result = await models.Noticia.get({ id });
  if (!result.data || (publishedOnly && !result.data.publicada)) return null;
  return mapNoticia(result.data);
}

export async function listProgramasDonacion({ activeOnly = false } = {}): Promise<ProgramaDonacion[]> {
  const result = await models.ProgramaDonacion.list();
  const rows: any[] = result.data ?? [];
  return rows
    .filter((row: any) => !activeOnly || row.activo)
    .map(mapPrograma)
    .sort((a: ProgramaDonacion, b: ProgramaDonacion) =>
      a.orden - b.orden || b.creado_en.localeCompare(a.creado_en),
    );
}

export async function getConfiguracionRow(options: { admin?: boolean } = {}): Promise<Configuracion | null> {
  const result = await models.Configuracion.list(options.admin ? userPool : undefined);
  return (result.data ?? [])
    .map(mapConfiguracion)
    .sort((a: Configuracion, b: Configuracion) => b.actualizado_en.localeCompare(a.actualizado_en))[0] ?? null;
}

export async function listOrdenes(): Promise<Orden[]> {
  await requireAdmin();
  const result = await models.Orden.list(userPool);
  const rows: any[] = result.data ?? [];
  return rows
    .map(mapOrden)
    .sort((a: Orden, b: Orden) => b.creado_en.localeCompare(a.creado_en));
}

export async function getOrden(id: string) {
  await requireAdmin();
  const result = await models.Orden.get({ id }, userPool);
  return result.data ? mapOrden(result.data) : null;
}

export async function getOrdenesDeUsuario() {
  const result = await models.Orden.list(userPool);
  const rows: any[] = result.data ?? [];
  return rows
    .map(mapOrden)
    .sort((a: Orden, b: Orden) => b.creado_en.localeCompare(a.creado_en));
}

export async function createOrden(input: {
  usuario_id: string | null;
  cliente_nombre: string;
  cliente_email: string;
  cliente_telefono: string;
  cliente_direccion: string;
  cliente_ciudad: string;
  productos: Orden["productos"];
  total: number;
  numero_orden: string;
  authMode: "apiKey" | "userPool";
}) {
  const { authMode, ...payload } = input;
  const result = await models.Orden.create(
    {
      usuarioId: payload.usuario_id,
      clienteNombre: payload.cliente_nombre,
      clienteEmail: payload.cliente_email,
      clienteTelefono: payload.cliente_telefono,
      clienteDireccion: payload.cliente_direccion,
      clienteCiudad: payload.cliente_ciudad,
      productos: JSON.stringify(payload.productos),
      total: payload.total,
      estado: "pendiente",
      numeroOrden: payload.numero_orden,
      creadoEn: nowIso(),
      actualizadoEn: nowIso(),
    },
    { authMode },
  );
  return mapOrden(assertDataResult(result));
}

export async function createCategoria(payload: { nombre: string; descripcion: string | null }) {
  await requireAdmin();
  const result = await models.Categoria.create({
    nombre: payload.nombre,
    descripcion: payload.descripcion,
  }, userPool);
  return mapCategoria(assertDataResult(result));
}

export async function updateCategoria(id: string, payload: { nombre: string; descripcion: string | null }) {
  await requireAdmin();
  await models.Categoria.update({ id, nombre: payload.nombre, descripcion: payload.descripcion }, userPool);
}

export async function deleteCategoria(id: string) {
  await requireAdmin();
  await models.Categoria.delete({ id }, userPool);
}

export async function createProducto(payload: any) {
  await requireAdmin();
  const result = await models.Producto.create({
    nombre: payload.nombre,
    descripcion: payload.descripcion,
    precio: Number(payload.precio),
    stock: Number(payload.stock),
    variantes: JSON.stringify(payload.variantes ?? []),
    imagenUrl: payload.imagen_url,
    categoriaId: payload.categoria_id || null,
    activo: Boolean(payload.activo),
    creadoEn: nowIso(),
    actualizadoEn: nowIso(),
  }, userPool);
  return mapProducto(assertDataResult(result));
}

export async function updateProducto(id: string, payload: any) {
  await requireAdmin();
  const result = await models.Producto.update({
    id,
    nombre: payload.nombre,
    descripcion: payload.descripcion,
    precio: Number(payload.precio),
    stock: Number(payload.stock),
    variantes: JSON.stringify(payload.variantes ?? []),
    imagenUrl: payload.imagen_url,
    categoriaId: payload.categoria_id || null,
    activo: Boolean(payload.activo),
    actualizadoEn: nowIso(),
  }, userPool);
  return mapProducto(assertDataResult(result));
}

export async function deleteProducto(id: string) {
  await requireAdmin();
  await models.Producto.delete({ id }, userPool);
}

export async function reserveProductoStock(productId: string, quantity: number) {
  const result = await (dataClient.mutations as any).reserveProductoStock({ productId, quantity });
  return assertDataResult(result);
}

export async function createNoticia(payload: any, autorId: string) {
  await requireAdmin();
  const result = await models.Noticia.create({
    titulo: payload.titulo,
    contenido: payload.contenido,
    imagenUrl: payload.imagen_url,
    publicada: Boolean(payload.publicada),
    fechaPublicacion: payload.fecha_publicacion,
    fechaCreacion: nowIso(),
    actualizadoEn: nowIso(),
    autorId,
  }, userPool);
  return mapNoticia(assertDataResult(result));
}

export async function updateNoticia(id: string, payload: any) {
  await requireAdmin();
  const result = await models.Noticia.update({
    id,
    titulo: payload.titulo,
    contenido: payload.contenido,
    imagenUrl: payload.imagen_url,
    publicada: Boolean(payload.publicada),
    fechaPublicacion: payload.fecha_publicacion,
    actualizadoEn: nowIso(),
  }, userPool);
  return mapNoticia(assertDataResult(result));
}

export async function deleteNoticia(id: string) {
  await requireAdmin();
  await models.Noticia.delete({ id }, userPool);
}

export async function createProgramaDonacion(payload: any) {
  await requireAdmin();
  const result = await models.ProgramaDonacion.create({
    titulo: payload.titulo,
    descripcion: payload.descripcion,
    imagenUrl: payload.imagen_url,
    linkMercadopago: payload.link_mercadopago,
    activo: Boolean(payload.activo),
    orden: Number(payload.orden ?? 0),
    creadoEn: nowIso(),
    actualizadoEn: nowIso(),
  }, userPool);
  return mapPrograma(assertDataResult(result));
}

export async function updateProgramaDonacion(id: string, payload: any) {
  await requireAdmin();
  const result = await models.ProgramaDonacion.update({
    id,
    titulo: payload.titulo,
    descripcion: payload.descripcion,
    imagenUrl: payload.imagen_url,
    linkMercadopago: payload.link_mercadopago,
    activo: Boolean(payload.activo),
    orden: Number(payload.orden ?? 0),
    actualizadoEn: nowIso(),
  }, userPool);
  return mapPrograma(assertDataResult(result));
}

export async function deleteProgramaDonacion(id: string) {
  await requireAdmin();
  await models.ProgramaDonacion.delete({ id }, userPool);
}

export async function updateOrdenProcesada(id: string) {
  await requireAdmin();
  await models.Orden.update({ id, estado: "procesado", actualizadoEn: nowIso() }, userPool);
}

export async function createFormularioSumate(payload: {
  nombre: string;
  email: string;
  telefono?: string | null;
  area_interes: string;
  disponibilidad: string;
  mensaje: string;
}) {
  const result = await models.FormularioSumate.create({
    nombre: payload.nombre,
    email: payload.email,
    telefono: payload.telefono || null,
    areaInteres: payload.area_interes,
    disponibilidad: payload.disponibilidad,
    mensaje: payload.mensaje,
    estado: "nuevo",
    creadoEn: nowIso(),
    actualizadoEn: nowIso(),
  }, { authMode: "apiKey" });
  return mapFormularioSumate(assertDataResult(result));
}

export async function listFormulariosSumate(): Promise<FormularioSumate[]> {
  await requireAdmin();
  const result = await models.FormularioSumate.list(userPool);
  const rows: any[] = result.data ?? [];
  return rows
    .map(mapFormularioSumate)
    .sort((a: FormularioSumate, b: FormularioSumate) => b.creado_en.localeCompare(a.creado_en));
}

export async function updateFormularioSumateEstado(id: string, estado: FormularioSumateEstado) {
  await requireAdmin();
  const result = await models.FormularioSumate.update({
    id,
    estado,
    actualizadoEn: nowIso(),
  }, userPool);
  return mapFormularioSumate(assertDataResult(result));
}

export async function createConfiguracion(payload: any) {
  await requireAdmin();
  const result = await models.Configuracion.create({
    singletonKey: true,
    emailFundacion: payload.email_fundacion,
    telefonoFundacion: payload.telefono_fundacion,
    whatsappContacto: payload.whatsapp_contacto,
    ubicacionFundacion: payload.ubicacion_fundacion,
    direccionRetiro: payload.direccion_retiro,
    instruccionesPedido: payload.instrucciones_pedido,
    textoHome: payload.texto_home,
    actualizadoEn: nowIso(),
  }, userPool);
  return mapConfiguracion(assertDataResult(result));
}

export async function updateConfiguracion(id: string, payload: any) {
  await requireAdmin();
  const result = await models.Configuracion.update({
    id,
    emailFundacion: payload.email_fundacion,
    telefonoFundacion: payload.telefono_fundacion,
    whatsappContacto: payload.whatsapp_contacto,
    ubicacionFundacion: payload.ubicacion_fundacion,
    direccionRetiro: payload.direccion_retiro,
    instruccionesPedido: payload.instrucciones_pedido,
    textoHome: payload.texto_home,
    actualizadoEn: nowIso(),
  }, userPool);
  return mapConfiguracion(assertDataResult(result));
}
