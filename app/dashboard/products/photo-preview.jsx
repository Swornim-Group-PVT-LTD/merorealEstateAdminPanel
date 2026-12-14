"use client";

import { useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import styles from "./property-form.module.css";

export function PhotoPreview({ file, onRemove }) {
  const [source, setSource] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <figure className={styles.photo}>
      {/* Local file previews use object URLs. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {source && <img src={source} alt="" />}
      <figcaption title={file.name}>{file.name}</figcaption>
      <button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove}>
        <MdClose aria-hidden="true" />
      </button>
    </figure>
  );
}
