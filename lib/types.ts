import type { Database } from "@/lib/database.types";

export const editors = ["Hamza", "Nabeel", "Admin"] as const;
export type Editor = (typeof editors)[number];

export const platformKeys = ["facebook_instagram", "youtube", "linkedin", "linkedin_codesquad", "threads"] as const;
export type PlatformKey = (typeof platformKeys)[number];

export type Video = Database["public"]["Tables"]["videos"]["Row"];

export type ActionResult = { ok: true } | { ok: false; error: string };
