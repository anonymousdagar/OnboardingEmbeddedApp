# SharePoint Schema

This document defines the Phase 1 SharePoint list and document library architecture. The design keeps lookup usage modest to avoid SharePoint threshold issues and relies on indexed text fields for common joins and filters.

## List Summary

| Display Name | Internal Name | Type | Lookup Relationships | Purpose |
| --- | --- | --- | --- | --- |
| Onboarding Requests | `OnboardingRequests` | Generic SharePoint List | None | Master employee/client onboarding workflow records |
| Employees | `Employees` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` | Activated employee records |
| Clients | `Clients` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` | Activated client records |
| Policies | `Policies` | Generic SharePoint List | None | Policy metadata and versions |
| Policy Acceptances | `PolicyAcceptances` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` and `Policies.PolicyID` | Immutable policy acceptance records |
| Training Modules | `TrainingModules` | Generic SharePoint List | None | Training content definitions |
| Training Assignments | `TrainingAssignments` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` and `TrainingModules.TrainingID` | Training assigned to onboarding requests |
| Training Progress | `TrainingProgress` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` and `TrainingModules.TrainingID` | Training status and completion evidence |
| Quiz Questions | `QuizQuestions` | Generic SharePoint List | Logical relationship to `TrainingModules.TrainingID` | Training quiz question bank |
| Quiz Attempts | `QuizAttempts` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` and `TrainingModules.TrainingID` | User quiz attempts and results |
| Approvals | `Approvals` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` | Approval and review history |
| Departments | `Departments` | Generic SharePoint List | None | Department configuration |
| Job Roles | `JobRoles` | Generic SharePoint List | Logical relationship to `Departments.DepartmentID` by text value | Designation and role configuration |
| Services | `Services` | Generic SharePoint List | None | Client service catalog |
| Notifications | `Notifications` | Generic SharePoint List | Logical relationship by `EntityType` and `EntityID` | In-app and email notification records |
| Audit Logs | `AuditLogs` | Generic SharePoint List | Logical relationship by `EntityType` and `EntityID` | Immutable audit records |
| Application Settings | `ApplicationSettings` | Generic SharePoint List | None | Configurable application settings |
| Internal Notes | `InternalNotes` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` | HR-only internal notes |
| Information Requests | `InformationRequests` | Generic SharePoint List | Logical relationship to `OnboardingRequests.OnboardingID` | Requests for additional information |

## Relationship Strategy

The application intentionally avoids SharePoint lookup columns in Phase 1. Relationships are represented with indexed immutable text identifiers such as `OnboardingID`, `PolicyID`, `TrainingID`, `EmployeeID`, and `ClientID`.

Reasons:

- Keeps queries predictable for small but growing lists.
- Avoids SharePoint lookup threshold limitations.
- Keeps mock and SharePoint repositories aligned.
- Allows future migration to another persistence layer without changing domain IDs.

Repository methods will enforce referential integrity at the application layer. Any cross-list relationship validation must happen in server-side services before writes are committed.

## Onboarding Requests

Display Name: Onboarding Requests

Internal Name: `OnboardingRequests`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Human-readable title |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Immutable ID like `EMP-2026-00001` or `CLI-2026-00001` |
| Entity Type | `EntityType` | Choice | Yes | Yes | `Employee` or `Client` |
| Status | `Status` | Choice | Yes | Yes | Workflow status |
| Owner External User ID | `OwnerExternalUserID` | Single line text | No | Yes | External ID subject/object identifier |
| Owner Email | `OwnerEmail` | Single line text | Yes | Yes | Applicant or client contact email |
| Submitted Date | `SubmittedDate` | Date and time | No | Yes | Submission timestamp |
| Last Updated | `LastUpdated` | Date and time | Yes | Yes | Last status/data update |
| Current Step | `CurrentStep` | Single line text | No | No | UI progress step |
| Department | `Department` | Single line text | No | Yes | Employee department |
| Services | `Services` | Multiple lines text | No | No | JSON array of selected client services |
| Profile Data | `ProfileData` | Multiple lines text | Yes | No | JSON profile payload validated by application schemas |
| Checklist Data | `ChecklistData` | Multiple lines text | No | No | JSON checklist state |
| Assigned Reviewer ID | `AssignedReviewerID` | Single line text | No | Yes | Internal reviewer principal ID |
| Assigned Reviewer Email | `AssignedReviewerEmail` | Single line text | No | Yes | Internal reviewer email |
| Rejection Reason | `RejectionReason` | Multiple lines text | No | No | Required when rejected |
| Hold Reason | `HoldReason` | Multiple lines text | No | No | Optional hold reason |
| Created By App | `CreatedByApp` | Single line text | Yes | No | App service marker |
| Correlation ID | `CorrelationID` | Single line text | No | Yes | Last request correlation ID |

