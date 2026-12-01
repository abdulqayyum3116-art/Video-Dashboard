"use client";

import { FileVideo2, Plus } from "lucide-react";
import type { Editor, Video } from "@/lib/types";
import { VideoCard } from "@/components/video-card";

export function EditorColumn({
  editor,
  videos,
  lockedEditor,
  canTogglePlatforms,
  onAdd,
  onNotify,
}: {
  editor: Editor;
  videos: Video[];
  lockedEditor?: Editor;
  canTogglePlatforms: boolean;
  onAdd: () => void;
  onNotify?: (message: string) => void;
}) {
  return (
    <section className="editor-column">
      <header className="editor-header">
        <div className="editor-identity">
          <span
            className={`avatar ${editor === "Nabeel" ? "nabeel" : editor === "Admin" ? "admin" : ""}`}
            aria-hidden="true"
          >
            {editor[0]}
          </span>
          <div>
            <h2>{editor}</h2>
            <p>
              {videos.length} {videos.length === 1 ? "video" : "videos"} in this view
            </p>
          </div>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={onAdd}
          aria-label={`Add video for ${editor}`}
        >
          <Plus size={17} aria-hidden="true" />
          <span>Add video</span>
        </button>
      </header>
      {videos.length ? (
        <div className="video-list">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              lockedEditor={lockedEditor}
              canTogglePlatforms={canTogglePlatforms}
              onNotify={onNotify}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <div>
            <span className="empty-icon" aria-hidden="true">
              <FileVideo2 size={21} />
            </span>
            <h3>No videos here</h3>
            <p>Add a ready-to-publish Drive link or change the filter.</p>
          </div>
        </div>
      )}
    </section>
  );
}
