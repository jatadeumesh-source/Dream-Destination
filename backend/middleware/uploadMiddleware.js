import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROFILE_UPLOAD_DIR = path.resolve(__dirname, "../uploads/profile-images");
export const PROFILE_IMAGE_URL_PREFIX = "/uploads/profile-images/";
export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

const supportedImages = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

class ImageUploadValidationError extends Error {
  constructor(message) { super(message); this.statusCode = 415; }
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PROFILE_IMAGE_BYTES, files: 1, fields: 1, parts: 2 },
  fileFilter(_req, file, callback) {
    const extensions = supportedImages[file.mimetype];
    const extension = path.extname(file.originalname || "").toLowerCase();
    if (!extensions || !extensions.includes(extension)) {
      return callback(new ImageUploadValidationError("Upload a JPEG, PNG, or WebP image"));
    }
    return callback(null, true);
  },
});

export function profileImageUpload(req, res, next) {
  imageUpload.single("image")(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      return res.status(tooLarge ? 413 : 400).json({
        success: false,
        message: tooLarge ? "Profile image must be 5 MB or smaller" : "Invalid image upload request",
      });
    }
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.statusCode === 415 ? error.message : "Invalid image upload request",
    });
  });
}

export function getVerifiedImageExtension(file) {
  if (!file?.buffer || file.buffer.length === 0 || file.buffer.length > MAX_PROFILE_IMAGE_BYTES) return null;
  const { buffer } = file;
  if (file.mimetype === "image/jpeg" && buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
  if (file.mimetype === "image/png" && buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ".png";
  if (file.mimetype === "image/webp" && buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return ".webp";
  return null;
}

export async function storeProfileImage(file, uploadDirectory = PROFILE_UPLOAD_DIR) {
  const extension = getVerifiedImageExtension(file);
  if (!extension) throw new ImageUploadValidationError("Image contents do not match a supported JPEG, PNG, or WebP format");
  const filename = `${randomUUID()}${extension}`;
  const absolutePath = path.resolve(uploadDirectory, filename);
  if (path.dirname(absolutePath) !== path.resolve(uploadDirectory)) throw new ImageUploadValidationError("Invalid image path");
  await mkdir(uploadDirectory, { recursive: true });
  await writeFile(absolutePath, file.buffer, { flag: "wx", mode: 0o640 });
  return { filename, absolutePath, publicPath: `${PROFILE_IMAGE_URL_PREFIX}${filename}` };
}

export async function removeManagedProfileImage(storedPath, uploadDirectory = PROFILE_UPLOAD_DIR) {
  if (typeof storedPath !== "string" || !storedPath.startsWith(PROFILE_IMAGE_URL_PREFIX)) return false;
  const filename = storedPath.slice(PROFILE_IMAGE_URL_PREFIX.length);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/i.test(filename)) return false;
  const absolutePath = path.resolve(uploadDirectory, filename);
  if (path.dirname(absolutePath) !== path.resolve(uploadDirectory)) return false;
  try {
    await unlink(absolutePath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}
