"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  Clapperboard,
  Clock3,
  LogOut,
  Plus,
  Search,
  Video as VideoIcon,
  X,
} from "lucide-react";
import { signOut } from "@/app/actions";
import { canPublishVideos, type WorkspaceAccess } from "@/lib/auth";
import { editors, type Editor, type Video } from "@/lib/types";
import { isComplete, matchesFilter, type VideoFilter } from "@/lib/video-utils";
import { EditorColumn } from "@/components/editor-column";
import { VideoModal } from "@/components/video-modal";

type AuthorizedAccess = Exclude<WorkspaceAccess, { kind: "unauthorized" }>;

export function Dashboard({
  videos,
  access,
}: {
  videos: Video[];
  access: AuthorizedAccess;
}) {
  const router = useRouter();
  const [signingOut, startTransition] = useTransition();
  const [filter, setFilter] = useState<VideoFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalEditor, setModalEditor] = useState<Editor | null>(null);
  const [toast, setToast] = useState("");
  const [signOutError, setSignOutError] = useState("");

  const isEditorView = access.kind === "editor";
  const canTogglePlatforms = canPublishVideos(access);
  const visibleEditors: readonly Editor[] = isEditorView ? [access.editor] : editors;
  const lockedEditor = isEditorView ? access.editor : undefined;

  const complete = useMemo(() => videos.filter(isComplete).length, [videos]);
  const filtered = useMemo(
    () => videos.filter((video) => matchesFilter(video, filter, searchQuery)),
    [videos, filter, searchQuery],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function logout() {
    setSignOutError("");
    startTransition(async () => {
      const result = await signOut();
      if (!result.ok) {
        setSignOutError(result.error);
        return;
      }
      router.replace("/login");
      router.refresh();
    });
  }

  const date = new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Clapperboard size={21} />
          </span>
          <span>ContentFlow</span>
        </div>
        <div className="top-actions">
          <span className="team-pill">
            <span className="team-dot" aria-hidden="true" />{" "}
            {isEditorView ? `${access.editor} · Editor queue` : "Management · Overall view"}
          </span>
          <button
            type="button"
            className="ghost-button"
            onClick={logout}
            disabled={signingOut}
          >
            <LogOut size={17} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </header>
      <main className="dashboard">
        {signOutError && (
          <p className="form-error" role="alert" aria-live="polite">
            {signOutError}
          </p>
        )}
        <section className="hero">
          <div>
            <span className="date-label">{date}</span>
            <h1>{isEditorView ? `${access.editor}’s publishing queue` : "Publishing overview"}</h1>
            <p>
              {isEditorView
                ? "Add your ready edits and track publishing across every channel."
                : "Track every approved edit across Hamza and Nabeel through to the final post."}
            </p>
          </div>
          <button
            type="button"
            className="primary-button"
            onClick={() => setModalEditor(lockedEditor ?? "Hamza")}
          >
            <Plus size={18} aria-hidden="true" /> Add video
          </button>
        </section>
        <section className="stats" aria-label="Publishing totals">
          <div className="stat-card">
            <span className="stat-icon" aria-hidden="true">
              <BarChart3 size={21} />
            </span>
            <div>
              <div className="stat-value">{videos.length}</div>
              <div className="stat-label">{isEditorView ? "Your videos" : "Total videos"}</div>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon orange" aria-hidden="true">
              <Clock3 size={21} />
            </span>
            <div>
              <div className="stat-value">{videos.length - complete}</div>
              <div className="stat-label">In progress</div>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon green" aria-hidden="true">
              <CheckCircle2 size={21} />
            </span>
            <div>
              <div className="stat-value">{complete}</div>
              <div className="stat-label">Fully published</div>
            </div>
          </div>
        </section>
        <div className="toolbar">
          <div className="toolbar-controls">
            <div className="tabs" role="tablist" aria-label="Filter videos">
              {(
                [
                  ["all", "All videos"],
                  ["in_progress", "In progress"],
                  ["completed", "Published"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`tab ${filter === value ? "active" : ""}`}
                  role="tab"
                  aria-selected={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
            <search className="search-wrap">
              <Search size={16} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                name="q"
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic…"
                aria-label="Search videos by topic"
                spellCheck={false}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </search>
          </div>
          <span className="video-count">
            <VideoIcon size={16} aria-hidden="true" /> {filtered.length}{" "}
            {filtered.length === 1 ? "video" : "videos"} shown
          </span>
        </div>
        <section className={`editor-grid ${isEditorView ? "single" : ""}`}>
          {visibleEditors.map((editor) => (
            <EditorColumn
              key={editor}
              editor={editor}
              lockedEditor={lockedEditor}
              canTogglePlatforms={canTogglePlatforms}
              videos={filtered.filter((v) => v.editor === editor)}
              onAdd={() => setModalEditor(editor)}
              onNotify={setToast}
            />
          ))}
        </section>
      </main>
      {modalEditor && (
        <VideoModal
          editor={modalEditor}
          lockedEditor={lockedEditor}
          onClose={() => setModalEditor(null)}
          onSaved={setToast}
        />
      )}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
