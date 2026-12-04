"use client";

import { MdCheckCircle, MdError, MdInfo, MdWarning } from "react-icons/md";
import { ToastContainer } from "react-toastify";
import styles from "./notifications.module.css";

const icons = { success: MdCheckCircle, error: MdError, info: MdInfo, warning: MdWarning };

export default function Notifications() {
  return (
    <ToastContainer
      ariaLabel="Notifications"
      className={styles.stack}
      toastClassName={styles.toast}
      position="bottom-right"
      limit={3}
      autoClose={4500}
      hideProgressBar
      pauseOnHover
      icon={({ type }) => {
        const Icon = icons[type] || MdInfo;
        return <span className={styles.icon} data-type={type}><Icon aria-hidden="true" /></span>;
      }}
    />
  );
}
