param(
  [Parameter(Mandatory = $true)]
  [string]$TenantName,

  [Parameter(Mandatory = $true)]
  [string]$ClientId,

  [Parameter(Mandatory = $false)]
  [string]$SiteTitle = "OnboardingPortal",

  [Parameter(Mandatory = $false)]
  [string]$SiteAlias = "OnboardingPortal",

  [Parameter(Mandatory = $false)]
  [switch]$RemoveDeletedSite,

  [Parameter(Mandatory = $false)]
  [switch]$Prune
)

$ErrorActionPreference = "Stop"

if ($PSVersionTable.PSVersion.Major -lt 7 -or ($PSVersionTable.PSVersion.Major -eq 7 -and $PSVersionTable.PSVersion.Minor -lt 4)) {
  Write-Error "PnP.PowerShell 3.x requires PowerShell 7.4 or newer. Run this with pwsh, not Windows PowerShell 5.1."
  exit 1
}

if (-not (Get-Module -ListAvailable -Name PnP.PowerShell)) {
  Write-Host "Installing PnP.PowerShell for current user..."
  Install-Module PnP.PowerShell -Scope CurrentUser -Force
}

Import-Module PnP.PowerShell

$hostname = "$TenantName.sharepoint.com"
$adminUrl = "https://$TenantName-admin.sharepoint.com"
$sitePath = "/sites/$SiteAlias"
$siteUrl = "https://$hostname$sitePath"

function Field {
  param(
    [string]$Name,
    [string]$Type = "Text",
    [bool]$Required = $false,
    [bool]$Indexed = $false
  )

  return @{
    Name = $Name
    DisplayName = $Name
    Type = $Type
    Required = $Required
    Indexed = $Indexed
  }
}

