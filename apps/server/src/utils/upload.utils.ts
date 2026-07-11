import { getCloudinary } from "../config/cloudinary";
import { ERROR_CODES } from "../constants/errorCodes";

export async function uploadImageBuffer(
  buffer: Buffer,
  folder: string,
  transformation?: Record<string, string | number | boolean>,
): Promise<{ url: string; publicId: string }> {
  const cloudinary = getCloudinary();
  if (!cloudinary) {
    throw new Error(ERROR_CODES.UPLOAD_002);
  }
  const b64 = buffer.toString("base64");
  const dataUri = `data:image/jpeg;base64,${b64}`;
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    ...(transformation ? { transformation: [transformation] } : {}),
  });
  return { url: res.secure_url, publicId: res.public_id };
}

export async function uploadBinaryBuffer(
  buffer: Buffer,
  folder: string,
  mime: string,
): Promise<{ url: string; publicId: string }> {
  const cloudinary = getCloudinary();
  if (!cloudinary) {
    throw new Error(ERROR_CODES.UPLOAD_002);
  }
  const dataUri = `data:${mime};base64,${buffer.toString("base64")}`;
  const resourceType = mime === "application/pdf" ? "raw" : "image";
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: resourceType,
  });
  return { url: res.secure_url, publicId: res.public_id };
}
