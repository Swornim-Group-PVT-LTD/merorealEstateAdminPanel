"use client";

import { MdCheck, MdRemove } from "react-icons/md";
import styles from "./status-switch.module.css";

export default function StatusSwitch({
  checked, disabled = false, label = "Active status", onChange,
  onLabel = "Active", offLabel = "Inactive",
}) {
  const active = Boolean(checked);

  return (
    <button type="button" role="switch" aria-checked={active} aria-label={label}
      disabled={disabled} className={styles.control} onClick={() => onChange?.(!active)}>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.thumb}>{active ? <MdCheck /> : <MdRemove />}</span>
      </span>
      <span aria-hidden="true">{active ? onLabel : offLabel}</span>
    </button>
  );
}
