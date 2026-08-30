# Implementation Plan

## Phase 1: Architecture

Status: Complete in this repository.

Deliverables:

- Proposed final architecture.
- Mermaid architecture diagram.
- Data model.
- SharePoint list schema.
- Document library schema.
- Authentication architecture.
- Authorization architecture.
- Workflow state machines.
- Microsoft Graph permissions.
- Environment configuration.
- Target project folder structure.
- Phased delivery plan.

## Phase 2: Project Foundation

Goal: Create a runnable Next.js foundation using mock mode.

Deliverables:

- Next.js App Router project.
- TypeScript strict mode.
- Tailwind CSS.
- shadcn/ui setup.
- Base theme and layout.
- Public, auth, applicant, HR, and admin route groups.
- Shared component shell: navbar, sidebar, mobile navigation, page header, cards, badges, empty/error/loading states.
- Zod schemas for employee, client, onboarding, document, policy, training, approval, and configuration data.
- Repository interfaces.
- Mock repositories implementing the same interfaces planned for SharePoint repositories.
- Mock authentication personas.
- Central error/result utilities.
- Initial unit tests for workflows and authorization.

Acceptance criteria:

- App runs locally with `DATA_PROVIDER=mock`.
- No Microsoft credentials required.
- No React component calls Graph or SharePoint directly.
- Workflow and authorization tests pass.

## Phase 3: Public UI

Goal: Build the public entry points and applicant/client form flows.

Deliverables:

- Landing page with premium SaaS design.
- Header navigation: Home, Services, About, Employee Onboarding, Client Onboarding, Login.
- User journey selection.
- Login and registration screens using mock auth first.
- Employee registration multi-step wizard.
- Client registration multi-step wizard.
- Save draft and resume later support.
- Client and server validation through shared Zod schemas.
- Mobile responsive layouts for 320px through 1440px.

Acceptance criteria:

- Visitor can choose employee or client onboarding.
- User can complete and submit mock employee onboarding.
- User can complete and submit mock client onboarding.
- Forms show accessible field-level validation.

## Phase 4: Applicant Dashboard

Goal: Give applicants and client contacts a secure status area.

Deliverables:

- Applicant dashboard.
- Application number, submission date, current status, last updated.
- Progress timeline.
- Outstanding actions.
- HR messages.
- Requested information responses.
- Document upload UI using mock document repository.
- Ownership authorization tests.

Acceptance criteria:

- Applicant can view only their own onboarding request.
- Unauthorized access to another onboarding ID returns `403 Forbidden`.
- Policies/training are hidden until the workflow unlocks them.

## Phase 5: HR Dashboard

Goal: Build operational HR and admin review surfaces.

Deliverables:

- HR application shell with desktop sidebar and mobile drawer.
- KPI dashboard.
- Employee and client application tables.
- Server-side search/filter/sort/pagination API contracts.
- Application detail tabs.
- Approval panel.
- Document verification actions.
- Internal notes.
- Request information workflow.
- Audit entries for review actions.

Acceptance criteria:

- HR can review, approve, reject, hold, request information, and verify documents.
- Rejection requires a reason.
- Internal notes are never visible to applicants, employees, or clients.

## Phase 6: Policies and Training

Goal: Implement policy acknowledgement and training workflows.

Deliverables:

- Policy management.
- Policy cards and acceptance form.
- Immutable policy acceptance records.
- Training module management.
- Video progress tracking.
- Training completion criteria.
- Optional quiz support.
- Training progress and quiz attempt records.
- Automatic readiness calculation for final approval.

Acceptance criteria:

- Mandatory policy cannot be skipped.
- Policy version acceptance is immutable.
- Training is not completed on page load.
- Quiz passing score and retry limits are enforced.

## Phase 7: SharePoint Integration

Goal: Replace mock persistence with SharePoint repositories while keeping mock mode.

Deliverables:

- Microsoft Graph client.
- Token acquisition and caching.
- SharePoint list repository base.
- SharePoint document library repository.
- Employee, client, onboarding, policy, training, approval, notification, audit repositories.
- Graph retry and throttling handling.
- SharePoint connectivity health check.
- File upload/download/delete through server-side APIs.

Acceptance criteria:

- `DATA_PROVIDER=sharepoint` uses Microsoft Graph and SharePoint.
- `DATA_PROVIDER=mock` continues to work.
- App tokens are never sent to the browser.
- All document operations check authorization before Graph calls.

## Phase 8: Authentication

Goal: Integrate production authentication.

Deliverables:

- Microsoft Entra External ID registration/login/password reset.
- Internal Entra ID login support.
- Session management.
- Protected route middleware.
- Server-side principal loader.
- Role mapping.
- Authentication tests.

Acceptance criteria:

- External applicants authenticate without becoming SharePoint guests.
- Internal users authenticate through the organization's tenant.
- Roles are trusted only from server-side sources.

## Phase 9: Employee and Client Activation

Goal: Complete final approval and activated dashboard flows.

Deliverables:

- Final approval workflow.
- Employee creation in Employees list.
- Client creation in Clients list.
- Employee dashboard.
- Client dashboard.
- Welcome notifications.
- Activation audit logs.

Acceptance criteria:

- Employee/client record is created only after final approval.
- Activated users see the correct dashboard.
- Employee IDs and client IDs are generated server-side.

## Phase 10: Production

Goal: Prepare the system for secure low-cost production deployment.

Deliverables:

- Consistent API error handling.
- Application Insights integration.
- Security logging with PII minimization.
- Dockerfile with multi-stage build and non-root runtime.
- Azure Container Apps deployment configuration.
- GitHub Actions workflow.
- Azure Key Vault secret references.
- README production setup.
- SharePoint provisioning guide.
- Microsoft 365 setup guide.
- Final accessibility and responsive checks.
- Critical security tests.

Acceptance criteria:

- Production Docker image builds.
- CI runs install, lint, test, build, Docker build, and deploy steps.
- Azure Container Apps supports scale-to-zero.
- No secrets are committed or exposed to the browser.

## Critical Test Plan

Authorization tests:

- Applicant cannot access HR pages.
- Employee cannot view another employee's application.
- Client A cannot access Client B's files.
- Only HR can approve employee applications.
- Only authorized Client Managers can activate clients.
- Internal notes are hidden from applicants, employees, and clients.

Workflow tests:

- Invalid employee transitions fail.
- Invalid client transitions fail.
- Rejected applications cannot move forward.
- Mandatory policies cannot be skipped.
- Mandatory training cannot be skipped.
- Final approval readiness requires documents, policies, training, quizzes, and required tasks.

Security tests:

- Authenticated owner of `EMP-2026-00001` receives `403 Forbidden` for `GET /api/onboarding/EMP-2026-00002`.
- Same ownership test for document download.
- Upload rejects disallowed extensions.
- Upload rejects files over configured size.
- Upload sanitizes filenames.
- Server does not trust MIME type or filename alone.

## Cost Plan

The production target is approximately INR 0 to INR 500 per month in incremental infrastructure cost, assuming existing Microsoft 365 licenses.

Cost controls:

- Use SharePoint Online as the data and document platform.
- Use Azure Container Apps Consumption with min replicas 0 and max replicas 2.
- Avoid SQL, Cosmos DB, Redis, Service Bus, API Management, Kubernetes, and premium Power Automate dependencies.
- Use Application Insights sampling and conservative telemetry.
- Keep traffic and Graph calls low through efficient server-side queries and indexed SharePoint columns.

