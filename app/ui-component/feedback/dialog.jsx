"use client";

import { Modal } from "flowbite-react";
import styles from "./dialog.module.css";

function Dialog({ dismissible = true, ...props }) {
  return (
    <Modal {...props} dismissible={dismissible} theme={{
      root: { show: { on: `flex ${styles.overlay}` } },
      content: { base: "relative w-full px-4", inner: styles.panel },
      header: { base: `flex justify-between ${styles.header}`, title: styles.title, close: { base: styles.close } },
      body: { base: styles.body },
      footer: { base: `flex items-center ${styles.footer}` },
    }} />
  );
}

Dialog.Header = Modal.Header;
Dialog.Body = Modal.Body;
Dialog.Footer = Modal.Footer;

export default Dialog;
