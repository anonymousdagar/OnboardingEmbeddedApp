# Phase 1 Architecture

## 1. Proposed Final Architecture

The application will be a single Next.js App Router application deployed to Azure Container Apps. It will use SharePoint Online Lists for structured onboarding data and SharePoint Online Document Libraries for documents. Microsoft Graph is the only server-side integration path to SharePoint and Microsoft 365 services.

External users authenticate through Microsoft Entra External ID. Internal users authenticate through the organization's Microsoft Entra ID. The application normalizes both identity sources into an internal session principal. Authorization is enforced server-side in route handlers and domain services before any repository call.

The default local development mode uses mock repositories behind the same interfaces as the SharePoint repositories. This allows the app to run without Microsoft credentials during early development and automated tests.

Key decisions:

- Single deployable Next.js application to keep cost and operations simple.
- SharePoint Lists and Libraries instead of SQL/Cosmos/Redis.
- Microsoft Graph app-only access with `Sites.Selected` where possible.
- No direct SharePoint permissions for applicants, clients, or external users.
- Repository and service boundaries prevent React components from calling Graph directly.
- Centralized workflow and authorization modules avoid scattered role and status logic.
- Azure Container Apps Consumption plan with min replicas set to 0 and max replicas set to 1.

## 2. Mermaid Architecture Diagram

```mermaid
flowchart TD
    visitor[Visitor / Applicant / Client] --> web[Next.js Web Application]
    internal[Internal HR / Admin User] --> web

    web --> auth[Authentication Layer]
    auth --> externalId[Microsoft Entra External ID]
    auth --> entra[Microsoft Entra ID]

    web --> routes[Next.js Server Route Handlers]
    routes --> session[Session Principal]
    session --> authorization[Central Authorization Policies]
    authorization --> workflow[Workflow Services]
    workflow --> repositories[Repository Interfaces]

    repositories --> mock[Mock Repositories]
    repositories --> spRepos[SharePoint Repositories]

    spRepos --> graph[Microsoft Graph Client]
    graph --> spLists[SharePoint Online Lists]
    graph --> spLibraries[SharePoint Document Libraries]
    graph --> mail[Graph Mail]

    routes --> audit[Audit Service]
    audit --> repositories

    routes --> telemetry[Application Insights]

    keyVault[Azure Key Vault] --> container[Azure Container Apps]
    container --> web
```

## 3. Runtime Request Flow

Applicant data request:

```text
Browser
  -> Next.js route handler
  -> validate session
  -> validate ownership and role
  -> validate input with Zod
  -> workflow/domain service
  -> repository interface
  -> SharePoint repository
  -> Microsoft Graph
  -> SharePoint List or Library
```

Document upload request:

```text
Browser
  -> Next.js upload API
  -> authenticated session
  -> ownership/role authorization
  -> file extension, size, MIME, and filename validation
  -> sanitized server-side storage path
  -> Graph upload to SharePoint library
  -> document metadata update
  -> audit log
```

## 4. Data Model

Core entities:

- OnboardingRequest: shared base record for employee and client onboarding.
- EmployeeProfile: employee-specific personal, professional, and emergency contact information.
- ClientProfile: client company, contact, services, and requirement information.
- Document: metadata for uploaded files.
- Policy: policy definition and version.
- PolicyAcceptance: immutable user acceptance record.
- TrainingModule: training content definition.
- TrainingAssignment: required or optional training assigned to an onboarding request.
- TrainingProgress: watch, confirmation, quiz, and completion tracking.
- QuizQuestion: question bank for a training module.
- QuizAttempt: quiz attempt, score, and pass/fail result.
- Approval: workflow approval action and history.
- InternalNote: HR-only notes.
- InformationRequest: HR request for additional applicant/client information.
- Notification: in-app and email notification record.
- AuditLog: immutable security and business action record.
- ApplicationSetting: configurable app settings.

Entity relationships:

- One OnboardingRequest has one EmployeeProfile or one ClientProfile.
- One OnboardingRequest has many Documents.
- One OnboardingRequest has many Approvals.
- One OnboardingRequest has many InternalNotes, visible only to authorized internal roles.
- One OnboardingRequest has many InformationRequests.
- One OnboardingRequest has many TrainingAssignments and TrainingProgress records.
- One Policy has many PolicyAcceptances across versions.
- One TrainingModule has many QuizQuestions.
- One TrainingProgress may have many QuizAttempts.

## 5. Authentication Design

Identity providers:

- Microsoft Entra External ID for external applicants and client contacts.
- Microsoft Entra ID for internal company employees, HR, managers, administrators, and super administrators.

Authentication capabilities:

- Registration
- Login
- Logout
- Email verification through External ID
- Password reset through External ID
- Session management
- Protected routes
- Server-side role loading

Session principal:

