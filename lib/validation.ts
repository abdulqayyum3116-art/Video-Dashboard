import { z } from "zod";
import { editors, platformKeys } from "./types.ts";

/** Validates that a URL is an HTTPS Google Drive link with a non-empty path. */
export function isValidGoogleDriveUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "drive.google.com" &&
      parsed.pathname.length > 1
    );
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
    .url("Enter a valid Google Drive URL.")
    .refine(isValidGoogleDriveUrl, "Use an HTTPS Google Drive sharing link (https://drive.google.com/...)."),
  captionsUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (url) => url === "" || isValidGoogleDriveUrl(url),
      "Use an HTTPS Google Drive sharing link (https://drive.google.com/...) for captions.",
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
