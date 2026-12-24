import { defineBackend } from "@aws-amplify/backend";
import { auth } from "./auth/resource.js";
import { data } from "./data/resource.js";
import { orderAccess } from "./functions/order-access/resource.js";

defineBackend({ auth, data, orderAccess });
