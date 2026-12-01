"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { createVideo, updateVideo } from "@/app/actions";
import { editors, type Editor, type Video } from "@/lib/types";

function isOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function VideoModal({
  editor: initialEditor,
  lockedEditor,
  video,
  onClose,
  onSaved,
}: {
  editor: Editor;
  lockedEditor?: Editor;
  video?: Video;
  onClose: () => void;
  onSaved?: (message: string) => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const editorId = useId();
  const editorHelpId = useId();
  const topicId = useId();
  const topicHelpId = useId();
  const driveUrlId = useId();
  const driveUrlHelpId = useId();
  const captionsUrlId = useId();
  const captionsUrlHelpId = useId();
  const thumbnailUrlId = useId();
  const thumbnailUrlHelpId = useId();

  const [editor, setEditor] = useState<Editor>(lockedEditor ?? video?.editor ?? initialEditor);
  const [topic, setTopic] = useState(video?.topic ?? "");
  const [driveUrl, setDriveUrl] = useState(video?.drive_url ?? "");
  const [captionsUrl, setCaptionsUrl] = useState(video?.captions_url ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(video?.thumbnail_url ?? "");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (!pending) onClose();
    };

    dialog.addEventListener("cancel", handleCancel);

    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = isOutsideDialog(event, dialog);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (!pending && pressedOutside && isOutsideDialog(event, dialog)) {
          onClose();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      cleanupFallback?.();
      if (dialog.open) dialog.close();
    };
  }, [onClose, pending]);

  const effectiveEditor = lockedEditor ?? editor;

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const result = video
        ? await updateVideo({
            id: video.id,
            editor: effectiveEditor,
            topic,
            driveUrl,
            captionsUrl,
            thumbnailUrl,
          })
        : await createVideo({
            editor: effectiveEditor,
            topic,
            driveUrl,
            captionsUrl,
            thumbnailUrl,
          });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSaved?.(video ? "Video updated." : "Video added to queue.");
      onClose();
      router.refresh();
    });
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <header className="modal-header">
        <div>
          <h1 id={titleId}>{video ? "Edit video" : "Add ready video"}</h1>
          <p>{video ? "Update the delivery details." : "Add a final edit to the publishing queue."}</p>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          disabled={pending}
          aria-label="Close"
        >
          <X size={19} />
        </button>
      </header>
      <form onSubmit={submit} aria-labelledby={titleId}>
        {error && (
          <p className="form-error" role="alert" aria-live="polite">
            {error}
          </p>
        )}
        <div className="field">
          <label htmlFor={editorId}>Editor</label>
          <select
            id={editorId}
            name="editor"
            className="select"
            value={effectiveEditor}
            disabled={Boolean(lockedEditor)}
            aria-describedby={lockedEditor ? editorHelpId : undefined}
            onChange={(e) => setEditor(e.target.value as Editor)}
          >
            {(lockedEditor ? [lockedEditor] : editors).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {lockedEditor && (
            <span id={editorHelpId} className="helper">
              Signed in as {lockedEditor}. Videos are scoped to your queue.
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor={topicId}>Short topic name</label>
          <input
            id={topicId}
            name="topic"
            className="input"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (error) setError("");
            }}
            placeholder="e.g. Q4 product recap"
            minLength={2}
            maxLength={120}
            aria-describedby={topicHelpId}
            enterKeyHint="next"
            autoFocus
            required
          />
          <span id={topicHelpId} className="helper">
            A short name (2–120 characters) the team will recognize.
          </span>
        </div>
        <div className="field">
          <label htmlFor={driveUrlId}>Google Drive link</label>
          <input
            id={driveUrlId}
            name="driveUrl"
            className="input"
            type="url"
            value={driveUrl}
            onChange={(e) => {
              setDriveUrl(e.target.value);
              if (error) setError("");
            }}
            placeholder="https://drive.google.com/file/d/…"
            aria-describedby={driveUrlHelpId}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            required
          />
          <span id={driveUrlHelpId} className="helper">
            Use an HTTPS drive.google.com or docs.google.com link shared with your team.
          </span>
        </div>
        <div className="field">
          <label htmlFor={captionsUrlId}>Captions Google Drive link (optional)</label>
          <input
            id={captionsUrlId}
            name="captionsUrl"
            className="input"
            type="url"
            value={captionsUrl}
            onChange={(e) => {
              setCaptionsUrl(e.target.value);
              if (error) setError("");
            }}
            placeholder="https://docs.google.com/document/d/…"
            aria-describedby={captionsUrlHelpId}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
          />
          <span id={captionsUrlHelpId} className="helper">
            Optional: HTTPS drive.google.com or docs.google.com link for captions.
          </span>
        </div>
        <div className="field">
          <label htmlFor={thumbnailUrlId}>Thumbnail link (optional)</label>
          <input
            id={thumbnailUrlId}
            name="thumbnailUrl"
            className="input"
            type="url"
            value={thumbnailUrl}
            onChange={(e) => {
              setThumbnailUrl(e.target.value);
              if (error) setError("");
            }}
            placeholder="https://drive.google.com/file/d/… or https://…"
            aria-describedby={thumbnailUrlHelpId}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
          />
          <span id={thumbnailUrlHelpId} className="helper">
            Optional: HTTPS image URL or Google Drive image file link.
          </span>
        </div>
        <footer className="modal-footer">
          <button type="button" className="ghost-button" onClick={onClose} disabled={pending}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={pending}>
            {pending ? "Saving…" : video ? "Save changes" : "Add video"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
