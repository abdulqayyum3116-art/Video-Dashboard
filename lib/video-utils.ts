import type { PlatformKey, Video } from "@/lib/types";

export type VideoFilter = "all" | "in_progress" | "completed";

const DRIVE_FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/;

/** Extracts a Google Drive file ID from common file sharing URLs, returning null for folders or invalid links. */
export function extractGoogleDriveFileId(driveUrl: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(driveUrl);
  } catch {
    return null;
  }

  if (
    parsed.protocol !== "https:" ||
    (parsed.hostname !== "drive.google.com" && parsed.hostname !== "docs.google.com")
  ) {
    return null;
  }

  if (parsed.pathname.includes("/folders/")) {
    return null;
  }

  const fileMatch = parsed.pathname.match(
    /\/(?:file|videos|document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/,
  );
  if (fileMatch?.[1] && DRIVE_FILE_ID_PATTERN.test(fileMatch[1])) {
    return fileMatch[1];
  }

  if (
    parsed.pathname === "/open" ||
    parsed.pathname === "/uc" ||
    parsed.pathname === "/thumbnail"
  ) {
    const queryId = parsed.searchParams.get("id");
    if (queryId && DRIVE_FILE_ID_PATTERN.test(queryId)) {
      return queryId;
    }
  }

  return null;
}

/** Downloads the stored Drive file at its original quality. */
export function getGoogleDriveDownloadUrl(driveUrl: string): string | null {
  const fileId = extractGoogleDriveFileId(driveUrl);
  if (!fileId) return null;

  const download = new URL("https://drive.google.com/uc");
  download.searchParams.set("export", "download");
  download.searchParams.set("id", fileId);
  const resourceKey = new URL(driveUrl).searchParams.get("resourcekey");
  if (resourceKey) download.searchParams.set("resourcekey", resourceKey);
  return download.href;
}

/** Returns ordered candidate thumbnail URLs for a Google Drive file link. */
export function getGoogleDriveThumbnailUrls(driveUrl: string, width = 800): string[] {
  const fileId = extractGoogleDriveFileId(driveUrl);
  if (!fileId) return [];
  return [
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${width}`,
    `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`,
  ];
}

/**
 * Resolves ordered thumbnail image URLs, prioritizing an explicit custom thumbnail link
 * (converting Google Drive file links to image endpoints) and falling back to `driveUrl`.
 */
export function resolveVideoThumbnailUrls(
  driveUrl: string,
  thumbnailUrl?: string | null,
  width = 800,
): string[] {
  const candidates: string[] = [];
  const custom = thumbnailUrl?.trim();

  if (custom) {
    const driveThumbUrls = getGoogleDriveThumbnailUrls(custom, width);
    if (driveThumbUrls.length > 0) {
      candidates.push(...driveThumbUrls);
    } else {
      candidates.push(custom);
    }
  }

  for (const url of getGoogleDriveThumbnailUrls(driveUrl, width)) {
    if (!candidates.includes(url)) {
      candidates.push(url);
    }
  }

  return candidates;
}

export function isComplete(video: Video): boolean {
  return (
    video.facebook_instagram_status &&
    video.youtube_status &&
    video.linkedin_status &&
    video.linkedin_codesquad_status === true &&
    video.threads_status
  );
}

export function publishedCount(video: Video): number {
  return (
    Number(video.facebook_instagram_status) +
    Number(video.youtube_status) +
    Number(video.linkedin_status) +
    Number(video.linkedin_codesquad_status === true) +
    Number(video.threads_status)
  );
}

export function matchesFilter(video: Video, filter: VideoFilter, searchQuery = ""): boolean {
  const statusMatch =
    filter === "all" ? true : filter === "completed" ? isComplete(video) : !isComplete(video);
  if (!statusMatch) return false;

  const query = searchQuery.trim().toLowerCase();
  if (!query) return true;
  return video.topic.toLowerCase().includes(query);
}

export function statusColumn(platform: PlatformKey) {
  return `${platform}_status` as const;
}

export function timestampColumn(platform: PlatformKey) {
  return `${platform}_published_at` as const;
}

export function formatVideoDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(
    parsed,
  );
}
