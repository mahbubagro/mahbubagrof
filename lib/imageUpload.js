import { apiRequest } from "./api";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function uploadClinicImage(file, token, category) {
  if (!allowedTypes.has(file.type)) {
    throw new Error("শুধু JPG, PNG অথবা WebP ছবি আপলোড করা যাবে");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("প্রতিটি ছবির আকার সর্বোচ্চ ৫ MB হতে পারবে");
  }

  const signedUpload = await apiRequest("/uploads/animal-image/signature", token, {
    method: "POST",
    body: JSON.stringify({ category }),
  });
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signedUpload.apiKey);
  body.append("timestamp", String(signedUpload.timestamp));
  body.append("public_id", signedUpload.publicId);
  body.append("allowed_formats", signedUpload.allowedFormats);
  body.append("signature", signedUpload.signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${signedUpload.cloudName}/image/upload`, {
    method: "POST",
    body,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (/invalid cloud_name/i.test(payload.error?.message || "")) {
      throw new Error("Cloudinary কনফিগারেশন সঠিক নয়। backend-এর CLOUDINARY_CLOUD_NAME-এ Cloudinary Dashboard-এর সঠিক Cloud name সেট করুন।");
    }
    throw new Error(payload.error?.message || "ছবি আপলোড করা যায়নি");
  }
  if (payload.public_id !== signedUpload.publicId) {
    throw new Error("আপলোড করা ছবির পরিচয় যাচাই করা যায়নি");
  }
  return { publicId: payload.public_id };
}
