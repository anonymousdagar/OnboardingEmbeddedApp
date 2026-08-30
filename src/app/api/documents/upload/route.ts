import { appConfig } from "@/config/app";
import { getSharePointConfig } from "@/config/sharepoint";
import { uploadPolicy } from "@/config/uploadPolicy";
import { getRepositoryFactory } from "@/repositories/factory";
import { documentLibraryClient } from "@/services/graph/documentLibraries";
import { getCurrentPortalSession } from "@/services/auth/session";

export async function POST(request: Request) {
  const principal = await getCurrentPortalSession();
  if (!principal) {
    return Response.json({ ok: false, error: "Not authenticated." }, { status: 401 });
  }

  const formData = await request.formData();
  let onboardingId = String(formData.get("onboardingId") ?? "");
  const documentType = String(formData.get("documentType") ?? "");
  const upload = formData.get("file");

  if (!onboardingId || !documentType || !(upload instanceof File)) {
    return Response.json({ ok: false, error: "Missing required upload details." }, { status: 400 });
  }

  const extension = `.${upload.name.split(".").pop()?.toLowerCase() ?? ""}`;
  if (!uploadPolicy.allowedExtensions.includes(extension)) {
    return Response.json({ ok: false, error: `Unsupported file type. Allowed types: ${uploadPolicy.allowedExtensions.join(", ")}` }, { status: 400 });
  }

  if (upload.size > uploadPolicy.maxUploadSizeMb * 1024 * 1024) {
    return Response.json({ ok: false, error: `File is larger than ${uploadPolicy.maxUploadSizeMb} MB.` }, { status: 400 });
  }

  if (onboardingId === "EMP-DRAFT") {
    const repositories = getRepositoryFactory();
    const requests = await repositories.onboarding.findByOwnerExternalUserId(principal.userId);
    const request = requests.find((item) => item.entityType === "Employee");
    if (!request) {
      return Response.json({ ok: false, error: "No employee onboarding request found for this portal user." }, { status: 404 });
    }
    onboardingId = request.onboardingId;
  }

  if (appConfig.dataProvider === "sharepoint") {
    try {
      const config = getSharePointConfig();
      const item = await documentLibraryClient.uploadFile(config.libraries.onboardingDocuments, `Employees/${onboardingId}`, upload.name, await upload.arrayBuffer(), upload.type);

      return Response.json({
        ok: true,
        document: {
          onboardingId,
          documentType,
          filename: item.name,
          sizeBytes: upload.size,
          webUrl: item.webUrl,
          uploadedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      return Response.json({ ok: false, error: error instanceof Error ? error.message : "SharePoint upload failed." }, { status: 502 });
    }
  }

  return Response.json({
    ok: true,
    document: {
      onboardingId,
      documentType,
      filename: upload.name,
      sizeBytes: upload.size,
      uploadedAt: new Date().toISOString()
    }
  });
}
