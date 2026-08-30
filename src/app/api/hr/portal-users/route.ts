import { createEmployeeSchema } from "@/schemas/hrEmployee";
import { getSharePointConfig } from "@/config/sharepoint";
import { sharePointListClient } from "@/services/graph/sharePointLists";
import { sendEmployeeCredentialsEmail } from "@/services/graph/mail";
import { portalUserService } from "@/services/auth/portalUsers";
import { getCurrentPortalSession } from "@/services/auth/session";
import { canManageUsers } from "@/services/authorization/policies";

export async function POST(request: Request) {
  const principal = await getCurrentPortalSession();
  if (!principal) {
    return Response.json({ ok: false, error: "Not authenticated." }, { status: 401 });
  }
  if (!canManageUsers(principal)) {
    return Response.json({ ok: false, error: "You do not have permission to create portal users." }, { status: 403 });
  }

  const payload = createEmployeeSchema.safeParse(await request.json().catch(() => null));
  if (!payload.success) {
    return Response.json({ ok: false, error: "Enter all required employee details." }, { status: 400 });
  }

  const temporaryPassword = `Eos@${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`;
  const displayName = `${payload.data.firstName} ${payload.data.lastName}`;

  try {
    const user = await portalUserService.createUser({
      username: payload.data.portalUsername,
      email: payload.data.employeeEmail,
      displayName,
      role: "Employee",
      password: temporaryPassword,
      mustChangePassword: true
    });
    const config = getSharePointConfig();
    const now = new Date().toISOString();
    const onboardingId = `EMP-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const employeeId = `EMPLOYEE-${String(Date.now()).slice(-6)}`;

    const onboardingFields = {
      Title: onboardingId,
      OnboardingID: onboardingId,
      EntityType: "Employee",
      Status: "SUBMITTED",
      OwnerExternalUserID: user.userId,
      OwnerEmail: payload.data.employeeEmail,
      SubmittedDate: now,
      LastUpdated: now,
      Department: payload.data.department,
      AssignedReviewerEmail: principal.email,
      ProfileData: JSON.stringify({
        firstName: payload.data.firstName,
        lastName: payload.data.lastName,
        department: payload.data.department,
        designation: payload.data.designation,
        joiningDate: payload.data.joiningDate,
        managerEmail: payload.data.managerEmail,
        onboardingNotes: payload.data.onboardingNotes
      })
    };

    const employeeFields = {
      Title: displayName,
      EmployeeID: employeeId,
      FullName: displayName,
      WorkEmail: payload.data.employeeEmail,
      PersonalEmail: payload.data.employeeEmail,
      Department: payload.data.department,
      Designation: payload.data.designation,
      Manager: payload.data.managerEmail,
      JoiningDate: payload.data.joiningDate,
      OnboardingRequestID: onboardingId,
      Status: "Submitted",
      CreatedDate: now
    };

    await sharePointListClient.createItem(config.lists.onboardingRequests, onboardingFields);
    await sharePointListClient.createItem(config.lists.employees, employeeFields);
    await sendEmployeeCredentialsEmail({
      toEmail: payload.data.employeeEmail,
      toName: displayName,
      username: payload.data.portalUsername,
      temporaryPassword,
      onboardingId
    });

    return Response.json({
      ok: true,
      user: {
        username: payload.data.portalUsername,
        email: payload.data.employeeEmail,
        temporaryPassword,
        onboardingId,
        emailSent: true
      }
    });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Unable to create portal user." }, { status: 409 });
  }
}
