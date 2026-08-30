import { getSharePointConfig } from "@/config/sharepoint";
import { graphClient } from "@/services/graph/graphClient";

type DriveResponse = {
  value: Array<{ id: string; name: string }>;
};

type DriveChildrenResponse = {
  value: Array<{
    id: string;
    name: string;
    webUrl?: string;
    file?: unknown;
    folder?: unknown;
    listItem?: { fields?: Record<string, unknown> };
  }>;
};

type DriveItemResponse = {
  id: string;
  name: string;
  webUrl?: string;
};

export class DocumentLibraryClient {
  private readonly siteId = getSharePointConfig().siteId;

  async getDriveIdByName(libraryName: string) {
    const response = await graphClient.request<DriveResponse>(`/sites/${this.siteId}/drives`);
    const drive = response.value.find((item) => item.name === libraryName);
    if (!drive) {
      throw new Error(`Document library not found: ${libraryName}`);
    }
    return drive.id;
  }

  async listChildren(libraryName: string, folderPath?: string) {
    const driveId = await this.getDriveIdByName(libraryName);
    const path = folderPath ? `/drives/${driveId}/root:/${encodePath(folderPath)}:/children` : `/drives/${driveId}/root/children`;
    const response = await graphClient.request<DriveChildrenResponse>(path);
    return response.value;
  }

  async uploadFile(libraryName: string, folderPath: string, filename: string, content: ArrayBuffer, contentType: string) {
    const driveId = await this.getDriveIdByName(libraryName);
    await this.ensureFolderPath(driveId, folderPath);
    const safeFilename = filename.replace(/[<>:"\\|?*]/g, "-");
    const path = `/drives/${driveId}/root:/${encodePath(`${folderPath}/${Date.now()}-${safeFilename}`)}:/content`;
    return graphClient.request<DriveItemResponse>(path, {
      method: "PUT",
      rawBody: content,
      headers: {
        "Content-Type": contentType || "application/octet-stream"
      }
    });
  }

  private async ensureFolderPath(driveId: string, folderPath: string) {
    const segments = folderPath.split("/").filter(Boolean);
    let currentPath = "";

    for (const segment of segments) {
      const parentPath = currentPath ? `/drives/${driveId}/root:/${encodePath(currentPath)}:/children` : `/drives/${driveId}/root/children`;

      try {
        await graphClient.request<DriveItemResponse>(parentPath, {
          method: "POST",
          body: {
            name: segment,
            folder: {},
            "@microsoft.graph.conflictBehavior": "fail"
          }
        });
      } catch (error) {
        if (!(error instanceof Error) || !error.message.includes("409")) {
          throw error;
        }
      }

      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
    }
  }
}

export const documentLibraryClient = new DocumentLibraryClient();

function encodePath(path: string) {
  return path
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}
