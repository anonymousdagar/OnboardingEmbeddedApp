# Phase 7 SharePoint Integration Setup

This project supports two providers:

```env
DATA_PROVIDER=mock
DATA_PROVIDER=sharepoint
```

Keep `DATA_PROVIDER=mock` until the Entra app and SharePoint site are provisioned.

## What Can Be Automated Here

The repository includes scripts to help create:

- Entra app registration.
- SharePoint site.
- SharePoint lists.
- SharePoint document libraries.
- Base document library folders.
- `Sites.Selected` site permission grant.
- Portal-local HR and employee users in the `PortalUsers` list.

The connected SharePoint tool available in this chat can resolve existing sites and create folders, but it does not expose tenant site creation or list/library provisioning. Use the PowerShell scripts below for full provisioning.

## Step 1: Register Entra App

Run from the project root:

```powershell
.\scripts\register-entra-app.ps1 -TenantId "<tenant-id>"
```

Copy the output into `.env.local`:

```env
ENTRA_TENANT_ID=
ENTRA_CLIENT_ID=
ENTRA_CLIENT_SECRET=
```

In Azure Portal, add Microsoft Graph application permission to the runtime app:

```text
Sites.Selected
```

Then grant admin consent.

For schema provisioning and cleanup, you can use a separate app registration with stronger permissions, for example `EOS PnP Provisioning`. Add its client id and secret to `.env.local`:

```env
PROVISIONING_ENTRA_CLIENT_ID=<EOS PnP Provisioning application client id>
PROVISIONING_ENTRA_CLIENT_SECRET=<EOS PnP Provisioning client secret value>
```

Use `PROVISIONING_ENTRA_TENANT_ID` only if this app belongs to a different tenant. The provisioning app needs Microsoft Graph application permissions that can create/update SharePoint lists and libraries, such as `Sites.FullControl.All`, or `Sites.Selected` plus a site grant with the `fullcontrol` role.

## Step 2: Create SharePoint Site, Lists, Libraries, Folders

Run this one-command bootstrap when you want the script to create the site and apply the latest app schema.

For a provisioning app registration with full-control access, use app-only auth:

```powershell
npm run sharepoint:provision -- `
  --tenantName "<tenant-name-without-.onmicrosoft.com>" `
  --tenantId "<tenant-id>" `
  --clientId "<provisioning-app-client-id>" `
  --clientSecret "<provisioning-app-client-secret>" `
  --owner "<site-owner-upn>"
```

`Owner` should be an admin/user UPN such as `you@yourdomain.com`. The script uses it only as the SharePoint site owner for the newly created site.

If you prefer interactive PnP device login, use the fallback PnP command:

```powershell
npm run sharepoint:provision:pnp -- `
  -TenantName "<tenant-name-without-.onmicrosoft.com>" `
  -ClientId "<pnp-client-id>"
```

Add `-Prune` to remove old client-only artifacts after you confirm the employee onboarding portal is working:

```powershell
npm run sharepoint:provision -- `
  --tenantName "<tenant-name-without-.onmicrosoft.com>" `
  --tenantId "<tenant-id>" `
  --clientId "<provisioning-app-client-id>" `
  --clientSecret "<provisioning-app-client-secret>" `
  --owner "<site-owner-upn>" `
  --prune
```

The script prints the `SHAREPOINT_HOSTNAME`, `SHAREPOINT_SITE_URL`, and Graph-compatible `SHAREPOINT_SITE_ID` values for `.env.local`.

The older provisioning script is still available if you need the original config-file driven flow:

```powershell
.\scripts\provision-sharepoint.ps1 -TenantName "<tenant-name-without-.onmicrosoft.com>" -ClientId "<pnp-client-id>"
```

Example:

```powershell
.\scripts\provision-sharepoint.ps1 -TenantName "contoso" -ClientId "<pnp-client-id>"
```

This creates:

- `/sites/OnboardingPortal`
- Lists defined in `config/sharepoint-provisioning.json`
- `PortalUsers`, which stores portal usernames, roles, status, password salts, and password hashes
- Libraries:
  - `Onboarding Documents`
  - `Company Policies`
  - `Training Resources`
- Folder structure for employee/client onboarding documents, policies, and training resources.

## Step 3: Get SharePoint Site ID

Use Microsoft Graph Explorer or Graph PowerShell:

```http
GET https://graph.microsoft.com/v1.0/sites/<tenant>.sharepoint.com:/sites/OnboardingPortal
```

Copy the returned `id`.

Set:

```env
SHAREPOINT_HOSTNAME=<tenant>.sharepoint.com
SHAREPOINT_SITE_URL=https://<tenant>.sharepoint.com/sites/OnboardingPortal
SHAREPOINT_SITE_ID=<returned-site-id>
```

## Step 4: Grant Sites.Selected Access

Run:

```powershell
.\scripts\grant-sites-selected.ps1 `
  -TenantId "<tenant-id>" `
  -SiteId "<site-id>" `
  -ApplicationClientId "<entra-client-id>"
```

