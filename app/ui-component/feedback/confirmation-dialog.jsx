"use client";

import { useRef } from "react";
import { MdDeleteOutline, MdOutlineCheckCircle } from "react-icons/md";
import Dialog from "./dialog";
import styles from "./dialog.module.css";

export default function ConfirmationDialog({
  open, title, subject, description, label, action = "save", icon: Icon,
  busy = false, error, onCancel, onConfirm,
}) {
  const cancel = useRef(null);
  const ActionIcon = Icon || (action === "delete" ? MdDeleteOutline : MdOutlineCheckCircle);

  return (
    <Dialog show={open} size="md" dismissible={!busy} initialFocus={cancel}
      onClose={() => { if (!busy) onCancel(); }}>
      <Dialog.Header>
        <span className={styles.icon} data-action={action}><ActionIcon aria-hidden="true" /></span>
        {title}
      </Dialog.Header>
      <Dialog.Body>
        {subject && <p className={styles.slide}>{subject}</p>}
        <p className={styles.description}>{description}</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </Dialog.Body>
      <Dialog.Footer>
        <button ref={cancel} className={styles.cancel} type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.confirm} data-action={action} type="button" disabled={busy} onClick={onConfirm}>
          {busy ? "Working…" : label}
        </button>
      </Dialog.Footer>
    </Dialog>
  );
}
