"use server";

import { revalidatePath } from "next/cache";
import { canManageEditor, canPublishVideos, resolveWorkspaceAccess } from "@/lib/auth";
import type { Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, PlatformKey } from "@/lib/types";
import {
  togglePlatformSchema,
  updateVideoSchema,
  videoIdSchema,
  videoSchema,
} from "@/lib/validation";

type VideoUpdate = Database["public"]["Tables"]["videos"]["Update"];

function platformUpdateFields(platform: PlatformKey, published: boolean): VideoUpdate {
  const timestamp = published ? new Date().toISOString() : null;
  switch (platform) {
    case "facebook_instagram":
      return { facebook_instagram_status: published, facebook_instagram_published_at: timestamp };
    case "youtube":
      return { youtube_status: published, youtube_published_at: timestamp };
    case "linkedin":
      return { linkedin_status: published, linkedin_published_at: timestamp };
    case "linkedin_codesquad":
      return { linkedin_codesquad_status: published, linkedin_codesquad_published_at: timestamp };
    case "threads":
      return { threads_status: published, threads_published_at: timestamp };
  }
}

class AuthError extends Error {}

async function authenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new AuthError("Your session has expired. Please sign in again.");
  }

  const access = resolveWorkspaceAccess(user);
  if (access.kind === "unauthorized") {
    throw new AuthError("Your account is not authorized to manage videos.");
  }

  return { supabase, user, access };
}

function mapActionError(error: unknown, fallback: string): string {
  if (error instanceof AuthError) {
    return error.message;
  }
  console.error("[ContentFlow action error]", error);

  if (typeof error === "object" && error !== null) {
    const code = "code" in error ? String((error as { code?: unknown }).code ?? "") : "";
    const message =
      "message" in error ? String((error as { message?: unknown }).message ?? "") : "";

    if (code === "23514") {
      if (message.includes("videos_captions_url_check")) {
        return "Captions URL rejected by database constraint. Run supabase/migrations/202612010005_allow_google_docs_links.sql in Supabase SQL Editor.";
      }
      if (message.includes("videos_thumbnail_url_check")) {
        return "Thumbnail URL rejected by database constraint. Run supabase/migrations/202612010006_add_thumbnail_url.sql in Supabase SQL Editor.";
      }
      if (message.includes("videos_drive_url_check")) {
        return "Video URL rejected by database constraint. Run supabase/migrations/202612010005_allow_google_docs_links.sql in Supabase SQL Editor.";
      }
      if (message.includes("videos_editor_check")) {
        return "Editor rejected by database constraint. Run supabase/migrations/202612010003_add_admin_editor.sql in Supabase SQL Editor.";
      }
    }
    if (code === "42703" || code === "PGRST204") {
      return "Database column is missing. Run the pending SQL migrations in Supabase SQL Editor.";
    }
    if (code === "42501") {
      return message || "You do not have permission for this action.";
    }
  }

  return fallback;
}

export async function createVideo(input: {
  editor: string;
  topic: string;
  driveUrl: string;
  captionsUrl?: string | null;
  thumbnailUrl?: string | null;
}): Promise<ActionResult> {
  const parsed = videoSchema.safeParse({
    ...input,
    captionsUrl: input.captionsUrl ?? "",
    thumbnailUrl: input.thumbnailUrl ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video details." };
  }

  try {
    const { supabase, user, access } = await authenticatedClient();
    if (!canManageEditor(access, parsed.data.editor)) {
      return {
        ok: false,
        error:
          access.kind === "editor"
            ? `You can only add videos for ${access.editor}.`
            : "You are not authorized to add videos for this editor.",
      };
    }

    const { error } = await supabase.from("videos").insert({
      editor: parsed.data.editor,
      topic: parsed.data.topic,
      drive_url: parsed.data.driveUrl,
      captions_url: parsed.data.captionsUrl,
      thumbnail_url: parsed.data.thumbnailUrl,
      created_by: user.id,
      updated_by: user.id,
    });
    if (error) throw error;
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapActionError(error, "Could not add the video.") };
  }
}

export async function updateVideo(input: {
  id: string;
  editor: string;
  topic: string;
  driveUrl: string;
  captionsUrl?: string | null;
  thumbnailUrl?: string | null;
}): Promise<ActionResult> {
  const parsed = updateVideoSchema.safeParse({
    ...input,
    captionsUrl: input.captionsUrl ?? "",
    thumbnailUrl: input.thumbnailUrl ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the video details." };
  }

  try {
    const { supabase, user, access } = await authenticatedClient();
    if (!canManageEditor(access, parsed.data.editor)) {
      return {
        ok: false,
        error:
          access.kind === "editor"
            ? `You can only edit ${access.editor}'s videos.`
            : "You are not authorized to manage this editor.",
      };
    }

    let query = supabase
      .from("videos")
      .update({
        editor: parsed.data.editor,
        topic: parsed.data.topic,
        drive_url: parsed.data.driveUrl,
        captions_url: parsed.data.captionsUrl,
        thumbnail_url: parsed.data.thumbnailUrl,
        updated_by: user.id,
      })
      .eq("id", parsed.data.id);

    if (access.kind === "editor") {
      query = query.eq("editor", access.editor);
    }

    const { data, error } = await query.select("id").maybeSingle();

    if (error) throw error;
    if (!data) return { ok: false, error: "Video not found or you do not have access to it." };

    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapActionError(error, "Could not update the video.") };
  }
}

export async function togglePlatform(input: {
  id: string;
  platform: PlatformKey;
  published: boolean;
}): Promise<ActionResult> {
  const parsed = togglePlatformSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid platform update." };
  }

  try {
    const { supabase, user, access } = await authenticatedClient();
    if (!canPublishVideos(access)) {
      return { ok: false, error: "Only management can update platform publishing status." };
    }

    const updates: VideoUpdate = {
      ...platformUpdateFields(parsed.data.platform, parsed.data.published),
      updated_by: user.id,
    };

    const { data, error } = await supabase
      .from("videos")
      .update(updates)
      .eq("id", parsed.data.id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!data) return { ok: false, error: "Video not found or you do not have access to it." };

    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapActionError(error, "Could not change the status.") };
  }
}

export async function deleteVideo(id: string): Promise<ActionResult> {
  const parsedId = videoIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { ok: false, error: "Invalid video ID." };
  }

  try {
    const { supabase, access } = await authenticatedClient();
    let query = supabase.from("videos").delete().eq("id", parsedId.data);
    if (access.kind === "editor") {
      query = query.eq("editor", access.editor);
    }

    const { data, error } = await query.select("id").maybeSingle();

    if (error) throw error;
    if (!data) return { ok: false, error: "Video not found or you do not have access to it." };

    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapActionError(error, "Could not delete the video.") };
  }
}

export async function signOut(): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return { ok: false, error: mapActionError(error, "Could not sign out. Please try again.") };
  }
}
