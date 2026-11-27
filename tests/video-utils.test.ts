import { describe, expect, it } from "vitest";
import { isComplete, matchesFilter } from "@/lib/video-utils";
import type { Video } from "@/lib/types";

const video: Video = {
  id: "1", editor: "Hamza", topic: "Launch", drive_url: "https://drive.google.com/file/d/1",
  facebook_instagram_status: true, facebook_instagram_published_at: null,
  youtube_status: true, youtube_published_at: null,
  linkedin_status: true, linkedin_published_at: null,
  threads_status: true, threads_published_at: null,
  created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z",
};

describe("video completion", () => {
  it("requires every platform to be published", () => {
    expect(isComplete(video)).toBe(true);
    expect(isComplete({ ...video, threads_status: false })).toBe(false);
  });

  it("filters completed and in-progress videos", () => {
    expect(matchesFilter(video, "completed")).toBe(true);
    expect(matchesFilter(video, "in_progress")).toBe(false);
    expect(matchesFilter({ ...video, youtube_status: false }, "in_progress")).toBe(true);
  });
});
