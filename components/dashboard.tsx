"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  LibraryBig,
  LayoutGrid,
  Film,
  CheckCircle2,
  CalendarDays,
  Clock3,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import { signOut } from "@/app/actions";
import { canPublishVideos, type WorkspaceAccess } from "@/lib/auth";
import { editors, type Editor, type Video } from "@/lib/types";
import { isComplete, matchesFilter, type VideoFilter } from "@/lib/video-utils";
import { Brand } from "@/components/brand";
import { VideoCard } from "@/components/video-card";
import { VideoModal } from "@/components/video-modal";

type AuthorizedAccess = Exclude<WorkspaceAccess, { kind: "unauthorized" }>;

const desktopQuery = "(min-width: 62rem)";
function subscribeToLayout(onChange: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const isDesktopLayout = () => window.matchMedia(desktopQuery).matches;
const defaultServerLayout = () => false;

export function Dashboard({
  videos,
  access,
}: {
  videos: Video[];
  access: AuthorizedAccess;
}) {
  const router = useRouter();
  const desktop = useSyncExternalStore(subscribeToLayout, isDesktopLayout, defaultServerLayout);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarOpen = desktop ? desktopOpen : mobileOpen;
  const toggleLabel = sidebarOpen ? "Collapse sidebar" : "Expand sidebar";
  const [signingOut, startTransition] = useTransition();
  const [filter, setFilter] = useState<VideoFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [modalEditor, setModalEditor] = useState<Editor | null>(null);
  const [selectedEditor, setSelectedEditor] = useState<Editor | null>(null);
  const [toast, setToast] = useState("");
  const [signOutError, setSignOutError] = useState("");

  const isEditorView = access.kind === "editor";
  const canTogglePlatforms = canPublishVideos(access);
  const lockedEditor = isEditorView ? access.editor : undefined;
  const currentEditor = lockedEditor ?? selectedEditor;
  const queue = useMemo(
    () => currentEditor ? videos.filter((video) => video.editor === currentEditor) : videos,
    [currentEditor, videos],
  );
  const complete = useMemo(() => queue.filter(isComplete).length, [queue]);
  const filtered = useMemo(() => {
    const start = startDate ? new Date(`${startDate}T00:00:00`).getTime() : -Infinity;
    const end = endDate ? new Date(`${endDate}T00:00:00`) : null;
    if (end) end.setDate(end.getDate() + 1);
    const endExclusive = end?.getTime() ?? Infinity;

    return queue.filter((video) => {
      if (!matchesFilter(video, filter, searchQuery)) return false;
      if (!startDate && !endDate) return true;
      const addedAt = new Date(video.created_at).getTime();
      return addedAt >= start && addedAt < endExclusive;
    });
  }, [queue, filter, searchQuery, startDate, endDate]);

  function clearDates() {
    setStartDate("");
    setEndDate("");
  }

  function clearFilters() {
    setSearchQuery("");
    setFilter("all");
    clearDates();
  }
  const statusFilters = [
    { value: "all", label: "Total videos", count: queue.length, icon: LibraryBig },
    { value: "in_progress", label: "In progress", count: queue.length - complete, icon: Clock3 },
    { value: "completed", label: "Published", count: complete, icon: CheckCircle2 },
  ] as const;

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

  const signOutButton = (
    <button type="button" onClick={logout} disabled={signingOut}>
      <LogOut size={18} aria-hidden="true" />
      <span>{signingOut ? "Signing out..." : "Sign out"}</span>
    </button>
  );

  return (
    <div className="studio" data-sidebar-open={isEditorView ? undefined : sidebarOpen}>
      {isEditorView ? (
        <header className="editor-topbar">
          <Brand />
          <div className="rail-account">{signOutButton}</div>
        </header>
      ) : (
        <aside className="studio-rail" aria-label="Workspace sidebar">
          <div className="rail-heading">
            <Brand />
            <button type="button" className="rail-toggle" title={toggleLabel}
              aria-label={toggleLabel} aria-expanded={sidebarOpen} aria-controls="sidebar-content"
              onClick={() => desktop ? setDesktopOpen(!desktopOpen) : setMobileOpen(!mobileOpen)}>
              {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
          </div>
          <div id="sidebar-content" className="rail-content" hidden={!sidebarOpen}>
            <div className="queue-picker" role="group" aria-label="Choose a publishing queue">
              <h2>Editor queues</h2>
              {[null, ...editors].map((editor) => (
                <button key={editor ?? "all"} type="button" aria-pressed={currentEditor === editor}
                  onClick={() => setSelectedEditor(editor)}>
                  {editor ? <span className="owner-initial" data-editor={editor}>{editor[0]}</span> : <LayoutGrid size={18} />}
                  {editor ?? "All editors"}
                  <span className="rail-count">{editor ? videos.filter(video => video.editor === editor).length : videos.length}</span>
                </button>
              ))}
            </div>
            <div className="rail-account">
              <span>{access.label}</span>
              {signOutButton}
            </div>
          </div>
        </aside>
      )}
      <main className="studio-main">
        {signOutError && <p className="form-error" role="alert">{signOutError}</p>}
        <header className="studio-heading">
          <div>
            <span className="studio-date"><CalendarDays size={15} aria-hidden="true" />{date}</span>
            <h1>{currentEditor ? `${currentEditor}’s queue` : "Publishing overview"}</h1>
          </div>
          <button type="button" className="primary-button" onClick={() => setModalEditor(currentEditor ?? "Admin")}>
            <Plus size={18} /> Add video
          </button>
        </header>
        <div className="studio-metrics" role="group" aria-label="Filter queue by publishing status">
          {statusFilters.map(({ value, label, count, icon: Icon }) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              <Icon size={19} aria-hidden="true" /><strong>{count}</strong><span>{label}</span>
            </button>
          ))}
        </div>
        <section className="library" aria-labelledby="library-title">
          <header className="library-toolbar">
            <div className="library-title"><h2 id="library-title">Publishing queue</h2><span aria-label={`${filtered.length} videos shown`}>{filtered.length}</span></div>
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
          </header>
          <fieldset className="queue-date-filter">
            <legend>Date added</legend>
            <label>
              From
              <input className="input" type="date" value={startDate} max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)} />
            </label>
            <label>
              Through
              <input className="input" type="date" value={endDate} min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)} />
            </label>
            {(startDate || endDate) && (
              <button type="button" className="secondary-button" onClick={clearDates}>Clear dates</button>
            )}
          </fieldset>
          {filtered.length ? (
            <div className="library-feed">
              {filtered.map(video => (
                <VideoCard key={video.id} video={video} lockedEditor={lockedEditor}
                  canTogglePlatforms={canTogglePlatforms} onNotify={setToast} />
              ))}
            </div>
          ) : (
            <div className="library-empty">
              <Film size={30} aria-hidden="true" />
              <h3>{queue.length ? "No matching videos" : "This queue is empty"}</h3>
              {queue.length ? (
                <button type="button" className="secondary-button" onClick={clearFilters}>Clear filters</button>
              ) : (
                <button type="button" className="secondary-button" onClick={() => setModalEditor(currentEditor ?? "Admin")}>Add the first video</button>
              )}
            </div>
          )}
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
