import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { orderAccess } from "../functions/order-access/resource.js";

const schema = a.schema({
  Perfil: a
    .model({
      id: a.id().required(),
      email: a.string().required(),
      nombre: a.string(),
      fotoPerfil: a.string(),
      rol: a.enum(["usuario", "admin"]),
    })
    .authorization((allow) => [allow.owner(), allow.groups(["ADMINS"])]),

  Noticia: a
    .model({
      titulo: a.string().required(),
      contenido: a.string().required(),
      imagenUrl: a.string(),
      fechaCreacion: a.datetime(),
      fechaPublicacion: a.datetime(),
      publicada: a.boolean().required(),
      autorId: a.string(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  Categoria: a
    .model({
      nombre: a.string().required(),
      descripcion: a.string(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  Producto: a
    .model({
      nombre: a.string().required(),
      descripcion: a.string(),
      precio: a.float().required(),
      stock: a.integer().required(),
      variantes: a.json(),
      imagenUrl: a.string(),
      categoriaId: a.id(),
      activo: a.boolean().required(),
      creadoEn: a.datetime(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  Orden: a
    .model({
      usuarioId: a.string(),
      clienteNombre: a.string().required(),
      clienteEmail: a.string().required(),
      clienteTelefono: a.string().required(),
      clienteDireccion: a.string().required(),
      clienteCiudad: a.string().required(),
      productos: a.json().required(),
      total: a.float().required(),
      estado: a.enum(["pendiente", "procesado"]),
      numeroOrden: a.string().required(),
      creadoEn: a.datetime(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["create"]),
      allow.owner().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  Configuracion: a
    .model({
      singletonKey: a.boolean().required(),
      emailFundacion: a.string(),
      telefonoFundacion: a.string(),
      whatsappContacto: a.string(),
      ubicacionFundacion: a.string(),
      direccionRetiro: a.string(),
      instruccionesPedido: a.string(),
      textoHome: a.string(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  ProgramaDonacion: a
    .model({
      titulo: a.string().required(),
      descripcion: a.string(),
      imagenUrl: a.string(),
      linkMercadopago: a.string().required(),
      activo: a.boolean().required(),
      orden: a.integer().required(),
      creadoEn: a.datetime(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["read"]),
      allow.groups(["ADMINS"]),
    ]),

  FormularioSumate: a
    .model({
      nombre: a.string().required(),
      email: a.string().required(),
      telefono: a.string(),
      areaInteres: a.string().required(),
      disponibilidad: a.string().required(),
      mensaje: a.string().required(),
      estado: a.enum(["nuevo", "en_revision", "contactado", "cerrado"]),
      creadoEn: a.datetime(),
      actualizadoEn: a.datetime(),
    })
    .authorization((allow) => [
      allow.publicApiKey().to(["create"]),
      allow.groups(["ADMINS"]),
    ]),

  StockReservation: a.customType({
    productId: a.id().required(),
    stock: a.integer().required(),
  }),

  reserveProductoStock: a
    .mutation()
    .arguments({
      productId: a.id().required(),
      quantity: a.integer().required(),
    })
    .returns(a.ref("StockReservation"))
    .authorization((allow) => allow.publicApiKey())
    .handler(a.handler.function(orderAccess)),
}).authorization((allow) => [allow.resource(orderAccess)]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "apiKey",
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});