Notes:

- `OnboardingID` must be unique at application level.
- `ProfileData` avoids excessive columns and lookup threshold pressure.
- Common filters are indexed: status, entity type, owner, dates, department, reviewer.

## Employees

Internal Name: `Employees`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Full name |
| Employee ID | `EmployeeID` | Single line text | Yes | Yes | Activated ID like `EMP00001` |
| First Name | `FirstName` | Single line text | Yes | No | First name |
| Last Name | `LastName` | Single line text | Yes | No | Last name |
| Full Name | `FullName` | Single line text | Yes | Yes | Full name |
| Work Email | `WorkEmail` | Single line text | No | Yes | Company email |
| Personal Email | `PersonalEmail` | Single line text | Yes | Yes | Personal email |
| Phone | `Phone` | Single line text | No | No | Phone number |
| Department | `Department` | Single line text | Yes | Yes | Department |
| Designation | `Designation` | Single line text | Yes | Yes | Role/designation |
| Manager | `Manager` | Single line text | No | Yes | Manager email or ID |
| Joining Date | `JoiningDate` | Date only | No | Yes | Joining date |
| Employment Type | `EmploymentType` | Choice | No | Yes | Full-time, contractor, intern |
| Skills | `Skills` | Multiple lines text | No | No | Skills list |
| Onboarding Request ID | `OnboardingRequestID` | Single line text | Yes | Yes | Source onboarding request |
| Status | `Status` | Choice | Yes | Yes | Active, inactive, pending |
| Created Date | `CreatedDate` | Date and time | Yes | Yes | Creation date |
| Created By | `CreatedByAppUser` | Single line text | Yes | No | Creator principal/email |

## Clients

Internal Name: `Clients`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Company name |
| Client ID | `ClientID` | Single line text | Yes | Yes | Activated ID like `CLI00001` |
| Company Name | `CompanyName` | Single line text | Yes | Yes | Client company |
| Primary Contact | `PrimaryContact` | Single line text | Yes | No | Contact full name |
| Primary Email | `PrimaryEmail` | Single line text | Yes | Yes | Contact email |
| Phone | `Phone` | Single line text | No | No | Contact phone |
| Industry | `Industry` | Single line text | No | Yes | Industry |
| Country | `Country` | Single line text | No | Yes | Country |
| Services | `Services` | Multiple lines text | Yes | No | JSON array of services |
| Account Manager | `AccountManager` | Single line text | No | Yes | Manager email or ID |
| Onboarding Request ID | `OnboardingRequestID` | Single line text | Yes | Yes | Source onboarding request |
| Activation Date | `ActivationDate` | Date and time | Yes | Yes | Activation timestamp |
| Status | `Status` | Choice | Yes | Yes | Active, inactive, pending |

## Policies

Internal Name: `Policies`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Policy name |
| Policy ID | `PolicyID` | Single line text | Yes | Yes | Stable policy identifier |
| Policy Name | `PolicyName` | Single line text | Yes | Yes | Display name |
| Description | `Description` | Multiple lines text | No | No | Summary |
| Category | `Category` | Choice | Yes | Yes | Security, HR, Privacy, IT, Legal |
| Policy Version | `PolicyVersion` | Single line text | Yes | Yes | Version string |
| Effective Date | `EffectiveDate` | Date only | Yes | Yes | Effective date |
| Mandatory | `Mandatory` | Yes/No | Yes | Yes | Required acceptance |
| Applicable Departments | `ApplicableDepartments` | Multiple lines text | No | No | JSON array |
| Document URL | `DocumentURL` | Hyperlink | Yes | No | Server-managed policy document URL/reference |
| Status | `Status` | Choice | Yes | Yes | Draft, published, retired |

## Policy Acceptances

Internal Name: `PolicyAcceptances`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Acceptance summary |
| Acceptance ID | `AcceptanceID` | Single line text | Yes | Yes | Unique immutable ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| User ID | `UserID` | Single line text | Yes | Yes | Authenticated user ID |
| User Email | `UserEmail` | Single line text | Yes | Yes | User email |
| Policy ID | `PolicyID` | Single line text | Yes | Yes | Accepted policy |
| Policy Version | `PolicyVersion` | Single line text | Yes | Yes | Accepted version |
| Accepted Date | `AcceptedDate` | Date and time | Yes | Yes | Acceptance timestamp |
| Full Name Confirmation | `FullNameConfirmation` | Single line text | Yes | No | Typed full name |
| Session ID | `SessionID` | Single line text | No | No | Session identifier |
| IP Hash | `IPHash` | Single line text | No | No | Optional privacy-preserving request marker |

