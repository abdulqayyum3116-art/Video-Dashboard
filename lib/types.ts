export const editors = ["Hamza", "Nabeel"] as const;
export type Editor = (typeof editors)[number];

export const platformKeys = ["facebook_instagram", "youtube", "linkedin", "threads"] as const;
export type PlatformKey = (typeof platformKeys)[number];

export type Video = {
  id: string;
  editor: Editor;
  topic: string;
  drive_url: string;
  facebook_instagram_status: boolean;
  facebook_instagram_published_at: string | null;
  youtube_status: boolean;
  youtube_published_at: string | null;
  linkedin_status: boolean;
  linkedin_published_at: string | null;
  threads_status: boolean;
  threads_published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ActionResult = { ok: true } | { ok: false; error: string };
