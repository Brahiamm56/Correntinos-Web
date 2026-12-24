import { defineAuth } from "@aws-amplify/backend";

/**
 * Cognito replaces the former Better Auth/PostgreSQL session tables.
 * Administrators are managed through the ADMINS Cognito group.
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  groups: ["ADMINS"],
});
