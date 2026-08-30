import { pbkdf2Sync, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const args = parseArgs(process.argv.slice(2));
loadEnvFile(".env.local");

const tenantId = requiredEnv("ENTRA_TENANT_ID");
const clientId = requiredEnv("ENTRA_CLIENT_ID");
const clientSecret = requiredEnv("ENTRA_CLIENT_SECRET");
const siteId = requiredEnv("SHAREPOINT_SITE_ID");
const listName = process.env.SP_LIST_PORTAL_USERS || "PortalUsers";

const username = arg(args, "username", 0) || process.env.BOOTSTRAP_HR_USERNAME;
const password = arg(args, "password", 1) || process.env.BOOTSTRAP_HR_PASSWORD;
const email = arg(args, "email", 2) || process.env.BOOTSTRAP_HR_EMAIL;
const displayName = arg(args, "displayName", 3) || process.env.BOOTSTRAP_HR_DISPLAY_NAME || username;
const role = arg(args, "role", 4) || process.env.BOOTSTRAP_HR_ROLE || "HR";

if (!username || !password || !email || !displayName) {
  throw new Error("Missing user details. Pass --username, --password, --email, --displayName, and --role.");
}

const accessToken = await getAccessToken();
const list = await getList(accessToken);
await ensureUserDoesNotExist(accessToken, list.id, username);
await createUser(accessToken, list.id);

console.log("");
console.log("SharePoint portal user created.");
console.log(`Username: ${username}`);
console.log(`Email: ${email}`);
console.log(`DisplayName: ${displayName}`);
console.log(`Role: ${role}`);

async function getList(accessToken) {
  const response = await graphRequest(accessToken, `/sites/${encodeURIComponent(siteId)}/lists/${encodeURIComponent(listName)}`);
  return response;
}

async function ensureUserDoesNotExist(accessToken, listId, portalUsername) {
  const response = await graphRequest(
    accessToken,
    `/sites/${encodeURIComponent(siteId)}/lists/${listId}/items?expand=fields($select=PortalUsername,Title)&$top=5000`
  );

  const exists = response.value.some((item) => normalize(item.fields?.PortalUsername || item.fields?.Title) === normalize(portalUsername));
  if (exists) {
    throw new Error(`Portal username already exists in SharePoint: ${portalUsername}`);
  }
}

async function createUser(accessToken, listId) {
  const { hash, salt } = hashPassword(password);
  const now = new Date().toISOString();

  await graphRequest(accessToken, `/sites/${encodeURIComponent(siteId)}/lists/${listId}/items`, {
    method: "POST",
    body: {
      fields: {
        Title: username,
        UserID: `USR-${Date.now()}`,
        PortalUsername: username,
        Email: email,
        DisplayName: displayName,
        Role: role,
        Status: "Active",
        PasswordHash: hash,
        PasswordSalt: salt,
        MustChangePassword: false,
        CreatedDate: now
      }
    }
  });
}

function hashPassword(plainTextPassword) {
  const salt = randomBytes(16).toString("base64");
  const hash = pbkdf2Sync(plainTextPassword, salt, 210000, 32, "sha256").toString("base64");
  return { hash, salt };
}

async function getAccessToken() {
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    scope: "https://graph.microsoft.com/.default",
    grant_type: "client_credentials"
  });

  const response = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  if (!response.ok) {
    throw new Error(`Token request failed: ${response.status} ${response.statusText} ${await response.text()}`);
  }

  return (await response.json()).access_token;
}

async function graphRequest(accessToken, path, options = {}) {
  const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (!response.ok) {
    throw new Error(`Graph request failed: ${response.status} ${response.statusText} ${await response.text()}`);
  }

  return response.status === 204 ? null : response.json();
}

function parseArgs(argv) {
  const parsed = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index];
    if (!current.startsWith("--")) {
      parsed._.push(current);
      continue;
    }

    const key = current.slice(2);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      parsed[key] = true;
      continue;
    }

    parsed[key] = value;
    index += 1;
  }
  return parsed;
}

function arg(parsedArgs, name, position) {
  return parsedArgs[name] || parsedArgs._[position];
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} in .env.local`);
  }
  return value;
}

function loadEnvFile(filename) {
  const envPath = resolve(process.cwd(), filename);
  if (!existsSync(envPath)) {
    return;
  }

  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}
