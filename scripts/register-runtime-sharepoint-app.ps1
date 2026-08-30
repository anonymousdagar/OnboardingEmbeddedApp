param(
  [Parameter(Mandatory = $true)]
  [string]$TenantId,

  [Parameter(Mandatory = $false)]
  [string]$DisplayName = "OnboardingPortal Runtime",

  [Parameter(Mandatory = $false)]
  [string]$SiteId,

  [Parameter(Mandatory = $false)]
  [string]$SiteUrl,

  [Parameter(Mandatory = $false)]
  [ValidateSet("read", "write", "manage", "fullcontrol")]
  [string]$SiteRole = "write",

  [Parameter(Mandatory = $false)]
  [int]$SecretMonths = 12,

  [Parameter(Mandatory = $false)]
  [switch]$UpdateEnvLocal,

  [Parameter(Mandatory = $false)]
  [switch]$Interactive
)

$ErrorActionPreference = "Stop"

if ($PSVersionTable.PSVersion.Major -lt 7 -or ($PSVersionTable.PSVersion.Major -eq 7 -and $PSVersionTable.PSVersion.Minor -lt 4)) {
  Write-Error "Microsoft.Graph PowerShell works best with PowerShell 7.4 or newer. Run this with pwsh, not Windows PowerShell 5.1."
  exit 1
}

if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
  Write-Host "Installing Microsoft.Graph for current user..."
  Install-Module Microsoft.Graph -Scope CurrentUser -Force
}

Import-Module Microsoft.Graph.Authentication
Import-Module Microsoft.Graph.Applications

function Read-EnvFile {
  param([string]$Path)

  $values = @{}
  if (-not (Test-Path -LiteralPath $Path)) {
    return $values
  }

  Get-Content -LiteralPath $Path | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith("#")) {
      return
    }

    $parts = $line -split "=", 2
    if ($parts.Length -eq 2) {
      $values[$parts[0].Trim()] = $parts[1].Trim().Trim('"').Trim("'")
    }
  }

  return $values
}

function Set-EnvValue {
  param(
    [string]$Path,
    [string]$Key,
    [string]$Value
  )

  $lines = @()
  if (Test-Path -LiteralPath $Path) {
    $lines = @(Get-Content -LiteralPath $Path)
  }

  $updated = $false
  $nextLines = $lines | ForEach-Object {
    if ($_ -match "^$([regex]::Escape($Key))=") {
      $updated = $true
      "$Key=$Value"
    } else {
      $_
    }
  }

  if (-not $updated) {
    $nextLines += "$Key=$Value"
  }

  Set-Content -LiteralPath $Path -Value $nextLines
}

function Get-ServicePrincipalByAppId {
  param([string]$AppId)

  return Get-MgServicePrincipal -Filter "appId eq '$AppId'" -ConsistencyLevel eventual -ErrorAction Stop
}

function Ensure-ServicePrincipalByAppId {
  param([string]$AppId)

  $servicePrincipal = Get-ServicePrincipalByAppId -AppId $AppId
  if ($servicePrincipal) {
    return $servicePrincipal
  }

  New-MgServicePrincipal -AppId $AppId | Out-Null

  for ($attempt = 1; $attempt -le 12; $attempt++) {
    $servicePrincipal = Get-ServicePrincipalByAppId -AppId $AppId
    if ($servicePrincipal) {
      return $servicePrincipal
    }

    Start-Sleep -Seconds 5
  }

  throw "Service principal did not become available for appId $AppId."
}

function Get-AppRoleByValue {
  param(
    [object]$ServicePrincipal,
    [string]$Value
  )

  $role = $ServicePrincipal.AppRoles | Where-Object {
    $_.Value -eq $Value -and $_.AllowedMemberTypes -contains "Application"
  } | Select-Object -First 1

  if (-not $role) {
    throw "Could not find application permission role '$Value'."
  }

  return $role
}

function Ensure-AppRoleAssignment {
  param(
    [string]$PrincipalId,
    [string]$ResourceId,
    [string]$AppRoleId,
    [string]$RoleName
  )

  $existing = Get-MgServicePrincipalAppRoleAssignment -ServicePrincipalId $PrincipalId -All | Where-Object {
    $_.ResourceId -eq $ResourceId -and $_.AppRoleId -eq $AppRoleId
  } | Select-Object -First 1

  if ($existing) {
    Write-Host "Admin consent already present: $RoleName"
    return
  }

  Write-Host "Granting admin consent: $RoleName"
  New-MgServicePrincipalAppRoleAssignment `
    -ServicePrincipalId $PrincipalId `
    -PrincipalId $PrincipalId `
    -ResourceId $ResourceId `
    -AppRoleId $AppRoleId | Out-Null
}

$envValues = Read-EnvFile -Path ".env.local"
if (-not $SiteId -and $envValues["SHAREPOINT_SITE_ID"]) {
  $SiteId = $envValues["SHAREPOINT_SITE_ID"]
}
if (-not $SiteUrl -and $envValues["SHAREPOINT_SITE_URL"]) {
  $SiteUrl = $envValues["SHAREPOINT_SITE_URL"]
}

