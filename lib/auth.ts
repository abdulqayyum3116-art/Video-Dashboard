import type { Editor } from "./types.ts";

export type WorkspaceAccess =
  | { kind: "management"; label: "Management"; email: string }
  | { kind: "editor"; editor: Editor; label: Editor; email: string }
  | { kind: "unauthorized"; label: "Unauthorized"; email: string };

const MANAGEMENT_EMAILS = new Set(["management@codesquad.ai", "management@codesquad.com"]);
const EDITOR_EMAIL_MAP: Record<string, Editor> = {
  "hamza@codesquad.ai": "Hamza",
  "hamza@codesquad.com": "Hamza",
  "nabeel@codesquad.ai": "Nabeel",
  "nabeel@codesquad.com": "Nabeel",
};

type AuthUserLike = {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
};

/**
 * Resolves workspace role and editor ownership from Supabase server-verified auth fields.
 * Uses only `app_metadata` (admin-controlled) and verified `email`, never `user_metadata`.
 */
export function resolveWorkspaceAccess(user: AuthUserLike): WorkspaceAccess {
  const email = (user.email ?? "").trim().toLowerCase();
  const appRole = typeof user.app_metadata?.role === "string" ? user.app_metadata.role.toLowerCase() : "";
  const appEditor = typeof user.app_metadata?.editor === "string" ? user.app_metadata.editor : "";

  if (appRole === "management" || appRole === "admin" || MANAGEMENT_EMAILS.has(email)) {
    return { kind: "management", label: "Management", email };
  }

  if (appEditor === "Hamza" || appEditor === "Nabeel") {
    return { kind: "editor", editor: appEditor, label: appEditor, email };
  }

  const mappedEditor = EDITOR_EMAIL_MAP[email];
  if (mappedEditor) {
    return { kind: "editor", editor: mappedEditor, label: mappedEditor, email };
  }

  return { kind: "unauthorized", label: "Unauthorized", email };
}

export function canManageEditor(access: WorkspaceAccess, editor: Editor): boolean {
  if (access.kind === "management") return true;
  if (access.kind === "editor") return access.editor === editor;
  return false;
}

export function canPublishVideos(access: WorkspaceAccess): boolean {
  return access.kind === "management";
}
