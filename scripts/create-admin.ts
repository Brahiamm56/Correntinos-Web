import {
  AdminAddUserToGroupCommand,
  AdminCreateUserCommand,
  AdminGetUserCommand,
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider";
import outputs from "../amplify_outputs.json";

function readArg(flag: string) {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const email = readArg("--email") || process.env.ADMIN_EMAIL || "admin@correntinosclim.org";
const password = readArg("--password") || process.env.ADMIN_PASSWORD;
const name = readArg("--nombre") || process.env.ADMIN_NOMBRE || "Administrador Correntinos";
const userPoolId = outputs.auth?.user_pool_id;
const region = outputs.auth?.aws_region;

if (!password) throw new Error("Indicá --password o ADMIN_PASSWORD para crear el administrador.");
if (!userPoolId || !region) {
  throw new Error("No existe amplify_outputs.json desplegado. Ejecutá primero `npx ampx sandbox` o el deploy de Amplify.");
}

const client = new CognitoIdentityProviderClient({ region });

async function ensureAdmin() {
  try {
    await client.send(new AdminGetUserCommand({ UserPoolId: userPoolId, Username: email }));
    await client.send(new AdminSetUserPasswordCommand({
      UserPoolId: userPoolId,
      Username: email,
      Password: password,
      Permanent: true,
    }));
    console.log(`Usuario existente actualizado: ${email}`);
  } catch (error) {
    const errorName = error && typeof error === "object" && "name" in error ? String(error.name) : "";
    if (errorName !== "UserNotFoundException") throw error;
    await client.send(new AdminCreateUserCommand({
      UserPoolId: userPoolId,
      Username: email,
      MessageAction: "SUPPRESS",
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "email_verified", Value: "true" },
        { Name: "name", Value: name },
      ],
    }));
    await client.send(new AdminSetUserPasswordCommand({
      UserPoolId: userPoolId,
      Username: email,
      Password: password,
      Permanent: true,
    }));
    console.log(`Usuario administrador creado: ${email}`);
  }

  await client.send(new AdminAddUserToGroupCommand({
    UserPoolId: userPoolId,
    Username: email,
    GroupName: "ADMINS",
  }));
  console.log("Grupo ADMINS asignado.");
}

ensureAdmin().catch((error) => {
  console.error("No se pudo configurar el administrador:", error);
  process.exitCode = 1;
});
