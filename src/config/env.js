import "dotenv/config";

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const port = Number(process.env.PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

// CORS_ORIGIN can be a comma-separated list:
//   CORS_ORIGIN=http://localhost:3000,https://m5clogs-com-frontend.vercel.app
const corsOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port,
  mongoUri: required("MONGODB_URI"),
  corsOrigins, // ← array now
  jwtSecret: process.env.JWT_SECRET ?? "change-me-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "12h",
  crmJwtSecret:
    process.env.CRM_JWT_SECRET ??
    `${process.env.JWT_SECRET ?? "change-me-in-production"}:crm`,
  crmAdminEmail: process.env.CRM_ADMIN_EMAIL ?? "altaf@m5cexpress.com",
  crmAdminPassword: process.env.CRM_ADMIN_PASSWORD ?? "admin123",
  adminId: process.env.ADMIN_ID ?? "admin",
  adminPassword: process.env.ADMIN_PASSWORD ?? "admin",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || "",
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || "",
    uploadFolder:
      process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "m5clogs-com-blogs",
  },
};
