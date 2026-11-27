"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { editors, platformKeys, type ActionResult, type PlatformKey } from "@/lib/types";
import { statusColumn, timestampColumn } from "@/lib/video-utils";

const videoSchema = z.object({
  editor: z.enum(editors),
  topic: z.string().trim().min(2, "Topic must be at least 2 characters.").max(120, "Keep the topic under 120 characters."),
  driveUrl: z.string().trim().url("Enter a valid Google Drive URL.").refine((url) => {
    try { return new URL(url).hostname === "drive.google.com"; } catch { return false; }
  }, "Use a drive.google.com link."),
});

async function authenticatedClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has expired. Please sign in again.");
  return supabase;
}

export async function createVideo(input: { editor: string; topic: string; driveUrl: string }): Promise<ActionResult> {
  const parsed = videoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video details." };
  try {
    const supabase = await authenticatedClient();
    const { error } = await supabase.from("videos").insert({ editor: parsed.data.editor, topic: parsed.data.topic, drive_url: parsed.data.driveUrl });
    if (error) throw error;
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not add the video." };
  }
}

export async function updateVideo(input: { id: string; editor: string; topic: string; driveUrl: string }): Promise<ActionResult> {
  const parsed = videoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video details." };
  try {
    const supabase = await authenticatedClient();
    const { error } = await supabase.from("videos").update({ editor: parsed.data.editor, topic: parsed.data.topic, drive_url: parsed.data.driveUrl }).eq("id", input.id);
    if (error) throw error;
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not update the video." };
  }
}

export async function togglePlatform(input: { id: string; platform: PlatformKey; published: boolean }): Promise<ActionResult> {
  if (!platformKeys.includes(input.platform)) return { ok: false, error: "Unknown publishing platform." };
  try {
    const supabase = await authenticatedClient();
    const updates = {
      [statusColumn(input.platform)]: input.published,
      [timestampColumn(input.platform)]: input.published ? new Date().toISOString() : null,
    };
    const { error } = await supabase.from("videos").update(updates).eq("id", input.id);
    if (error) throw error;
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not change the status." };
  }
}

export async function deleteVideo(id: string): Promise<ActionResult> {
  try {
    const supabase = await authenticatedClient();
    const { error } = await supabase.from("videos").delete().eq("id", id);
    if (error) throw error;
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Could not delete the video." };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