```typescript
type SessionPrincipal = {
  userId: string;
  email: string;
  displayName: string;
  identityProvider: "entra-id" | "entra-external-id" | "mock";
  roles: AppRole[];
  externalUserId?: string;
  internalUserId?: string;
};
```

Role data must be loaded server-side from trusted claims or application configuration. The browser must never submit an authoritative role.

Development mode:

- `DATA_PROVIDER=mock`
- Mock authentication creates deterministic principals for applicant, client, HR, manager, admin, and super admin personas.
- Mock auth follows the same authorization path as production auth.

## 6. Authorization Design

Authorization is centralized in policy functions. UI route protection is only a convenience layer; all protected APIs enforce authorization server-side.

Application roles:

- Applicant
- Employee
- Client
- HR
- HR Manager
- Client Manager
- Administrator
- Super Administrator

Policy examples:

```typescript
canViewOnboarding(principal, onboarding);
canEditOnboarding(principal, onboarding);
canSubmitOnboarding(principal, onboarding);
canReviewApplication(principal, onboarding);
canApproveEmployee(principal, onboarding);
canApproveClient(principal, onboarding);
canViewClient(principal, client);
canManagePolicies(principal);
canManageTraining(principal);
canManageUsers(principal);
canViewInternalNotes(principal);
canUploadDocument(principal, onboarding, documentType);
canDownloadDocument(principal, document);
canDeleteDocument(principal, document);
```

Ownership rule:

```text
For external applicant/client APIs:
authenticated principal external user ID must equal OnboardingRequest.OwnerExternalUserID.
```

If ownership fails, return `403 Forbidden` and write an audit event.

Internal notes rule:

```text
Internal notes are visible only to HR, HR Manager, Client Manager, Administrator, and Super Administrator according to entity scope.
```

## 7. Microsoft Graph Permissions

Recommended production permission model:

- Use application permissions for server-side SharePoint access.
- Prefer `Sites.Selected`.
- Grant the app access only to the onboarding SharePoint site.
- Do not grant external users SharePoint permissions.

Primary Graph permissions:

| Permission                                     | Type                                             | Purpose                                                 | Notes                              |
| ---------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------- | ---------------------------------- |
| `Sites.Selected`                               | Application                                      | Read/write selected SharePoint site lists and libraries | Preferred least-privilege option   |
| `Mail.Send`                                    | Application or delegated service account pattern | Send notification emails                                | Use only if Graph email is enabled |
| `User.Read`                                    | Delegated                                        | Read signed-in user profile if needed                   | Internal auth scenarios            |
| `openid`, `profile`, `email`, `offline_access` | Delegated OIDC scopes                            | Authentication and session establishment                | Auth flow scopes                   |

Avoid unless unavoidable:

- `Sites.ReadWrite.All`
- `Files.ReadWrite.All`
- Broad directory permissions

Granting `Sites.Selected`:

1. Create app registration.
2. Add Microsoft Graph application permission `Sites.Selected`.
3. Grant admin consent.
4. Grant the app permission to the specific SharePoint site using Microsoft Graph or PnP PowerShell.
5. Validate list and library access with a health-check endpoint.

## 8. Workflow State Machines

Employee onboarding states:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SUBMITTED
    SUBMITTED --> UNDER_REVIEW
    UNDER_REVIEW --> INITIAL_APPROVED
    UNDER_REVIEW --> INFORMATION_REQUIRED
    UNDER_REVIEW --> ON_HOLD
    UNDER_REVIEW --> REJECTED
    INFORMATION_REQUIRED --> SUBMITTED
    ON_HOLD --> UNDER_REVIEW
    INITIAL_APPROVED --> POLICY_PENDING
    POLICY_PENDING --> TRAINING_PENDING
    TRAINING_PENDING --> DOCUMENT_VERIFICATION
    DOCUMENT_VERIFICATION --> READY_FOR_FINAL_APPROVAL
    READY_FOR_FINAL_APPROVAL --> APPROVED
    APPROVED --> COMPLETED
```

Client onboarding states:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SUBMITTED
    SUBMITTED --> INTERNAL_REVIEW
    INTERNAL_REVIEW --> MEETING_REQUIRED
    INTERNAL_REVIEW --> INFORMATION_REQUIRED
    INTERNAL_REVIEW --> APPROVED
    INTERNAL_REVIEW --> REJECTED
    INTERNAL_REVIEW --> ON_HOLD
    MEETING_REQUIRED --> INTERNAL_REVIEW
    INFORMATION_REQUIRED --> SUBMITTED
    ON_HOLD --> INTERNAL_REVIEW
    APPROVED --> AGREEMENT_PENDING
    AGREEMENT_PENDING --> ORIENTATION_PENDING
    ORIENTATION_PENDING --> ACTIVE
```