Write-Host "Connecting to Microsoft Graph as current admin user..."
$connectScopes = @("Application.ReadWrite.All", "AppRoleAssignment.ReadWrite.All", "Directory.Read.All", "Sites.FullControl.All")
if ($Interactive) {
  Connect-MgGraph -TenantId $TenantId -Scopes $connectScopes
} else {
  Connect-MgGraph -TenantId $TenantId -Scopes $connectScopes -UseDeviceCode
}

$context = Get-MgContext
Write-Host "Signed in as: $($context.Account)"
Write-Host "Tenant: $($context.TenantId)"
Write-Host "Scopes: $($context.Scopes -join ', ')"

foreach ($requiredScope in $connectScopes) {
  if ($context.Scopes -notcontains $requiredScope) {
    throw "Missing delegated scope after sign-in: $requiredScope. Sign in with a tenant admin account and consent to the requested permissions."
  }
}

$graphAppId = "00000003-0000-0000-c000-000000000000"
$graphServicePrincipal = Ensure-ServicePrincipalByAppId -AppId $graphAppId
$sitesSelectedRole = Get-AppRoleByValue -ServicePrincipal $graphServicePrincipal -Value "Sites.Selected"
$mailSendRole = Get-AppRoleByValue -ServicePrincipal $graphServicePrincipal -Value "Mail.Send"

Write-Host "Creating runtime app registration: $DisplayName"
$app = New-MgApplication `
  -DisplayName $DisplayName `
  -SignInAudience "AzureADMyOrg" `
  -RequiredResourceAccess @(
    @{
      ResourceAppId = $graphAppId
      ResourceAccess = @(
        @{
          Id = $sitesSelectedRole.Id
          Type = "Role"
        },
        @{
          Id = $mailSendRole.Id
          Type = "Role"
        }
      )
    }
  )

$secret = Add-MgApplicationPassword -ApplicationId $app.Id -PasswordCredential @{
  DisplayName = "nextjs-runtime"
  EndDateTime = (Get-Date).AddMonths($SecretMonths)
}

$runtimeServicePrincipal = New-MgServicePrincipal -AppId $app.AppId
Start-Sleep -Seconds 5
$runtimeServicePrincipal = Ensure-ServicePrincipalByAppId -AppId $app.AppId

Ensure-AppRoleAssignment `
  -PrincipalId $runtimeServicePrincipal.Id `
  -ResourceId $graphServicePrincipal.Id `
  -AppRoleId $sitesSelectedRole.Id `
  -RoleName "Microsoft Graph Sites.Selected"

Ensure-AppRoleAssignment `
  -PrincipalId $runtimeServicePrincipal.Id `
  -ResourceId $graphServicePrincipal.Id `
  -AppRoleId $mailSendRole.Id `
  -RoleName "Microsoft Graph Mail.Send"

if ($SiteId) {
  $permissionBody = @{
    roles = @($SiteRole)
    grantedToIdentities = @(
      @{
        application = @{
          id = $app.AppId
          displayName = $DisplayName
        }
      }
    )
  } | ConvertTo-Json -Depth 10

  $encodedSiteId = [System.Uri]::EscapeDataString($SiteId)
  Write-Host "Granting site-level '$SiteRole' access to runtime app for site: $SiteId"
  Invoke-MgGraphRequest `
    -Method POST `
    -Uri "https://graph.microsoft.com/v1.0/sites/$encodedSiteId/permissions" `
    -Body $permissionBody `
    -ContentType "application/json" | Out-Null
} else {
  Write-Host "SiteId was not provided and SHAREPOINT_SITE_ID was not found in .env.local. Skipping site-level Sites.Selected grant."
}

if ($UpdateEnvLocal) {
  Write-Host "Updating .env.local with runtime app values..."
  Set-EnvValue -Path ".env.local" -Key "DATA_PROVIDER" -Value "sharepoint"
  Set-EnvValue -Path ".env.local" -Key "ENTRA_TENANT_ID" -Value $TenantId
  Set-EnvValue -Path ".env.local" -Key "ENTRA_CLIENT_ID" -Value $app.AppId
  Set-EnvValue -Path ".env.local" -Key "ENTRA_CLIENT_SECRET" -Value $secret.SecretText
  if ($SiteUrl) {
    Set-EnvValue -Path ".env.local" -Key "SHAREPOINT_SITE_URL" -Value $SiteUrl
  }
  if ($SiteId) {
    Set-EnvValue -Path ".env.local" -Key "SHAREPOINT_SITE_ID" -Value $SiteId
  }
}

Write-Host ""
Write-Host "Runtime SharePoint app registration complete."
Write-Host ""
Write-Host "Add/update these values in .env.local:"
Write-Host "DATA_PROVIDER=sharepoint"
Write-Host "ENTRA_TENANT_ID=$TenantId"
Write-Host "ENTRA_CLIENT_ID=$($app.AppId)"
Write-Host "ENTRA_CLIENT_SECRET=$($secret.SecretText)"
if ($SiteUrl) {
  Write-Host "SHAREPOINT_SITE_URL=$SiteUrl"
}
if ($SiteId) {
  Write-Host "SHAREPOINT_SITE_ID=$SiteId"
}
Write-Host ""
Write-Host "Keep the secret somewhere safe. Microsoft only shows it once."
Write-Host "Restart the Next.js dev server after updating .env.local."