## Training Modules

Internal Name: `TrainingModules`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Module title |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Stable module ID |
| Description | `Description` | Multiple lines text | No | No | Module description |
| Video URL | `VideoURL` | Hyperlink | No | No | Video/resource URL |
| Duration Minutes | `DurationMinutes` | Number | No | No | Expected duration |
| Mandatory | `Mandatory` | Yes/No | Yes | Yes | Required module |
| Category | `Category` | Choice | Yes | Yes | HR, Security, Delivery, Tools |
| Display Order | `DisplayOrder` | Number | Yes | Yes | Ordering |
| Quiz Required | `QuizRequired` | Yes/No | Yes | Yes | Requires quiz |
| Completion Criteria | `CompletionCriteria` | Choice | Yes | No | Watched80, Confirmation, Quiz, HRConfirmation |
| Status | `Status` | Choice | Yes | Yes | Draft, published, retired |

## Training Assignments

Internal Name: `TrainingAssignments`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Assignment summary |
| Assignment ID | `AssignmentID` | Single line text | Yes | Yes | Unique assignment ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Related training |
| Mandatory | `Mandatory` | Yes/No | Yes | Yes | Required for completion |
| Assigned Date | `AssignedDate` | Date and time | Yes | Yes | Assignment timestamp |
| Due Date | `DueDate` | Date only | No | Yes | Optional due date |
| Status | `Status` | Choice | Yes | Yes | Assigned, completed, waived |

## Training Progress

Internal Name: `TrainingProgress`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Progress summary |
| Progress ID | `ProgressID` | Single line text | Yes | Yes | Unique progress ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Related training |
| User ID | `UserID` | Single line text | Yes | Yes | User principal |
| Status | `Status` | Choice | Yes | Yes | NotStarted, InProgress, Completed |
| Watch Percent | `WatchPercent` | Number | No | No | Watched percentage |
| User Confirmed | `UserConfirmed` | Yes/No | Yes | No | Explicit confirmation |
| Quiz Passed | `QuizPassed` | Yes/No | No | Yes | Quiz result |
| HR Confirmed | `HRConfirmed` | Yes/No | No | Yes | HR confirmation |
| Completed Date | `CompletedDate` | Date and time | No | Yes | Completion timestamp |

## Quiz Questions

Internal Name: `QuizQuestions`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Question summary |
| Question ID | `QuestionID` | Single line text | Yes | Yes | Stable question ID |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Related training |
| Question Type | `QuestionType` | Choice | Yes | Yes | MultipleChoice, TrueFalse |
| Question Text | `QuestionText` | Multiple lines text | Yes | No | Question text |
| Options JSON | `OptionsJson` | Multiple lines text | No | No | JSON options |
| Correct Answer JSON | `CorrectAnswerJson` | Multiple lines text | Yes | No | Correct answer |
| Display Order | `DisplayOrder` | Number | Yes | Yes | Ordering |
| Active | `Active` | Yes/No | Yes | Yes | Active flag |

## Quiz Attempts

Internal Name: `QuizAttempts`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Attempt summary |
| Attempt ID | `AttemptID` | Single line text | Yes | Yes | Unique attempt ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Related training |
| User ID | `UserID` | Single line text | Yes | Yes | User principal |
| Attempt Number | `AttemptNumber` | Number | Yes | No | Attempt count |
| Score | `Score` | Number | Yes | Yes | Score percentage |
| Passing Score | `PassingScore` | Number | Yes | No | Required score |
| Passed | `Passed` | Yes/No | Yes | Yes | Pass/fail |
| Answers JSON | `AnswersJson` | Multiple lines text | Yes | No | Submitted answers |
| Attempted Date | `AttemptedDate` | Date and time | Yes | Yes | Attempt timestamp |

## Approvals

