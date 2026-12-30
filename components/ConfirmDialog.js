"use client";

import { useEffect, useRef } from "react";

export default function ConfirmDialog({ open, title, message, confirmLabel = "ডিলিট", cancelLabel = "বাতিল", busy = false, onCancel, onConfirm }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onCancel();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="confirm-toast" role="alertdialog" aria-modal="false" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message">
        <div className="confirm-dialog-icon" aria-hidden="true">!</div>
        <div className="confirm-dialog-copy">
          <p className="eyebrow">নিশ্চিতকরণ</p>
          <h2 id="confirm-dialog-title">{title}</h2>
          <p id="confirm-dialog-message">{message}</p>
        </div>
        <div className="confirm-dialog-actions">
          <button ref={cancelRef} type="button" className="secondary-button" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
          <button type="button" className="danger-button confirm-dialog-delete" onClick={onConfirm} disabled={busy}>
            {busy ? "ডিলিট হচ্ছে..." : confirmLabel}
          </button>
        </div>
    </div>
  );
}
