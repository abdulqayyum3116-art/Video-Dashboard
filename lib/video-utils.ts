import type { PlatformKey, Video } from "@/lib/types";

export type VideoFilter = "all" | "in_progress" | "completed";

export function isComplete(video: Video): boolean {
  return video.facebook_instagram_status && video.youtube_status && video.linkedin_status && video.threads_status;
}

export function matchesFilter(video: Video, filter: VideoFilter): boolean {
  if (filter === "all") return true;
  return filter === "completed" ? isComplete(video) : !isComplete(video);
}

export function statusColumn(platform: PlatformKey) {
  return `${platform}_status` as const;
}

export function timestampColumn(platform: PlatformKey) {
  return `${platform}_published_at` as const;
}

export function formatVideoDate(date: string): string {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(date));
}