Internal Name: `Approvals`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Approval summary |
| Approval ID | `ApprovalID` | Single line text | Yes | Yes | Unique approval ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Entity Type | `EntityType` | Choice | Yes | Yes | Employee or Client |
| Action | `Action` | Choice | Yes | Yes | Approve, reject, hold, request information, verify |
| From Status | `FromStatus` | Single line text | Yes | Yes | Previous status |
| To Status | `ToStatus` | Single line text | Yes | Yes | New status |
| Reason | `Reason` | Multiple lines text | No | No | Required for rejection |
| Approved By ID | `ApprovedByID` | Single line text | Yes | Yes | Approver principal |
| Approved By Email | `ApprovedByEmail` | Single line text | Yes | Yes | Approver email |
| Action Date | `ActionDate` | Date and time | Yes | Yes | Action timestamp |

## Configuration Lists

### Departments

Internal Name: `Departments`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | Yes | Department name |
| Department ID | `DepartmentID` | Single line text | Yes | Yes | Stable ID |
| Active | `Active` | Yes/No | Yes | Yes | Active flag |
| Display Order | `DisplayOrder` | Number | No | No | Sort order |

### Job Roles

Internal Name: `JobRoles`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | Yes | Role/designation name |
| Job Role ID | `JobRoleID` | Single line text | Yes | Yes | Stable ID |
| Department | `Department` | Single line text | No | Yes | Related department name/ID |
| Active | `Active` | Yes/No | Yes | Yes | Active flag |

### Services

Internal Name: `Services`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | Yes | Service name |
| Service ID | `ServiceID` | Single line text | Yes | Yes | Stable ID |
| Description | `Description` | Multiple lines text | No | No | Service description |
| Category | `Category` | Single line text | No | Yes | Service category |
| Active | `Active` | Yes/No | Yes | Yes | Active flag |
| Display Order | `DisplayOrder` | Number | No | No | Sort order |

## Notifications

Internal Name: `Notifications`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Notification title |
| Notification ID | `NotificationID` | Single line text | Yes | Yes | Unique ID |
| Recipient User ID | `RecipientUserID` | Single line text | No | Yes | User ID |
| Recipient Email | `RecipientEmail` | Single line text | Yes | Yes | Recipient email |
| Type | `NotificationType` | Choice | Yes | Yes | InApp, Email |
| Template Key | `TemplateKey` | Single line text | Yes | Yes | Template name |
| Entity Type | `EntityType` | Single line text | No | Yes | Related entity type |
| Entity ID | `EntityID` | Single line text | No | Yes | Related entity ID |
| Body JSON | `BodyJson` | Multiple lines text | No | No | Template data |
| Read Date | `ReadDate` | Date and time | No | Yes | In-app read timestamp |
| Sent Date | `SentDate` | Date and time | No | Yes | Email sent timestamp |
| Status | `Status` | Choice | Yes | Yes | Pending, sent, failed, read |

## Audit Logs

Internal Name: `AuditLogs`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Audit summary |
| Audit ID | `AuditID` | Single line text | Yes | Yes | Unique ID |
| User ID | `UserID` | Single line text | No | Yes | User principal |
| User Email | `UserEmail` | Single line text | No | Yes | User email |
| User Role | `UserRole` | Single line text | No | Yes | Role at action time |
| Action | `Action` | Single line text | Yes | Yes | Action key |
| Entity Type | `EntityType` | Single line text | Yes | Yes | Entity type |
| Entity ID | `EntityID` | Single line text | Yes | Yes | Entity ID |
| Old Value | `OldValue` | Multiple lines text | No | No | Redacted previous value |
| New Value | `NewValue` | Multiple lines text | No | No | Redacted new value |
| Timestamp | `Timestamp` | Date and time | Yes | Yes | Action timestamp |
| Correlation ID | `CorrelationID` | Single line text | Yes | Yes | Request correlation ID |

## Application Settings

Internal Name: `ApplicationSettings`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | Yes | Setting key |
| Setting Key | `SettingKey` | Single line text | Yes | Yes | Unique key |
| Setting Value | `SettingValue` | Multiple lines text | No | No | JSON/string value |
| Category | `Category` | Single line text | Yes | Yes | Uploads, branding, onboarding, notifications |
| Is Secret Reference | `IsSecretReference` | Yes/No | Yes | No | True if value references Key Vault secret name |
| Last Updated | `LastUpdated` | Date and time | Yes | Yes | Last update timestamp |

## Internal Notes

Internal Name: `InternalNotes`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Note summary |
| Note ID | `NoteID` | Single line text | Yes | Yes | Unique note ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Entity Type | `EntityType` | Choice | Yes | Yes | Employee or Client |
| Note Body | `NoteBody` | Multiple lines text | Yes | No | Internal-only note content |
| Created By ID | `CreatedByID` | Single line text | Yes | Yes | Author principal |
| Created By Email | `CreatedByEmail` | Single line text | Yes | Yes | Author email |
| Created Date | `CreatedDate` | Date and time | Yes | Yes | Created timestamp |
| Visibility Scope | `VisibilityScope` | Choice | Yes | Yes | HR, ClientManagement, Admin |

