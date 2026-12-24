import { createServerRunner } from "@aws-amplify/adapter-nextjs";
import { generateServerClientUsingCookies } from "@aws-amplify/adapter-nextjs/data";
import { cookies } from "next/headers";
import { fetchAuthSession, fetchUserAttributes, getCurrentUser } from "aws-amplify/auth/server";
import outputs from "../../amplify_outputs.json";
import type { Schema } from "@amplify/data/resource";

export const { runWithAmplifyServerContext } = createServerRunner({
  config: outputs,
});

export const dataClient = generateServerClientUsingCookies<Schema>({
  config: outputs,
  cookies,
});

export type ServerIdentity = {
  id: string;
  email: string;
  name: string;
  image: string | null;
  role: "usuario" | "admin";
  isAdmin: boolean;
};

export async function getServerIdentity(): Promise<ServerIdentity | null> {
  return runWithAmplifyServerContext({
    nextServerContext: { cookies },
    operation: async (contextSpec) => {
      try {
        const [currentUser, attributes, session] = await Promise.all([
          getCurrentUser(contextSpec),
          fetchUserAttributes(contextSpec),
          fetchAuthSession(contextSpec),
        ]);
        const groups = session.tokens?.accessToken.payload["cognito:groups"];
        const isAdmin = Array.isArray(groups) && groups.includes("ADMINS");
        return {
          id: currentUser.userId,
          email: attributes.email || currentUser.username,
          name: attributes.name || attributes.email || currentUser.username,
          image: attributes.picture || null,
          role: isAdmin ? "admin" : "usuario",
          isAdmin,
        };
      } catch {
        return null;
      }
    },
  });
}

export async function requireAdmin() {
  const identity = await getServerIdentity();
  if (!identity) throw new Error("Necesitás iniciar sesión");
  if (!identity.isAdmin) throw new Error("Necesitás permisos de administrador");
  return identity;
}

export function assertDataResult<T>(result: { data?: T | null; errors?: unknown[] | null }): T {
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => String(error)).join(", "));
  }
  if (result.data == null) throw new Error("La operación no devolvió datos");
  return result.data;
}

export function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string") return (value as T) ?? fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function nowIso() {
  return new Date().toISOString();
}
