"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { createVideo, updateVideo } from "@/app/actions";
import type { Editor, Video } from "@/lib/types";

export function VideoModal({ editor: initialEditor, video, onClose }: { editor: Editor; video?: Video; onClose: () => void }) {
  const router = useRouter();
  const [editor, setEditor] = useState<Editor>(video?.editor ?? initialEditor);
  const [topic, setTopic] = useState(video?.topic ?? "");
  const [driveUrl, setDriveUrl] = useState(video?.drive_url ?? "");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    function escape(event: KeyboardEvent) { if (event.key === "Escape" && !pending) onClose(); }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [onClose, pending]);

  function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    startTransition(async () => {
      const result = video ? await updateVideo({ id: video.id, editor, topic, driveUrl }) : await createVideo({ editor, topic, driveUrl });
      if (!result.ok) return setError(result.error);
      onClose(); router.refresh();
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !pending) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header"><div><h2 id="modal-title">{video ? "Edit video" : "Add ready video"}</h2><p>{video ? "Update the delivery details." : "Add a final edit to the publishing queue."}</p></div><button className="icon-button" onClick={onClose} disabled={pending} aria-label="Close"><X size={19} /></button></header>
        <form onSubmit={submit}>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="field"><label htmlFor="editor">Editor</label><select id="editor" className="select" value={editor} onChange={(e) => setEditor(e.target.value as Editor)}><option>Hamza</option><option>Nabeel</option></select></div>
          <div className="field"><label htmlFor="topic">Short topic name</label><input id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Q4 product recap" maxLength={120} autoFocus required /><span className="helper">A short name the team will recognize.</span></div>
          <div className="field"><label htmlFor="driveUrl">Google Drive link</label><input id="driveUrl" className="input" type="url" value={driveUrl} onChange={(e) => setDriveUrl(e.target.value)} placeholder="https://drive.google.com/file/d/…" required /><span className="helper">Make sure the file’s sharing settings allow your team to open it.</span></div>
          <footer className="modal-footer"><button type="button" className="ghost-button" onClick={onClose} disabled={pending}>Cancel</button><button className="primary-button" disabled={pending}>{pending ? "Saving…" : video ? "Save changes" : "Add video"}</button></footer>
        </form>
      </div>
    </div>
  );
}
