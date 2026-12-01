"use client";

import { useId, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import type { Video } from "@/lib/types";
import { extractGoogleDriveFileId } from "@/lib/video-utils";

function drivePreviewUrl(url: string) {
  const id = extractGoogleDriveFileId(url);
  if (!id) return null;

  const original = new URL(url);
  const documentType = original.hostname === "docs.google.com"
    ? original.pathname.match(/^\/(document|spreadsheets|presentation)\//)?.[1]
    : undefined;
  const preview = new URL(documentType
    ? `https://docs.google.com/${documentType}/d/${id}/preview`
    : `https://drive.google.com/file/d/${id}/preview`);
  const resourceKey = original.searchParams.get("resourcekey");
  if (resourceKey) preview.searchParams.set("resourcekey", resourceKey);
  return preview.href;
}

export function MediaPreview({ video, thumbnail }: { video: Video; thumbnail: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Video");
  const assets = [
    { name: "Video", url: video.drive_url, image: null },
    { name: "Thumbnail", url: video.thumbnail_url || thumbnail, image: video.thumbnail_url ? null : thumbnail },
    { name: "Captions", url: video.captions_url, image: null },
  ];
  const asset = assets.find(({ name }) => name === selected);
  const preview = asset?.url ? drivePreviewUrl(asset.url) : null;

  return (
    <>
      <button type="button" className="secondary-button" onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
      }}>
        Preview files
      </button>
      <dialog ref={dialog} className="modal media-preview" aria-labelledby={headingId}
        onClose={() => {
          setOpen(false);
          setSelected("Video");
        }}>
        <header className="modal-header">
          <h1 id={headingId}>{video.topic}</h1>
          <button type="button" className="icon-button" aria-label="Close preview"
            onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="media-preview-controls" role="group" aria-label="Files to preview">
          {assets.map(({ name, url }) => (
            <button key={name} type="button" className="secondary-button" disabled={!url}
              aria-pressed={selected === name} onClick={() => setSelected(name)}>
              {name}
            </button>
          ))}
        </div>
        {open && asset?.url && (
          <PreviewFile key={asset.name} name={asset.name} url={asset.url}
            source={asset.image ?? preview ?? (asset.name === "Thumbnail" ? asset.url : null)}
            image={Boolean(asset.image || (asset.name === "Thumbnail" && !preview))} />
        )}
      </dialog>
    </>
  );
}

function PreviewFile({ name, url, source, image }: {
  name: string;
  url: string;
  source: string | null;
  image: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <>
      {source && !failed ? (
        image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="media-preview-image" src={source} alt="Video thumbnail" onError={() => setFailed(true)} />
        ) : (
          <iframe className="media-preview-frame" src={source} title={`${name} preview`} allow="autoplay; fullscreen" />
        )
      ) : (
        <p>Preview unavailable for this link.</p>
      )}
      <a className="drive-link" href={url} target="_blank" rel="noopener noreferrer">
        Open original <ExternalLink size={14} aria-hidden="true" />
      </a>
    </>
  );
}