## Information Requests

Internal Name: `InformationRequests`

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Title | `Title` | Single line text | Yes | No | Request summary |
| Request ID | `RequestID` | Single line text | Yes | Yes | Unique request ID |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Requested By ID | `RequestedByID` | Single line text | Yes | Yes | HR/client manager principal |
| Requested By Email | `RequestedByEmail` | Single line text | Yes | Yes | Requester email |
| Message | `Message` | Multiple lines text | Yes | No | Applicant-visible request |
| Requested Document Type | `RequestedDocumentType` | Single line text | No | Yes | Optional document type |
| Status | `Status` | Choice | Yes | Yes | Open, responded, closed |
| Created Date | `CreatedDate` | Date and time | Yes | Yes | Created timestamp |
| Response Date | `ResponseDate` | Date and time | No | Yes | Response timestamp |
| Response Summary | `ResponseSummary` | Multiple lines text | No | No | Applicant response summary |

## Document Libraries

### Onboarding Documents

Internal Name: `Onboarding Documents`

Folder structure:

```text
Employees/
  EMP-2026-00001/
    Resume/
    Education/
    Experience/
    PersonalDocuments/
    Policies/
    GeneratedDocuments/
Clients/
  CLI-2026-00001/
    CompanyDocuments/
    Agreements/
    Requirements/
    ProjectDocuments/
```

Metadata columns:

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Onboarding ID | `OnboardingID` | Single line text | Yes | Yes | Related onboarding |
| Entity Type | `EntityType` | Choice | Yes | Yes | Employee or Client |
| Document Type | `DocumentType` | Choice | Yes | Yes | Resume, Education, Agreement, etc. |
| Uploaded By | `UploadedBy` | Single line text | Yes | Yes | User ID/email |
| Uploaded Date | `UploadedDate` | Date and time | Yes | Yes | Upload timestamp |
| Verification Status | `VerificationStatus` | Choice | Yes | Yes | Pending, verified, rejected |
| Document Status | `DocumentStatus` | Choice | Yes | Yes | Active, deleted, superseded |
| Sanitized Filename | `SanitizedFilename` | Single line text | Yes | No | Server-generated safe filename |
| Original Filename Hash | `OriginalFilenameHash` | Single line text | No | No | Optional audit marker |

Recommended settings:

- Versioning enabled.
- Require checkout disabled for smoother upload UX.
- Direct external sharing disabled.
- Only application/service account and internal authorized users have library access.
- Applicants and clients do not receive library permissions.

### Company Policies

Internal Name: `Company Policies`

Folder structure:

```text
Policies/
  CodeOfConduct/
  InformationSecurity/
  DataPrivacy/
  AcceptableUse/
  WorkFromHome/
  Legal/
```

Metadata columns:

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Policy ID | `PolicyID` | Single line text | Yes | Yes | Related policy |
| Policy Version | `PolicyVersion` | Single line text | Yes | Yes | Version |
| Category | `Category` | Choice | Yes | Yes | Policy category |
| Effective Date | `EffectiveDate` | Date only | Yes | Yes | Effective date |
| Status | `Status` | Choice | Yes | Yes | Draft, published, retired |

Recommended settings:

- Versioning enabled.
- Draft visibility limited to HR/admin roles.
- External users do not receive direct URLs; documents are streamed or proxied through authorized APIs when possible.

### Training Resources

Internal Name: `Training Resources`

Folder structure:

```text
Training/
  HR/
  Security/
  Delivery/
  Tools/
  ClientOrientation/
```

Metadata columns:

| Column | Internal Name | Type | Required | Indexed | Description |
| --- | --- | --- | --- | --- | --- |
| Training ID | `TrainingID` | Single line text | Yes | Yes | Related training module |
| Resource Type | `ResourceType` | Choice | Yes | Yes | Video, PDF, Link, Slide |
| Category | `Category` | Choice | Yes | Yes | HR, Security, Delivery, Tools |
| Display Order | `DisplayOrder` | Number | No | No | Ordering |
| Status | `Status` | Choice | Yes | Yes | Draft, published, retired |

Recommended settings:

- Versioning enabled.
- Internal edit access restricted to HR/admin/training managers.
- Applicant and client viewing mediated through application authorization.
