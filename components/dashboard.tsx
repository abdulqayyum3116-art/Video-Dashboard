"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, CheckCircle2, Clapperboard, Clock3, LogOut, Plus, Video as VideoIcon } from "lucide-react";
import { signOut } from "@/app/actions";
import type { Editor, Video } from "@/lib/types";
import { isComplete, matchesFilter, type VideoFilter } from "@/lib/video-utils";
import { EditorColumn } from "@/components/editor-column";
import { VideoModal } from "@/components/video-modal";

export function Dashboard({ videos }: { videos: Video[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<VideoFilter>("all");
  const [modalEditor, setModalEditor] = useState<Editor | null>(null);
  const complete = videos.filter(isComplete).length;
  const filtered = useMemo(() => videos.filter((video) => matchesFilter(video, filter)), [videos, filter]);

  function logout() {
    startTransition(async () => { await signOut(); router.replace("/login"); router.refresh(); });
  }

  const date = new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><Clapperboard size={21} /></span><span>ContentFlow</span></div>
        <div className="top-actions"><span className="team-pill"><span className="team-dot" /> Team workspace</span><button className="ghost-button" onClick={logout}><LogOut size={17} /> Sign out</button></div>
      </header>
      <main className="dashboard">
        <section className="hero">
          <div><span className="date-label">{date}</span><h1>Publishing overview</h1><p>Track every approved edit through to the final post.</p></div>
          <button className="primary-button" onClick={() => setModalEditor("Hamza")}><Plus size={18} /> Add video</button>
        </section>
        <section className="stats" aria-label="Publishing totals">
          <div className="stat-card"><span className="stat-icon"><BarChart3 size={21} /></span><div><div className="stat-value">{videos.length}</div><div className="stat-label">Total videos</div></div></div>
          <div className="stat-card"><span className="stat-icon orange"><Clock3 size={21} /></span><div><div className="stat-value">{videos.length - complete}</div><div className="stat-label">In progress</div></div></div>
          <div className="stat-card"><span className="stat-icon green"><CheckCircle2 size={21} /></span><div><div className="stat-value">{complete}</div><div className="stat-label">Fully published</div></div></div>
        </section>
        <div className="toolbar">
          <div className="tabs" role="tablist" aria-label="Filter videos">
            {([['all','All videos'], ['in_progress','In progress'], ['completed','Published']] as const).map(([value, label]) => (
              <button key={value} className={`tab ${filter === value ? "active" : ""}`} role="tab" aria-selected={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          <span style={{ color: "#667085", fontSize: 14, display: "flex", alignItems: "center", gap: 7 }}><VideoIcon size={16} /> {filtered.length} {filtered.length === 1 ? "video" : "videos"} shown</span>
        </div>
        <section className="editor-grid">
          {(["Hamza", "Nabeel"] as Editor[]).map((editor) => <EditorColumn key={editor} editor={editor} videos={filtered.filter((v) => v.editor === editor)} onAdd={() => setModalEditor(editor)} />)}
        </section>
      </main>
      {modalEditor && <VideoModal editor={modalEditor} onClose={() => setModalEditor(null)} />}
    </div>
  );
}
