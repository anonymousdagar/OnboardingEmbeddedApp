import { graphClient } from "@/services/graph/graphClient";

type SendEmployeeCredentialsEmailInput = {
  toEmail: string;
  toName: string;
  username: string;
  temporaryPassword: string;
  onboardingId: string;
};

function getNotificationFromEmail() {
  const fromEmail = process.env.NOTIFICATION_FROM_EMAIL?.trim();
  if (!fromEmail) {
    throw new Error("Set NOTIFICATION_FROM_EMAIL to a licensed mailbox that can send employee onboarding emails.");
  }
  return fromEmail;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendEmployeeCredentialsEmail(input: SendEmployeeCredentialsEmailInput) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  const fromEmail = getNotificationFromEmail();
  const safeName = escapeHtml(input.toName);
  const safeUsername = escapeHtml(input.username);
  const safePassword = escapeHtml(input.temporaryPassword);
  const safeOnboardingId = escapeHtml(input.onboardingId);
  const safeAppUrl = escapeHtml(appUrl);

  await graphClient.request<void>(`/users/${encodeURIComponent(fromEmail)}/sendMail`, {
    method: "POST",
    body: {
      message: {
        subject: "Your OnboardingPortal login details",
        body: {
          contentType: "HTML",
          content: `
            <p>Hello ${safeName},</p>
            <p>Your OnboardingPortal employee account has been created.</p>
            <p><strong>Portal URL:</strong> <a href="${safeAppUrl}">${safeAppUrl}</a></p>
            <p><strong>Username:</strong> ${safeUsername}<br />
            <strong>Temporary password:</strong> ${safePassword}<br />
            <strong>Onboarding ID:</strong> ${safeOnboardingId}</p>
            <p>Please sign in and change your password when prompted.</p>
          `
        },
        toRecipients: [
          {
            emailAddress: {
              address: input.toEmail,
              name: input.toName
            }
          }
        ]
      },
      saveToSentItems: true
    }
  });
}
