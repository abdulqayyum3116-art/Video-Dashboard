import { z } from "zod";
import { editors, platformKeys } from "./types.ts";

const ALLOWED_GOOGLE_HOSTS = new Set([
  "drive.google.com",
  "www.drive.google.com",
  "docs.google.com",
  "drive.usercontent.google.com",
]);

/** Validates that a URL is an HTTPS Google Drive or Google Docs sharing link with a path or query. */
export function isValidGoogleDriveUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === "https:" &&
      ALLOWED_GOOGLE_HOSTS.has(parsed.hostname.toLowerCase()) &&
      (parsed.pathname.length > 1 || parsed.search.length > 1)
    );
  } catch {
    return false;
  }
}

/** Validates that a URL is a valid HTTPS URL. */
export function isValidHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export const videoIdSchema = z.string().uuid("Invalid video ID.");

export const videoSchema = z.object({
  editor: z.enum(editors, { message: "Select a valid editor." }),
  topic: z
    .string()
    .trim()
    .min(2, "Topic must be at least 2 characters.")
    .max(120, "Keep the topic under 120 characters."),
  driveUrl: z
    .string()
    .trim()
    .url("Enter a valid Google Drive or Google Docs URL.")
    .refine(
      isValidGoogleDriveUrl,
      "Use an HTTPS Google Drive or Google Docs sharing link (drive.google.com or docs.google.com).",
    ),
  captionsUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (url) => url === "" || isValidGoogleDriveUrl(url),
      "Use an HTTPS Google Drive or Google Docs link for captions (drive.google.com or docs.google.com).",
    )
    .transform((url) => (url === "" ? null : url)),
  thumbnailUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (url) => url === "" || isValidHttpsUrl(url),
      "Use a valid HTTPS link for the thumbnail.",
    )
    .transform((url) => (url === "" ? null : url)),
});

export const updateVideoSchema = videoSchema.extend({
  id: videoIdSchema,
});

export const togglePlatformSchema = z.object({
  id: videoIdSchema,
  platform: z.enum(platformKeys, { message: "Unknown publishing platform." }),
  published: z.boolean(),
});
