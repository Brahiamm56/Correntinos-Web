import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { orderAccess } from "./functions/order-access/resource";

defineBackend({ auth, data, orderAccess });
