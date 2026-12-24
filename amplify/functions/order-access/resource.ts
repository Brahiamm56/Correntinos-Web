import { defineFunction } from "@aws-amplify/backend";

export const orderAccess = defineFunction({
  name: "order-access",
  entry: "./handler.ts",
  runtime: 20,
});