$lists = @(
  @{ Name = "OnboardingRequests"; Columns = @(
    (Field "OnboardingID" "Text" $true $true),
    (Field "EntityType" "Text" $true $true),
    (Field "Status" "Text" $true $true),
    (Field "OwnerExternalUserID" "Text" $false $true),
    (Field "OwnerEmail" "Text" $true $true),
    (Field "SubmittedDate" "DateTime" $false $true),
    (Field "LastUpdated" "DateTime" $true $true),
    (Field "Department" "Text" $false $true),
    (Field "ProfileData" "Note" $true $false),
    (Field "ChecklistData" "Note" $false $false),
    (Field "AssignedReviewerEmail" "Text" $false $true)
  ) },
  @{ Name = "PortalUsers"; Columns = @(
    (Field "UserID" "Text" $true $true),
    (Field "PortalUsername" "Text" $true $true),
    (Field "Email" "Text" $true $true),
    (Field "DisplayName" "Text" $true $false),
    (Field "Role" "Text" $true $true),
    (Field "Status" "Text" $true $true),
    (Field "PasswordHash" "Note" $true $false),
    (Field "PasswordSalt" "Text" $true $false),
    (Field "MustChangePassword" "Boolean" $true $false),
    (Field "CreatedDate" "DateTime" $true $true)
  ) },
  @{ Name = "Employees"; Columns = @(
    (Field "EmployeeID" "Text" $true $true),
    (Field "FullName" "Text" $true $true),
    (Field "WorkEmail" "Text" $true $true),
    (Field "PersonalEmail" "Text" $false $true),
    (Field "Department" "Text" $true $true),
    (Field "Designation" "Text" $true $true),
    (Field "Manager" "Text" $false $true),
    (Field "JoiningDate" "DateTime" $true $true),
    (Field "OnboardingRequestID" "Text" $true $true),
    (Field "Status" "Text" $true $true),
    (Field "CreatedDate" "DateTime" $true $true)
  ) },
  @{ Name = "Policies"; Columns = @(
    (Field "PolicyID" "Text" $true $true),
    (Field "PolicyName" "Text" $true $true),
    (Field "Description" "Note" $false $false),
    (Field "Category" "Text" $true $true),
    (Field "PolicyVersion" "Text" $true $true),
    (Field "EffectiveDate" "DateTime" $true $true),
    (Field "Mandatory" "Boolean" $true $true),
    (Field "ApplicableDepartments" "Note" $false $false),
    (Field "Status" "Text" $true $true)
  ) },
  @{ Name = "PolicyAcceptances"; Columns = @(
    (Field "AcceptanceID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "UserID" "Text" $true $true),
    (Field "UserEmail" "Text" $true $true),
    (Field "PolicyID" "Text" $true $true),
    (Field "PolicyVersion" "Text" $true $true),
    (Field "AcceptedDate" "DateTime" $true $true),
    (Field "FullNameConfirmation" "Text" $true $false)
  ) },
  @{ Name = "TrainingModules"; Columns = @(
    (Field "TrainingID" "Text" $true $true),
    (Field "Description" "Note" $false $false),
    (Field "VideoURL" "Text" $false $false),
    (Field "DurationMinutes" "Number" $false $false),
    (Field "Mandatory" "Boolean" $true $true),
    (Field "Category" "Text" $true $true),
    (Field "DisplayOrder" "Number" $true $true),
    (Field "QuizRequired" "Boolean" $true $true),
    (Field "CompletionCriteria" "Text" $true $false),
    (Field "Status" "Text" $true $true)
  ) },
  @{ Name = "TrainingAssignments"; Columns = @(
    (Field "AssignmentID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "TrainingID" "Text" $true $true),
    (Field "Mandatory" "Boolean" $true $true),
    (Field "AssignedDate" "DateTime" $true $true),
    (Field "DueDate" "DateTime" $false $true),
    (Field "Status" "Text" $true $true)
  ) },
  @{ Name = "TrainingProgress"; Columns = @(
    (Field "ProgressID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "TrainingID" "Text" $true $true),
    (Field "UserID" "Text" $true $true),
    (Field "Status" "Text" $true $true),
    (Field "WatchPercent" "Number" $false $false),
    (Field "UserConfirmed" "Boolean" $false $false),
    (Field "QuizPassed" "Boolean" $false $true),
    (Field "CompletedDate" "DateTime" $false $true)
  ) },
  @{ Name = "QuizQuestions"; Columns = @(
    (Field "QuestionID" "Text" $true $true),
    (Field "TrainingID" "Text" $true $true),
    (Field "QuestionType" "Text" $true $true),
    (Field "QuestionText" "Note" $true $false),
    (Field "OptionsJson" "Note" $false $false),
    (Field "CorrectAnswerJson" "Text" $true $false),
    (Field "DisplayOrder" "Number" $true $true),
    (Field "Active" "Boolean" $true $true)
  ) },
  @{ Name = "QuizAttempts"; Columns = @(
    (Field "AttemptID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "TrainingID" "Text" $true $true),
    (Field "UserID" "Text" $true $true),
    (Field "AttemptNumber" "Number" $true $false),
    (Field "Score" "Number" $true $true),
    (Field "PassingScore" "Number" $true $false),
    (Field "Passed" "Boolean" $true $true),
    (Field "AnswersJson" "Note" $false $false),
    (Field "AttemptedDate" "DateTime" $true $true)
  ) },
  @{ Name = "Approvals"; Columns = @(
    (Field "ApprovalID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "EntityType" "Text" $true $true),
    (Field "Action" "Text" $true $true),
    (Field "FromStatus" "Text" $true $true),
    (Field "ToStatus" "Text" $true $true),
    (Field "Reason" "Note" $false $false),
    (Field "ApprovedByEmail" "Text" $true $true),
    (Field "ActionDate" "DateTime" $true $true)
  ) },
  @{ Name = "Departments"; Columns = @(
    (Field "DepartmentID" "Text" $false $true),
    (Field "Description" "Text" $false $false),
    (Field "Active" "Boolean" $false $true)
  ) },
  @{ Name = "JobRoles"; Columns = @(
    (Field "RoleID" "Text" $false $true),
    (Field "Department" "Text" $false $true),
    (Field "Description" "Text" $false $false),
    (Field "Active" "Boolean" $false $true)
  ) },
  @{ Name = "Notifications"; Columns = @(
    (Field "NotificationID" "Text" $true $true),
    (Field "RecipientEmail" "Text" $true $true),
    (Field "TemplateKey" "Text" $true $true),
    (Field "EntityType" "Text" $false $true),
    (Field "EntityID" "Text" $false $true),
    (Field "BodyJson" "Note" $false $false),
    (Field "Status" "Text" $true $true),
    (Field "CreatedDate" "DateTime" $true $true)
  ) },
  @{ Name = "AuditLogs"; Columns = @(
    (Field "AuditID" "Text" $true $true),
    (Field "UserID" "Text" $true $true),
    (Field "UserEmail" "Text" $true $true),
    (Field "UserRole" "Text" $true $true),
    (Field "Action" "Text" $true $true),
    (Field "EntityType" "Text" $true $true),
    (Field "EntityID" "Text" $true $true),
    (Field "Timestamp" "DateTime" $true $true),
    (Field "CorrelationID" "Text" $false $true)
  ) },
  @{ Name = "ApplicationSettings"; Columns = @(
    (Field "SettingKey" "Text" $true $true),
    (Field "SettingValue" "Note" $false $false),
    (Field "Category" "Text" $false $true)
  ) },
  @{ Name = "InternalNotes"; Columns = @(
    (Field "NoteID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "EntityType" "Text" $true $true),
    (Field "NoteBody" "Note" $true $false),
    (Field "CreatedByEmail" "Text" $true $true),
    (Field "CreatedDate" "DateTime" $true $true),
    (Field "VisibilityScope" "Text" $true $true)
  ) },
  @{ Name = "InformationRequests"; Columns = @(
    (Field "RequestID" "Text" $true $true),
    (Field "OnboardingID" "Text" $true $true),
    (Field "RequestedByEmail" "Text" $false $true),
    (Field "Message" "Note" $true $false),
    (Field "RequestedDocumentType" "Text" $false $true),
    (Field "Status" "Text" $true $true),
    (Field "CreatedDate" "DateTime" $true $true),
    (Field "ResponseDate" "DateTime" $false $true)
  ) }
)

$libraries = @("Onboarding Documents", "Company Policies", "Training Resources")
$folders = @(
  "Onboarding Documents/Employees",
  "Company Policies/Policies",
  "Company Policies/Policies/CodeOfConduct",
  "Company Policies/Policies/InformationSecurity",
  "Company Policies/Policies/DataPrivacy",
  "Company Policies/Policies/AcceptableUse",
  "Company Policies/Policies/WorkFromHome",
  "Company Policies/Policies/Legal",
  "Training Resources/Training",
  "Training Resources/Training/HR",
  "Training Resources/Training/Security",
  "Training Resources/Training/Delivery",
  "Training Resources/Training/Tools"
)

function Connect-EosPnP {
  param([string]$Url)
  Connect-PnPOnline -Url $Url -Interactive -ClientId $ClientId
}

function Ensure-List {
  param(
    [string]$Name,
    [string]$Template
  )

  $existing = Get-PnPList -Identity $Name -ErrorAction SilentlyContinue
  if ($existing) {
    Write-Host "List/library exists: $Name"
    return
  }

  Write-Host "Creating $Template`: $Name"
  Invoke-WithRetry -Description "Create list/library $Name" -ScriptBlock {
    New-PnPList -Title $Name -Template $Template -EnableVersioning | Out-Null
  }
}

function Ensure-Field {
  param(
    [string]$ListName,
    [hashtable]$Column
  )

  $field = Get-PnPField -List $ListName -Identity $Column.Name -ErrorAction SilentlyContinue
  if (-not $field) {
    Write-Host "Creating column $ListName.$($Column.Name)"
    Add-PnPField `
      -List $ListName `
      -DisplayName $Column.DisplayName `
      -InternalName $Column.Name `
      -Type $Column.Type `
      -Required:$Column.Required | Out-Null
  }

  if ($Column.Indexed) {
    Set-PnPField -List $ListName -Identity $Column.Name -Values @{ Indexed = $true }
  }
}

function Get-GraphSiteId {
  $siteId = Invoke-PnPSPRestMethod -Url "/_api/site/id"
  $webId = Invoke-PnPSPRestMethod -Url "/_api/web/id"
  return "$hostname,$($siteId.value),$($webId.value)"
}

function Invoke-WithRetry {
  param(
    [string]$Description,
    [scriptblock]$ScriptBlock,
    [int]$Attempts = 24,
    [int]$DelaySeconds = 10
  )

  for ($attempt = 1; $attempt -le $Attempts; $attempt++) {
    try {
      return & $ScriptBlock
    } catch {
      if ($attempt -eq $Attempts) {
        throw
      }

      Write-Host "$Description not ready yet ($attempt/$Attempts). Waiting $DelaySeconds seconds..."
      Start-Sleep -Seconds $DelaySeconds
    }
  }
}

function Wait-SiteReady {
  Write-Host "Waiting for SharePoint site to be ready..."
  Invoke-WithRetry -Description "Site $siteUrl" -Attempts 36 -DelaySeconds 10 -ScriptBlock {
    Connect-EosPnP -Url $siteUrl
    Get-PnPWeb | Out-Null
    Get-PnPList | Out-Null
  }
}

Write-Host "Connecting to SharePoint admin as current user: $adminUrl"
Connect-EosPnP -Url $adminUrl

$currentUser = Get-PnPProperty -ClientObject (Get-PnPWeb) -Property CurrentUser
Write-Host "Signed in as: $($currentUser.Email)"

$existingSite = Get-PnPTenantSite -Url $siteUrl -ErrorAction SilentlyContinue
if (-not $existingSite) {
  Write-Host "Creating site: $siteUrl"
  $createSiteParams = @{
    Title = $SiteTitle
    Url = $siteUrl
    Owner = $currentUser.Email
    Template = "STS#3"
    TimeZone = 20
    Wait = $true
  }

  if ($RemoveDeletedSite) {
    Write-Host "Removing deleted site from recycle bin first: $siteUrl"
    $createSiteParams.RemoveDeletedSite = $true
  }

  New-PnPTenantSite @createSiteParams | Out-Null
} else {
  Write-Host "Site exists: $siteUrl"
}

Write-Host "Connecting to new site as current user: $siteUrl"
Wait-SiteReady

foreach ($list in $lists) {
  Ensure-List -Name $list.Name -Template "GenericList"
  foreach ($column in $list.Columns) {
    Ensure-Field -ListName $list.Name -Column $column
  }
}

foreach ($library in $libraries) {
  Ensure-List -Name $library -Template "DocumentLibrary"
}

foreach ($folder in $folders) {
  Write-Host "Ensuring folder: $folder"
  Resolve-PnPFolder -SiteRelativePath $folder | Out-Null
}

if ($Prune) {
  foreach ($listName in @("Clients", "Services")) {
    $existingList = Get-PnPList -Identity $listName -ErrorAction SilentlyContinue
    if ($existingList) {
      Write-Host "Deleting unused list: $listName"
      Remove-PnPList -Identity $listName -Force
    }
  }
}

$graphSiteId = Get-GraphSiteId

Write-Host ""
Write-Host "SharePoint current-user provisioning complete."
Write-Host ""
Write-Host "Program lists created/updated:"
($lists | ForEach-Object { $_.Name }) -join ", " | Write-Host
Write-Host ""
Write-Host "Libraries created/updated:"
$libraries -join ", " | Write-Host
Write-Host ""
Write-Host "Add/update these values in .env.local:"
Write-Host "SHAREPOINT_HOSTNAME=$hostname"
Write-Host "SHAREPOINT_SITE_URL=$siteUrl"
Write-Host "SHAREPOINT_SITE_ID=$graphSiteId"
