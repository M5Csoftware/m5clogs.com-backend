import crypto from "crypto";
import express, { Router } from "express";
import { env } from "../config/env.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const FORBIDDEN_FOLDERS = new Set(["m5clogs-products"]);

export const uploadRouter = Router();

uploadRouter.post(
  "/",
  requireAdmin,
  express.json({ limit: "10mb" }),
  async (req, res) => {
    const { cloudName, apiKey, apiSecret, uploadFolder } = env.cloudinary;

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(503).json({
        success: false,
        error:
          "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in m5clogs.com-backend/.env.",
      });
    }

    // Strict isolation: never accept folder from request body, and block the Korean site's folder.
    const folder = uploadFolder.replace(/^\/+|\/+$/g, "");
    if (
      !folder ||
      FORBIDDEN_FOLDERS.has(folder) ||
      folder.startsWith("m5clogs-products/")
    ) {
      return res.status(403).json({
        success: false,
        error:
          "Upload blocked: CLOUDINARY_UPLOAD_FOLDER must be isolated from other sites (e.g. m5clogs-com-blogs).",
      });
    }

    const dataUri = typeof req.body?.dataUri === "string" ? req.body.dataUri : "";
    const match = /^data:(image\/[a-z0-9.+-]+);base64,[A-Za-z0-9+/=\s]+$/i.exec(
      dataUri,
    );

    if (!match) {
      return res.status(400).json({
        success: false,
        error: "A valid base64 image dataUri is required.",
      });
    }

    const mimeType = match[1].toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({
        success: false,
        error: `Unsupported image type (${mimeType}). Allowed: JPEG, PNG, WebP, GIF, AVIF.`,
      });
    }

    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const overwrite = "false";
      const uniqueFilename = "true";

      // Cloudinary signature params must be sorted alphabetically.
      const signatureBase = `folder=${folder}&overwrite=${overwrite}&timestamp=${timestamp}&unique_filename=${uniqueFilename}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(signatureBase)
        .digest("hex");

      const form = new FormData();
      form.append("file", dataUri);
      form.append("api_key", apiKey);
      form.append("timestamp", String(timestamp));
      form.append("folder", folder);
      form.append("overwrite", overwrite);
      form.append("unique_filename", uniqueFilename);
      form.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
        { method: "POST", body: form },
      );

      const uploadJson = await uploadRes.json();

      if (!uploadRes.ok || !uploadJson.secure_url) {
        return res.status(uploadRes.status || 500).json({
          success: false,
          error:
            uploadJson.error?.message || "Cloudinary image upload failed.",
        });
      }

      return res.json({
        ok: true,
        url: uploadJson.secure_url,
        publicId: uploadJson.public_id,
      });
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      return res.status(500).json({
        success: false,
        error: "Failed to upload image to Cloudinary.",
      });
    }
  },
);