This grants the app write access only to the onboarding site.

For schema creation/deletion through Graph, use fullcontrol:

```powershell
.\scripts\grant-sites-selected.ps1 `
  -TenantId "<tenant-id>" `
  -SiteId "<site-id>" `
  -ApplicationClientId "<entra-client-id>" `
  -Role "fullcontrol"
```

Then sync the employee-only SharePoint schema and prune old client artifacts:

```powershell
npm run sharepoint:sync -- --prune
```

This keeps employee onboarding lists/libraries and deletes:

- `Clients`
- `Services`
- `Onboarding Documents/Clients`
- `Training Resources/Training/ClientOrientation`

## Step 5: Switch Provider

After `.env.local` is configured:

```env
DATA_PROVIDER=sharepoint
PORTAL_SESSION_SECRET=<long-random-secret>
```

Restart the dev server.

## Step 6: Add Your First HR Portal User

HR users are added to the SharePoint `PortalUsers` list. This does not create an Entra user and does not grant SharePoint access.

If Microsoft blocks PnP/device-code login with error `530035`, use a temporary bootstrap HR login for local testing by adding this to `.env.local`:

```env
BOOTSTRAP_HR_USERNAME=hr.admin
BOOTSTRAP_HR_PASSWORD=ChangeMe@12345
BOOTSTRAP_HR_EMAIL=pankajdagar@alpharule.onmicrosoft.com
BOOTSTRAP_HR_DISPLAY_NAME=HR Admin
BOOTSTRAP_HR_ROLE=HR
```

Restart the dev server, then login at `/login` with that username and password. Remove these values after `PortalUsers` is provisioned and a real HR portal user exists.

If you already have `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, and `SHAREPOINT_SITE_ID` configured in `.env.local`, you can create the `PortalUsers` list and first HR user without PnP device login. If `PROVISIONING_ENTRA_CLIENT_ID` and `PROVISIONING_ENTRA_CLIENT_SECRET` are present, this command uses that app for the SharePoint write:

```powershell
npm run bootstrap:hr -- `
  --username "hr.admin" `
  --password "ChangeMe@12345" `
  --email "pankajdagar@alpharule.onmicrosoft.com" `
  --displayName "HR Admin" `
  --role "HR"
```

This uses your own app registration through Microsoft Graph app-only authentication. It does not use the Microsoft Azure PowerShell app id and does not create an Entra user.

Run:

```powershell
.\scripts\add-portal-user.ps1 `
  -TenantName "<tenant-name-without-.onmicrosoft.com>" `
  -ClientId "<pnp-client-id>" `
  -Username "hr.admin" `
  -Password "ChangeMe@12345" `
  -Email "hr@yourdomain.com" `
  -DisplayName "HR Admin" `
  -Role "HR"
```

Then login at:

```text
http://127.0.0.1:3000/login
```

Use:

```text
Username: hr.admin
Password: ChangeMe@12345
```

After login, HR can open `/hr/employees/new` and create employee portal users.

## Step 7: Health Check

Open:

```text
http://127.0.0.1:3000/api/admin/sharepoint/health
```

Expected result:

```json
{
  "ok": true,
  "site": {
    "id": "...",
    "displayName": "Embedded Onboarding Systems"
  },
  "libraries": [
    "Documents",
    "Onboarding Documents",
    "Company Policies",
    "Training Resources"
  ]
}
```

## Current Phase 7 Scope

Implemented:

- Server-side Graph token acquisition.
- Token caching.
- Retry/backoff for throttling and transient Graph failures.
- SharePoint list read repositories.
- SharePoint document library read repository.
- SharePoint health check endpoint.
- Provisioning scripts.
- Portal-local login using hashed passwords in SharePoint.
- HR-only employee portal user creation.
- Server-side document upload to SharePoint.

Still intentionally pending:

- Graph mail notifications.
- Production secret storage in Azure Key Vault.
