"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Download,
  ExternalLink,
  Facebook,
  FileText,
  FileVideo2,
  Linkedin,
  MoreHorizontal,
  Pencil,
  Play,
  Trash2,
  Youtube,
} from "lucide-react";
import { deleteVideo, togglePlatform } from "@/app/actions";
import type { Editor, PlatformKey, Video } from "@/lib/types";
import {
  formatVideoDate,
  publishedCount,
  getGoogleDriveDownloadUrl,
  isComplete,
  resolveVideoThumbnailUrls,
  statusColumn,
  timestampColumn,
} from "@/lib/video-utils";
import { MediaPreview } from "@/components/media-preview";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { VideoModal } from "@/components/video-modal";

const platforms: { key: PlatformKey; label: string; icon: typeof Facebook }[] = [
  { key: "facebook_instagram", label: "FB / Insta", icon: Facebook },
  { key: "youtube", label: "YouTube", icon: Youtube },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin },
  { key: "linkedin_codesquad", label: "LinkedIn CodeSquad", icon: Linkedin },
  { key: "threads", label: "Threads", icon: MoreHorizontal },
];

export function VideoCard({
  video,
  lockedEditor,
  canTogglePlatforms,
  onNotify,
}: {
  video: Video;
  lockedEditor?: Editor;
  canTogglePlatforms: boolean;
  onNotify?: (message: string) => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");

  const thumbKey = `${video.drive_url}|${video.thumbnail_url ?? ""}`;
  const thumbnailUrls = useMemo(
    () => resolveVideoThumbnailUrls(video.drive_url, video.thumbnail_url),
    [video.drive_url, video.thumbnail_url],
  );
  const [failedThumbState, setFailedThumbState] = useState<{ urlKey: string; index: number }>({
    urlKey: thumbKey,
    index: 0,
  });

  const thumbIndex = failedThumbState.urlKey === thumbKey ? failedThumbState.index : 0;
  const activeThumbUrl = thumbnailUrls[thumbIndex] ?? null;
  const downloadUrl = canTogglePlatforms ? getGoogleDriveDownloadUrl(video.drive_url) : null;
  const isFolderLink = !video.thumbnail_url && video.drive_url.includes("/folders/");
  const complete = isComplete(video);
  const publishedChannels = publishedCount(video);

  function toggle(platform: PlatformKey, label: string, published: boolean) {
    if (!canTogglePlatforms) return;
    setError("");
    startTransition(async () => {
      const result = await togglePlatform({ id: video.id, platform, published: !published });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onNotify?.(`${label} marked as ${!published ? "published" : "pending"}.`);
      router.refresh();
    });
  }

  function confirmRemove() {
    setError("");
    startTransition(async () => {
      const result = await deleteVideo(video.id);
      if (!result.ok) {
        setConfirmingDelete(false);
        setError(result.error);
        return;
      }
      setConfirmingDelete(false);
      onNotify?.("Video deleted.");
      router.refresh();
    });
  }

  return (
    <article className="video-card">
      <a
        className="video-thumb-link"
        href={video.drive_url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${video.topic} in Google Drive`}
      >
        {activeThumbUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeThumbUrl}
              alt=""
              width={800}
              height={450}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="video-thumb-img"
              onError={() =>
                setFailedThumbState({ urlKey: thumbKey, index: thumbIndex + 1 })
              }
            />
            <span className="video-thumb-badge" aria-hidden="true">
              <Play size={12} fill="currentColor" /> Open Drive
            </span>
          </>
        ) : (
          <div className="video-thumb-fallback" aria-hidden="true">
            <span className="video-thumb-fallback-icon">
              <FileVideo2 size={22} />
            </span>
            <span>{isFolderLink ? "Google Drive folder" : "Preview unavailable"}</span>
          </div>
        )}
      </a>

      <div className="video-details">
      <div className="video-top">
        <div className="video-heading-group">
          <h3 className="video-title">{video.topic}</h3>
          <div className="video-meta">
            <span className="owner-chip" data-editor={video.editor}>{video.editor}</span>
            <span>{formatVideoDate(video.created_at)}</span>
            {complete && (
              <span className="complete-badge">
                <Check size={12} aria-hidden="true" /> Complete
              </span>
            )}
          </div>
        </div>
        <div className="video-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setEditing(true)}
            aria-label={`Edit ${video.topic}`}
          >
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button danger"
            onClick={() => setConfirmingDelete(true)}
            disabled={busy}
            aria-label={`Delete ${video.topic}`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="video-link-row">
        {canTogglePlatforms && <MediaPreview video={video} thumbnail={activeThumbUrl} />}
        {downloadUrl && (
          <a className="secondary-button download-video" href={downloadUrl}
            target="_blank" rel="noopener noreferrer">
            <Download size={16} aria-hidden="true" /> Download video
          </a>
        )}
        <a
          className="drive-link"
          href={video.drive_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Drive file <ExternalLink size={14} aria-hidden="true" />
        </a>
        {video.captions_url && (
          <a
            className="drive-link captions-link"
            href={video.captions_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FileText size={14} aria-hidden="true" /> Open captions{" "}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        )}
      </div>

      {error && (
        <p className="form-error" role="alert" aria-live="polite" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
          {error}
        </p>
      )}

      <div className="channel-summary">
        <span>Channel progress</span>
        <span>{publishedChannels} of {platforms.length} published</span>
      </div>
      <progress className="channel-progress" value={publishedChannels} max={platforms.length} aria-label="Published channels" />
      </div>
      {canTogglePlatforms ? (
        <div className="platforms" aria-label="Publishing status">
          {platforms.map(({ key, label, icon: Icon }) => {
            const published = video[statusColumn(key)];
            const publishedAt = video[timestampColumn(key)];
            const tooltip = published
              ? `Published${publishedAt ? ` on ${formatVideoDate(publishedAt)}` : ""} — click to mark ${label} as pending`
              : `Mark ${label} as published`;

            return (
              <button
                key={key}
                type="button"
                className={`status-button ${published ? "published" : ""}`}
                disabled={busy}
                onClick={() => toggle(key, label, published)}
                aria-pressed={published}
                title={tooltip}
              >
                <Icon aria-hidden="true" />
                <span className="status-name">{label}</span>
                <span className="status-state">
                  {published ? (
                    <>
                      <Check size={11} aria-hidden="true" /> Published
                    </>
                  ) : (
                    "Pending"
                  )}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <ul className="platforms platforms-list" aria-label="Publishing status">
          {platforms.map(({ key, label, icon: Icon }) => {
            const published = video[statusColumn(key)];
            const publishedAt = video[timestampColumn(key)];
            const tooltip = published
              ? `Published${publishedAt ? ` on ${formatVideoDate(publishedAt)}` : ""}`
              : "Pending — only management can mark as published";

            return (
              <li
                key={key}
                className={`status-pill ${published ? "published" : ""}`}
                title={tooltip}
              >
                <Icon aria-hidden="true" />
                <span className="status-name">{label}</span>
                <span className="status-state">
                  {published ? (
                    <>
                      <Check size={11} aria-hidden="true" /> Published
                    </>
                  ) : (
                    "Pending"
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <VideoModal
          editor={video.editor}
          lockedEditor={lockedEditor}
          video={video}
          onClose={() => setEditing(false)}
          onSaved={onNotify}
        />
      )}
      {confirmingDelete && (
        <ConfirmDialog
          title="Delete video?"
          message={`Remove “${video.topic}” from ${video.editor}’s queue? This cannot be undone.`}
          confirmLabel="Delete video"
          pending={busy}
          onConfirm={confirmRemove}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </article>
  );
}
