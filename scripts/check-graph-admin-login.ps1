param(
  [Parameter(Mandatory = $true)]
  [string]$TenantId,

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

$scopes = @("Application.ReadWrite.All", "AppRoleAssignment.ReadWrite.All", "Directory.Read.All", "Sites.FullControl.All")

Write-Host "Signing in to Microsoft Graph..."
if ($Interactive) {
  Connect-MgGraph -TenantId $TenantId -Scopes $scopes
} else {
  Connect-MgGraph -TenantId $TenantId -Scopes $scopes -UseDeviceCode
}

$context = Get-MgContext
Write-Host ""
Write-Host "Signed in as: $($context.Account)"
Write-Host "Tenant: $($context.TenantId)"
Write-Host "Scopes:"
$context.Scopes | Sort-Object | ForEach-Object { Write-Host "- $_" }

$missing = $scopes | Where-Object { $context.Scopes -notcontains $_ }
if ($missing) {
  Write-Host ""
  Write-Host "Missing required scopes:"
  $missing | ForEach-Object { Write-Host "- $_" }
  exit 1
}

Write-Host ""
Write-Host "Graph admin login looks ready for runtime app registration."
