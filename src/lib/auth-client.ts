"use client";

import {
  confirmSignUp,
  confirmSignIn,
  fetchAuthSession,
  fetchUserAttributes,
  getCurrentUser,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  signUp as amplifySignUp,
  updateUserAttributes,
} from "aws-amplify/auth";

type AuthUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
  role: "usuario" | "admin";
};

async function buildUser(): Promise<AuthUser> {
  const [currentUser, attributes, session] = await Promise.all([
    getCurrentUser(),
    fetchUserAttributes(),
    fetchAuthSession(),
  ]);
  const groups = session.tokens?.accessToken.payload["cognito:groups"];
  const isAdmin = Array.isArray(groups) && groups.includes("ADMINS");
  return {
    id: currentUser.userId,
    email: attributes.email || currentUser.username,
    name: attributes.name || attributes.email || currentUser.username,
    image: attributes.picture || null,
    role: isAdmin ? "admin" : "usuario",
  };
}

export const authClient = {
  getSession: async () => {
    try {
      return { data: { user: await buildUser() }, error: null };
    } catch {
      return { data: null, error: null };
    }
  },
  signIn: {
    email: async ({ email, password }: { email: string; password: string }) => {
      try {
        const result = await amplifySignIn({ username: email, password });
        return {
          data: { user: result.isSignedIn ? await buildUser() : null, nextStep: result.nextStep },
          error: null,
        };
      } catch (error) {
        return { data: null, error: { message: error instanceof Error ? error.message : "Error al iniciar sesión" } };
      }
    },
  },
  completeNewPassword: async (newPassword: string) => {
    try {
      const result = await confirmSignIn({ challengeResponse: newPassword });
      return {
        data: { user: result.isSignedIn ? await buildUser() : null, nextStep: result.nextStep },
        error: null,
      };
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : "No se pudo actualizar la contraseña" } };
    }
  },
  signUp: {
    email: async ({ name, email, password }: { name: string; email: string; password: string }) => {
      try {
        const result = await amplifySignUp({
          username: email,
          password,
          options: { userAttributes: { email, name }, autoSignIn: true },
        });
        return { data: result, error: null };
      } catch (error) {
        return { data: null, error: { message: error instanceof Error ? error.message : "Error al crear la cuenta" } };
      }
    },
  },
  confirmSignUp: async (email: string, confirmationCode: string) => {
    try {
      const result = await confirmSignUp({ username: email, confirmationCode });
      return { data: result, error: null };
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : "Código inválido" } };
    }
  },
  updateName: async (name: string) => {
    try {
      await updateUserAttributes({ userAttributes: { name } });
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "No se pudo actualizar el nombre" };
    }
  },
  signOut: async () => {
    await amplifySignOut();
  },
};

export const signIn = authClient.signIn;
export const signUp = authClient.signUp;
export const signOut = authClient.signOut;
