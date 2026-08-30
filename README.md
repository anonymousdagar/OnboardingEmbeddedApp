# Employee Onboarding Application

Production-ready Microsoft 365 employee onboarding application for a small IT services company. The system uses portal-local employee credentials while SharePoint stays behind server-side APIs.

## Current Phase

Phase 7: SharePoint integration plus portal-local username/password authentication.

The app can run against SharePoint with `DATA_PROVIDER=sharepoint`. HR users are stored in the `PortalUsers` SharePoint list, not created as Entra or SharePoint users.

## Phase 1 Documents

- [Architecture](docs/phase-1-architecture.md)
- [SharePoint Schema](docs/sharepoint-schema.md)
- [Implementation Plan](docs/implementation-plan.md)
- [Environment Example](.env.example)
- [Phase 7 SharePoint Setup](docs/phase-7-sharepoint-setup.md)

## Phase 2 Foundation

Implemented:

- Next.js App Router project structure.
- TypeScript strict mode.
- Tailwind CSS.
- shadcn-style base UI components.
- Public landing page.
- Portal-local login page.
- Employee onboarding wizard shell.
- HR dashboard shell.
- Zod schemas.
- Repository interfaces.
- Mock repositories.
- SharePoint repository placeholders for Phase 7.
- Centralized workflow services.
- Centralized authorization policies.
- Workflow and authorization tests.

## Phase 3 Public UI

Implemented:

- Public portal home.
- About page.
- Login and registration pages.
- Employee onboarding wizard.

## Phase 4 Applicant Dashboard

Implemented:

- Applicant dashboard at `/applicant/dashboard`.
- Application number, submission date, current status, and last updated.
- Progress timeline.
- Outstanding actions.
- Requested information.
- Notifications.
- Document status cards.
- Onboarding checklist.
- Locked policies/training panel before initial approval.
- Server-side ownership checks for onboarding and document APIs.

## Phase 7 SharePoint Integration

Implemented:

- Microsoft Graph client with client credentials.
- Server-side token caching.
- Graph retry/backoff for throttling and transient failures.
- SharePoint list read repositories.
- SharePoint document library read repository.
- SharePoint health endpoint at `/api/admin/sharepoint/health`.
- Portal-local username/password login backed by the `PortalUsers` list.
- HR-only portal user creation at `/hr/employees/new`.
- SharePoint document upload through server-side APIs.
- Entra app registration helper script.
- SharePoint provisioning helper script.
- `Sites.Selected` grant helper script.

Setup guide:

- [Phase 7 SharePoint Setup](docs/phase-7-sharepoint-setup.md)

Create your first HR portal user:

If Microsoft blocks PnP/device-code login while you are testing, set a temporary bootstrap HR login in `.env.local`:

```env
BOOTSTRAP_HR_USERNAME=hr.admin
BOOTSTRAP_HR_PASSWORD=ChangeMe@12345
BOOTSTRAP_HR_EMAIL=you@yourdomain.com
BOOTSTRAP_HR_DISPLAY_NAME=HR Admin
BOOTSTRAP_HR_ROLE=HR
```

Remove these values after you create the real `PortalUsers` item.

If your runtime app has limited permissions, put your stronger provisioning app registration in `.env.local`:

```env
PROVISIONING_ENTRA_CLIENT_ID=<EOS PnP Provisioning application client id>
PROVISIONING_ENTRA_CLIENT_SECRET=<EOS PnP Provisioning client secret value>
```

`PROVISIONING_ENTRA_TENANT_ID` is optional when it is the same tenant as `ENTRA_TENANT_ID`.

Create the real HR portal user directly through Microsoft Graph app-only auth:

```powershell
npm run bootstrap:hr -- `
  --username "hr.admin" `
  --password "ChangeMe@12345" `
  --email "pankajdagar@alpharule.onmicrosoft.com" `
  --displayName "HR Admin" `
  --role "HR"
```

Sync employee-only SharePoint schema:

```powershell
npm run sharepoint:sync
```

After you confirm the portal works, prune old client artifacts:

```powershell
npm run sharepoint:sync -- --prune
```

```powershell
.\scripts\add-portal-user.ps1 `
  -TenantName "<tenant-name>" `
  -ClientId "<pnp-client-id>" `
  -Username "hr.admin" `
  -Password "ChangeMe@12345" `
  -Email "hr@yourdomain.com" `
  -DisplayName "HR Admin" `
  -Role "HR"
```

Run locally:

```bash
npm install
npm run dev
```

Verify:

```bash
npm run typecheck
npm run test
npm run build
```

## Target Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zod
- React Hook Form
- Microsoft Graph
- SharePoint Online Lists
- SharePoint Online Document Libraries
- Azure Container Apps
- Azure Key Vault
- Application Insights

## Architecture Principle

Employees never receive direct SharePoint permissions. HR creates portal-local usernames and passwords in the `PortalUsers` list. All access to SharePoint data and documents is mediated by authenticated, authorized Next.js server APIs using Microsoft Graph.
