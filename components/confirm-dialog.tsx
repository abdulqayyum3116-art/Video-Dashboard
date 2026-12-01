"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

function isOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  pending,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const handleCancel = (event: Event) => {
      if (pending) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      onCancel();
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
          onCancel();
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
  }, [onCancel, pending]);

  return (
    <dialog
      ref={dialogRef}
      className="modal modal-compact"
      aria-labelledby={titleId}
      aria-describedby={descId}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <header className="modal-header">
        <div>
          <h1 id={titleId}>{title}</h1>
          <p id={descId}>{message}</p>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          disabled={pending}
          aria-label="Close"
        >
          <X size={19} />
        </button>
      </header>
      <footer className="modal-footer">
        <button
          type="button"
          className="ghost-button"
          onClick={onCancel}
          disabled={pending}
          autoFocus
        >
          Cancel
        </button>
        <button
          type="button"
          className="danger-button"
          onClick={onConfirm}
          disabled={pending}
        >
          {pending ? "Deleting…" : confirmLabel}
        </button>
      </footer>
    </dialog>
  );
}
