"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Facebook, Linkedin, MoreHorizontal, Pencil, Trash2, Youtube } from "lucide-react";
import { deleteVideo, togglePlatform } from "@/app/actions";
import type { PlatformKey, Video } from "@/lib/types";
import { formatVideoDate, isComplete } from "@/lib/video-utils";
import { VideoModal } from "@/components/video-modal";

const platforms: { key: PlatformKey; label: string; icon: typeof Facebook }[] = [
  { key: "facebook_instagram", label: "FB / Insta", icon: Facebook },
  { key: "youtube", label: "YouTube", icon: Youtube },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin },
  { key: "threads", label: "Threads", icon: MoreHorizontal },
];

export function VideoCard({ video }: { video: Video }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState("");
  const complete = isComplete(video);

  function toggle(platform: PlatformKey, published: boolean) {
    setError("");
    startTransition(async () => {
      const result = await togglePlatform({ id: video.id, platform, published: !published });
      if (!result.ok) setError(result.error); else router.refresh();
    });
  }

  function remove() {
    if (!window.confirm(`Delete “${video.topic}”? This cannot be undone.`)) return;
    setError("");
    startTransition(async () => {
      const result = await deleteVideo(video.id);
      if (!result.ok) setError(result.error); else router.refresh();
    });
  }

  return (
    <article className="video-card">
      <div className="video-top">
        <div><h3 className="video-title">{video.topic}</h3><div className="video-meta"><span>{formatVideoDate(video.created_at)}</span>{complete && <span className="complete-badge"><Check size={12} /> Complete</span>}</div></div>
        <div className="video-actions"><button className="icon-button" onClick={() => setEditing(true)} aria-label={`Edit ${video.topic}`}><Pencil size={16} /></button><button className="icon-button danger" onClick={remove} disabled={busy} aria-label={`Delete ${video.topic}`}><Trash2 size={16} /></button></div>
      </div>
      <div style={{ marginTop: 11 }}><a className="drive-link" href={video.drive_url} target="_blank" rel="noreferrer">Open Drive file <ExternalLink size={14} /></a></div>
      {error && <p className="form-error" role="alert" style={{ margin: "12px 0 0" }}>{error}</p>}
      <div className="platforms" aria-label="Publishing status">
        {platforms.map(({ key, label, icon: Icon }) => {
          const published = video[`${key}_status` as keyof Video] as boolean;
          return <button key={key} className={`status-button ${published ? "published" : ""}`} disabled={busy} onClick={() => toggle(key, published)} aria-pressed={published} title={published ? `Mark ${label} as pending` : `Mark ${label} as published`}><Icon />{label}</button>;
        })}
      </div>
      {editing && <VideoModal editor={video.editor} video={video} onClose={() => setEditing(false)} />}
    </article>
  );
}
