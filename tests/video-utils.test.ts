import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canManageEditor, canPublishVideos, resolveWorkspaceAccess } from "../lib/auth.ts";
import {
  extractGoogleDriveFileId,
  formatVideoDate,
  getGoogleDriveThumbnailUrls,
  isComplete,
  matchesFilter,
  publishedCount,
  resolveVideoThumbnailUrls,
} from "../lib/video-utils.ts";
import {
  isValidGoogleDriveUrl,
  togglePlatformSchema,
  updateVideoSchema,
  videoIdSchema,
  videoSchema,
} from "../lib/validation.ts";
import type { Video } from "@/lib/types";

const video: Video = {
  id: "11111111-1111-4111-8111-111111111111",
  editor: "Hamza",
  topic: "Q4 Product Launch Recap",
  drive_url: "https://drive.google.com/file/d/1",
  captions_url: null,
  thumbnail_url: null,
  facebook_instagram_status: true,
  facebook_instagram_published_at: null,
  youtube_status: true,
  youtube_published_at: null,
  linkedin_status: true,
  linkedin_published_at: null,
  linkedin_codesquad_status: true,
  linkedin_codesquad_published_at: null,
  threads_status: true,
  threads_published_at: null,
  created_by: null,
  updated_by: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("video completion and filtering", () => {
  it("requires every platform to be published", () => {
    assert.equal(isComplete(video), true);
    assert.equal(publishedCount(video), 5);
    assert.equal(isComplete({ ...video, linkedin_codesquad_status: false }), false);
    assert.equal(isComplete({ ...video, threads_status: false }), false);
    assert.equal(publishedCount({ ...video, threads_status: false }), 4);
  });

  it("filters completed, in-progress, and searched videos", () => {
    assert.equal(matchesFilter(video, "completed"), true);
    assert.equal(matchesFilter(video, "in_progress"), false);
    assert.equal(matchesFilter({ ...video, youtube_status: false }, "in_progress"), true);
    assert.equal(matchesFilter(video, "all", "launch"), true);
    assert.equal(matchesFilter(video, "all", "onboarding"), false);
  });

  it("handles invalid dates safely", () => {
    assert.equal(formatVideoDate("not-a-date"), "Unknown date");
    assert.notEqual(formatVideoDate(video.created_at), "Unknown date");
  });
});

describe("validation schemas", () => {
  it("accepts valid Google Drive and Docs HTTPS sharing links and rejects spoofed or bare URLs", () => {
    assert.equal(isValidGoogleDriveUrl("https://drive.google.com/file/d/abc123/view"), true);
    assert.equal(
      isValidGoogleDriveUrl("https://docs.google.com/videos/d/18q3s6t8lhvc2YEdRNagM/edit"),
      true,
    );
    assert.equal(
      isValidGoogleDriveUrl("https://docs.google.com/document/d/1IcZrLpoRWALvZt4ExY/edit"),
      true,
    );
    assert.equal(isValidGoogleDriveUrl("https://drive.google.com/"), false);
    assert.equal(isValidGoogleDriveUrl("http://drive.google.com/file/d/abc123"), false);
    assert.equal(isValidGoogleDriveUrl("https://drive.google.com.evil.com/file/d/abc123"), false);
  });

  it("validates video creation, update, and platform toggle payloads", () => {
    assert.equal(
      videoSchema.safeParse({
        editor: "Nabeel",
        topic: "  Spring Release  ",
        driveUrl: "https://drive.google.com/file/d/xyz",
      }).success,
      true,
    );

    const validWithoutCaptions = videoSchema.safeParse({
      editor: "Admin",
      topic: "Company Announcement",
      driveUrl: "https://drive.google.com/file/d/admin123",
    });
    assert.equal(validWithoutCaptions.success, true);
    if (validWithoutCaptions.success) {
      assert.equal(validWithoutCaptions.data.captionsUrl, null);
    }

    const validWithCaptions = videoSchema.safeParse({
      editor: "Hamza",
      topic: "Captioned Edit",
      driveUrl: "https://docs.google.com/videos/d/18q3s6t8lhvc2YEdRNagM/edit",
      captionsUrl: "https://docs.google.com/document/d/1IcZrLpoRWALvZt4ExY/edit",
      thumbnailUrl: "https://drive.google.com/file/d/thumb789/view",
    });
    assert.equal(validWithCaptions.success, true);
    if (validWithCaptions.success) {
      assert.equal(
        validWithCaptions.data.captionsUrl,
        "https://docs.google.com/document/d/1IcZrLpoRWALvZt4ExY/edit",
      );
      assert.equal(
        validWithCaptions.data.thumbnailUrl,
        "https://drive.google.com/file/d/thumb789/view",
      );
    }

    assert.equal(
      videoSchema.safeParse({
        editor: "Hamza",
        topic: "Invalid Thumbnail",
        driveUrl: "https://drive.google.com/file/d/video123",
        thumbnailUrl: "http://example.com/thumb.png",
      }).success,
      false,
    );

    assert.equal(
      videoSchema.safeParse({
        editor: "Hamza",
        topic: "Invalid Captions",
        driveUrl: "https://drive.google.com/file/d/video123",
        captionsUrl: "https://example.com/captions.srt",
      }).success,
      false,
    );

    assert.equal(
      videoSchema.safeParse({
        editor: "Unknown",
        topic: "Spring Release",
        driveUrl: "https://drive.google.com/file/d/xyz",
      }).success,
      false,
    );

    assert.equal(videoIdSchema.safeParse("not-a-uuid").success, false);
    assert.equal(
      updateVideoSchema.safeParse({
        id: video.id,
        editor: "Hamza",
        topic: "Updated Topic",
        driveUrl: "https://drive.google.com/drive/folders/123",
      }).success,
      true,
    );

    assert.equal(
      togglePlatformSchema.safeParse({
        id: video.id,
        platform: "youtube",
        published: true,
      }).success,
      true,
    );
  });
});

describe("workspace access control", () => {
  it("scopes Hamza and Nabeel to their own queues", () => {
    const hamza = resolveWorkspaceAccess({ email: "hamza@codesquad.ai" });
    assert.equal(hamza.kind, "editor");
    assert.equal(canManageEditor(hamza, "Hamza"), true);
    assert.equal(canManageEditor(hamza, "Nabeel"), false);
    assert.equal(canManageEditor(hamza, "Admin"), false);
    assert.equal(canPublishVideos(hamza), false);

    const nabeel = resolveWorkspaceAccess({ email: "Nabeel@codesquad.ai" });
    assert.equal(nabeel.kind, "editor");
    assert.equal(canManageEditor(nabeel, "Nabeel"), true);
    assert.equal(canManageEditor(nabeel, "Hamza"), false);
    assert.equal(canManageEditor(nabeel, "Admin"), false);
    assert.equal(canPublishVideos(nabeel), false);
  });

  it("grants management overall access and rejects unmapped users", () => {
    const management = resolveWorkspaceAccess({ email: "management@codesquad.ai" });
    assert.equal(management.kind, "management");
    assert.equal(canManageEditor(management, "Hamza"), true);
    assert.equal(canManageEditor(management, "Nabeel"), true);
    assert.equal(canManageEditor(management, "Admin"), true);
    assert.equal(canPublishVideos(management), true);

    const outsider = resolveWorkspaceAccess({ email: "guest@example.com" });
    assert.equal(outsider.kind, "unauthorized");
    assert.equal(canManageEditor(outsider, "Hamza"), false);
    assert.equal(canPublishVideos(outsider), false);
  });
});

describe("google drive thumbnails", () => {
  it("extracts file IDs and builds thumbnail URLs for Drive file links", () => {
    const id = "1AbCdEfGhIjKlMnOpQrStUvWxYz";
    assert.equal(
      extractGoogleDriveFileId(`https://drive.google.com/file/d/${id}/view?usp=sharing`),
      id,
    );
    assert.equal(
      extractGoogleDriveFileId(`https://drive.google.com/file/u/0/d/${id}/edit`),
      id,
    );
    assert.equal(extractGoogleDriveFileId(`https://drive.google.com/open?id=${id}`), id);
    assert.equal(
      extractGoogleDriveFileId(`https://drive.google.com/uc?export=download&id=${id}`),
      id,
    );
    assert.equal(
      extractGoogleDriveFileId(`https://docs.google.com/videos/d/${id}/edit`),
      id,
    );

    const urls = getGoogleDriveThumbnailUrls(`https://drive.google.com/file/d/${id}/view`, 800);
    assert.deepEqual(urls, [
      `https://drive.google.com/thumbnail?id=${id}&sz=w800`,
      `https://lh3.googleusercontent.com/d/${id}=w800`,
    ]);
  });

  it("returns null/empty for folders and non-Drive URLs", () => {
    assert.equal(
      extractGoogleDriveFileId("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQr"),
      null,
    );
    assert.deepEqual(
      getGoogleDriveThumbnailUrls("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQr"),
      [],
    );
    assert.equal(extractGoogleDriveFileId("https://example.com/file/d/1234567890"), null);
  });

  it("prioritizes custom thumbnail links before falling back to video Drive link", () => {
    const videoId = "1AbCdEfGhIjKlMnOpQrStUvWxYz";
    const thumbId = "9ZyXwVuTsRqPoNmLkJiHgFeDcBa";

    assert.deepEqual(
      resolveVideoThumbnailUrls(
        `https://drive.google.com/file/d/${videoId}/view`,
        `https://drive.google.com/file/d/${thumbId}/view`,
        800,
      ),
      [
        `https://drive.google.com/thumbnail?id=${thumbId}&sz=w800`,
        `https://lh3.googleusercontent.com/d/${thumbId}=w800`,
        `https://drive.google.com/thumbnail?id=${videoId}&sz=w800`,
        `https://lh3.googleusercontent.com/d/${videoId}=w800`,
      ],
    );

    assert.deepEqual(
      resolveVideoThumbnailUrls(
        "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQr",
        "https://cdn.example.com/poster.webp",
      ),
      ["https://cdn.example.com/poster.webp"],
    );
  });
});
