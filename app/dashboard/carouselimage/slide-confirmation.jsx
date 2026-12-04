"use client";

import { useRef } from "react";
import { Modal } from "flowbite-react";
import { MdDeleteOutline, MdOutlineCheckCircle, MdOutlineVisibility, MdOutlineVisibilityOff } from "react-icons/md";
import styles from "./slide-confirmation.module.css";

const actionDetails = {
  activate: { title: "Activate slide?", label: "Activate slide", description: "This slide will be visible in the carousel.", icon: MdOutlineVisibility },
  deactivate: { title: "Deactivate slide?", label: "Deactivate slide", description: "This slide will be hidden from the carousel. You can reactivate it later.", icon: MdOutlineVisibilityOff },
  delete: { title: "Delete slide?", label: "Delete slide", description: "This slide will be removed from the carousel and the slide library.", icon: MdDeleteOutline },
  save: { title: "Save changes?", label: "Save changes", description: "Your changes to this slide will be saved.", icon: MdOutlineCheckCircle },
};

export default function SlideConfirmation({ action, slideTitle, busy = false, error, onCancel, onConfirm }) {
  const cancel = useRef(null);
  if (!action) return null;

  const { title, label, description, icon: Icon } = actionDetails[action];

  return (
    <Modal show size="md" dismissible={!busy} initialFocus={cancel}
      onClose={() => { if (!busy) onCancel(); }}
      theme={{ content: { base: "relative w-full px-4", inner: styles.panel } }}>
      <Modal.Header className={styles.header} theme={{ title: styles.title, close: { base: styles.close } }}>
        <span className={styles.icon} data-action={action}><Icon aria-hidden="true" /></span>
        {title}
      </Modal.Header>
      <Modal.Body className={styles.body}>
        {slideTitle && <p className={styles.slide}>{slideTitle}</p>}
        <p className={styles.description}>{description}</p>
        {error && <p className={styles.error} role="alert">{error}</p>}
      </Modal.Body>
      <Modal.Footer className={styles.footer}>
        <button ref={cancel} className={styles.cancel} type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
        <button className={styles.confirm} data-action={action} type="button" disabled={busy} onClick={onConfirm}>
          {busy ? "Saving…" : label}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
