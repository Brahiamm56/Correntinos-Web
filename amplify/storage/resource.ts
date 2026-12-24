import { defineStorage } from "@aws-amplify/backend";

/**
 * Publicly readable media for the site, writable only by administrators.
 * The app stores the object path and resolves it through /api/media so that
 * S3 credentials and expiring URLs never reach the database or public HTML.
 */
export const storage = defineStorage({
  name: "correntinosMedia",
  isDefault: true,
  access: (allow) => ({
    "public/*": [
      allow.guest.to(["read"]),
      allow.groups(["ADMINS"]).to(["read", "write", "delete"]),
    ],
  }),
});
