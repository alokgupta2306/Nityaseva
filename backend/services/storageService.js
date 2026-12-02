import { v4 as uuidv4 } from "uuid";
import cloudinary from "../config/cloudinary.js";
import { env } from "../config/env.js";

export const uploadPrivateImage = async (buffer, folder = "nityaseva/verifications") => {
  if (!env.cloudinary.cloudName) {
    return `local-ref-${uuidv4()}`;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        type: "authenticated",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.public_id);
      }
    );
    stream.end(buffer);
  });
};

export const getSignedPrivateUrl = (publicId) => {
  if (!publicId || !env.cloudinary.cloudName || publicId.startsWith("local-ref-")) {
    return null;
  }
  const expiresAt = Math.floor(Date.now() / 1000) + 5 * 60; // 5 minutes
  return cloudinary.url(publicId, {
    type: "authenticated",
    sign_url: true,
    expires_at: expiresAt,
    secure: true,
  });
};

export const deletePrivateImage = async (publicId) => {
  if (!publicId || !env.cloudinary.cloudName || publicId.startsWith("local-ref-")) {
    return;
  }
  await cloudinary.uploader.destroy(publicId, { type: "authenticated", resource_type: "image" });
};