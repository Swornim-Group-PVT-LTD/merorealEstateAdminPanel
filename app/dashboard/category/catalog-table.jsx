import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import { MdOutlineInventory2 } from "react-icons/md";
import styles from "./catalog.module.css";

export function CatalogStatus({ active, title, onChange }) {
  return <StatusSwitch checked={active} label={`Active status for ${title}`} onChange={onChange} />;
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
