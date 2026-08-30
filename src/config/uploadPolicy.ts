export const uploadPolicy = {
  allowedExtensions: (process.env.ALLOWED_UPLOAD_EXTENSIONS ?? ".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx")
    .split(",")
    .map((extension) => extension.trim().toLowerCase()),
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB ?? "15")
};

