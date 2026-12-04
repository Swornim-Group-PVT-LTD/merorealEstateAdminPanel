import { MdOutlineInventory2 } from "react-icons/md";
import styles from "./catalog.module.css";

export function CatalogStatus({ active, title, onChange }) {
  return (
    <button
      className={styles.status}
      type="button"
      role="switch"
      aria-label={`Active status for ${title}`}
      aria-checked={active}
      onClick={onChange}
    >
      <span className={styles.track} aria-hidden="true" />
      <span>{active ? "Active" : "Inactive"}</span>
    </button>
  );
}

export function CatalogEmpty({ filtered, title, description }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}><MdOutlineInventory2 aria-hidden="true" /></span>
      <strong>{filtered ? `No matching ${title}` : `No ${title} yet`}</strong>
      <p>{filtered ? "Try a different search or choose Show All." : description}</p>
    </div>
  );
}