Workflow service rules:

- All transitions pass through a workflow service.
- Invalid transitions return a typed conflict error.
- Status updates are audited.
- Final readiness is computed server-side from mandatory policies, training, quizzes, document verification, and task completion.
- Rejected applications cannot move forward without an explicit reopen transition introduced in a future change.

## 9. Complete Project Folder Structure

Target structure for Phase 2 and later:

```text
src/
  app/
    (public)/
      page.tsx
      services/
      about/
    (auth)/
      login/
      register/
    employee/
      onboarding/
      dashboard/
    client/
      onboarding/
      dashboard/
    hr/
      dashboard/
      employee-applications/
      client-applications/
      approvals/
      documents/
      policies/
      training/
      notifications/
      audit-logs/
      configuration/
    admin/
      users/
      settings/
    api/
      auth/
      onboarding/
      employees/
      clients/
      documents/
      policies/
      training/
      approvals/
      notifications/
      admin/
    layout.tsx
    globals.css
  components/
    common/
      AppShell.tsx
      Navbar.tsx
      Sidebar.tsx
      MobileNavigation.tsx
      PageHeader.tsx
      StatCard.tsx
      StatusBadge.tsx
      ProgressBar.tsx
      ResponsiveDataTable.tsx
      EmptyState.tsx
      ErrorState.tsx
      LoadingSkeleton.tsx
      ConfirmationDialog.tsx
    forms/
      MultiStepForm.tsx
      FormField.tsx
    onboarding/
      OnboardingTimeline.tsx
      DocumentUploader.tsx
      DocumentCard.tsx
      ActivityTimeline.tsx
      Checklist.tsx
    employee/
      EmployeeRegistrationWizard.tsx
      EmployeeDashboard.tsx
    client/
      ClientRegistrationWizard.tsx
      ClientDashboard.tsx
    hr/
      ApprovalPanel.tsx
      InternalNotes.tsx
      FilterBar.tsx
    policies/
      PolicyCard.tsx
      PolicyAcceptanceForm.tsx
    training/
      TrainingCard.tsx
      VideoPlayer.tsx
      Quiz.tsx
    notifications/
      NotificationCenter.tsx
  features/
    auth/
    employee/
    client/
    onboarding/
    approvals/
    training/
    policies/
    documents/
    notifications/
    audit/
  services/
    auth/
    graph/
      graphClient.ts
      sharePointLists.ts
      documentLibraries.ts
      users.ts
      mail.ts
    sharepoint/
    notification/
    workflow/
    audit/
    authorization/
  repositories/
    interfaces/
      EmployeeRepository.ts
      ClientRepository.ts
      OnboardingRepository.ts
      PolicyRepository.ts
      TrainingRepository.ts
      DocumentRepository.ts
      ApprovalRepository.ts
      AuditRepository.ts
      NotificationRepository.ts
      ConfigurationRepository.ts
    mock/
    sharepoint/
  schemas/
    employee.ts
    client.ts
    onboarding.ts
    documents.ts
    policies.ts
    training.ts
    approvals.ts
  types/
    auth.ts
    employee.ts
    client.ts
    onboarding.ts
    workflow.ts
    documents.ts
    policies.ts
    training.ts
    audit.ts
  config/
    app.ts
    lists.ts
    libraries.ts
    roles.ts
    uploadPolicy.ts
  hooks/
  lib/
    errors.ts
    result.ts
    logger.ts
    dates.ts
    ids.ts
tests/
  unit/
  component/
  api/
  authorization/
  workflow/
docs/
  phase-1-architecture.md
  sharepoint-schema.md
  implementation-plan.md
```

## 10. Environment Configuration

Configuration is loaded server-side from environment variables. Secrets are not exposed through `NEXT_PUBLIC_*`.

Provider mode:

```text
DATA_PROVIDER=mock
DATA_PROVIDER=sharepoint
```

Production secrets:

- Store `ENTRA_CLIENT_SECRET`, `SESSION_SECRET`, and future certificate credentials in Azure Key Vault.
- Inject secrets into Azure Container Apps as secret references.
- Do not log secrets, tokens, or document contents.

## 11. Monitoring and Error Handling

Application Insights should track:

- Server errors.
- Microsoft Graph errors.
- SharePoint throttling.
- Authentication failures.
- Authorization failures.
- Failed workflow transitions.
- API latency.

Do not log:

- Passwords.
- Access tokens.
- Client secrets.
- Confidential document contents.
- Unnecessary PII.

Standard API errors:

- `400 Validation Error`
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found`
- `409 Conflict`
- `429 Rate Limited`
- `500 Server Error`

Graph throttling:

- Respect `Retry-After`.
- Use bounded exponential backoff.
- Avoid duplicate Graph calls.
- Prefer server-side filtering and indexed SharePoint columns.
