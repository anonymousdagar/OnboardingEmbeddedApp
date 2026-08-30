"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileUp, Trash2, Upload } from "lucide-react";
import { uploadPolicy } from "@/config/uploadPolicy";
import { Button } from "@/components/ui/button";

type UploadedFile = {
  id: string;
  file: File;
  name: string;
  size: number;
  documentType: string;
  status: "ready" | "uploaded";
};

const documentTypes = ["Identity proof", "Address proof", "Education certificate", "Experience letter", "Bank details", "Other"];

export function DocumentUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [documentType, setDocumentType] = useState(documentTypes[0]);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  function onFilesSelected(selectedFiles: FileList | null) {
    setError(null);
    if (!selectedFiles || selectedFiles.length === 0) {
      return;
    }

    const maxBytes = uploadPolicy.maxUploadSizeMb * 1024 * 1024;
    const nextFiles: UploadedFile[] = [];

    for (const file of Array.from(selectedFiles)) {
      const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
      if (!uploadPolicy.allowedExtensions.includes(extension)) {
        setError(`Unsupported file type: ${file.name}. Allowed types: ${uploadPolicy.allowedExtensions.join(", ")}`);
        continue;
      }
      if (file.size > maxBytes) {
        setError(`${file.name} is larger than ${uploadPolicy.maxUploadSizeMb} MB.`);
        continue;
      }
      nextFiles.push({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        size: file.size,
        documentType,
        status: "ready"
      });
    }

    setFiles((current) => [...current, ...nextFiles]);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function uploadFiles() {
    const readyFiles = files.filter((file) => file.status === "ready");
    if (readyFiles.length === 0) {
      setError("Select at least one document before uploading.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      for (const readyFile of readyFiles) {
        const formData = new FormData();
        formData.append("onboardingId", "EMP-DRAFT");
        formData.append("documentType", readyFile.documentType);
        formData.append("file", readyFile.file);

        const response = await fetch("/api/documents/upload", {
          method: "POST",
          body: formData
        });

        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Upload failed");
        }

        setFiles((current) => current.map((file) => (file.id === readyFile.id ? { ...file, status: "uploaded" } : file)));
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }

  function removeFile(id: string) {
    setFiles((current) => current.filter((file) => file.id !== id));
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-dashed bg-white p-6">
        <div className="text-center">
          <Upload className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-3 font-medium">Upload employee documents</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Allowed: {uploadPolicy.allowedExtensions.join(", ")}. Maximum size: {uploadPolicy.maxUploadSizeMb} MB per file.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[220px_1fr]">
          <label className="space-y-2 text-sm font-medium">
            Document type <span className="text-destructive">*</span>
            <select value={documentType} onChange={(event) => setDocumentType(event.target.value)} className="h-11 w-full rounded-md border bg-white px-3 text-sm">
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            File <span className="text-destructive">*</span>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={uploadPolicy.allowedExtensions.join(",")}
              className="block h-11 w-full rounded-md border bg-white px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm file:font-medium"
              onChange={(event) => onFilesSelected(event.target.files)}
            />
          </label>
        </div>

        {error ? <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-destructive">{error}</p> : null}

        <div className="mt-5 flex justify-end">
          <Button type="button" onClick={uploadFiles} disabled={isUploading || files.every((file) => file.status === "uploaded")}>
            <FileUp className="h-4 w-4" /> {isUploading ? "Uploading..." : "Upload selected files"}
          </Button>
        </div>
      </div>

      {files.length > 0 ? (
        <div className="rounded-lg border bg-white">
          <div className="border-b px-4 py-3">
            <h3 className="font-semibold">Selected documents</h3>
          </div>
          <div className="divide-y">
            {files.map((file) => (
              <div key={file.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {file.documentType} - {formatBytes(file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={file.status === "uploaded" ? "inline-flex items-center gap-1 text-sm font-medium text-emerald-700" : "text-sm font-medium text-muted-foreground"}>
                    {file.status === "uploaded" ? <CheckCircle2 className="h-4 w-4" /> : null}
                    {file.status === "uploaded" ? "Uploaded" : "Ready"}
                  </span>
                  <Button type="button" size="sm" variant="ghost" aria-label={`Remove ${file.name}`} onClick={() => removeFile(file.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
