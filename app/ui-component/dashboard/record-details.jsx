"use client";

import { useState } from "react";
import Image from "next/image";
import { MdOutlineImage, MdOutlinePerson } from "react-icons/md";
import SERVER_URL from "@/app/urlConfig/serverUrl";
import styles from "./record-details.module.css";

export function RecordHeading({ title, subtitle, media, children }) {
  return (
    <header className={styles.heading}>
      <div className={styles.identity}>
        {media}
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className={styles.actions}>{children}</div>
    </header>
  );
}

export function RecordSection({ title, children }) {
  return <section className={styles.section}><h3>{title}</h3>{children}</section>;
}

export function RecordFacts({ items }) {
  return (
    <dl className={styles.facts}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value === "" || value == null ? "—" : value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RecordStatus({ active, onLabel = "Active", offLabel = "Inactive", followUp = false }) {
  const checked = active === true;
  return <span className={styles.status} data-active={checked} data-follow-up={followUp || undefined}>
    {checked ? onLabel : offLabel}
  </span>;
}

export function RecordPhoto({ path, portrait = false, wide = false, alt }) {
  const [failedPath, setFailedPath] = useState(null);
  let source;
  try {
    const url = path && new URL(path.replace(/^~/, "").replace(/\\/g, "/"), `${SERVER_URL}/`);
    if (url && url.origin === new URL(SERVER_URL).origin) source = url.href;
  } catch {
    source = null;
  }

  const Placeholder = portrait ? MdOutlinePerson : MdOutlineImage;
  return (
    <div className={styles.photo} data-portrait={portrait} data-wide={wide}>
      {source && source !== failedPath
        ? <Image src={source} alt={alt ?? (portrait ? "Agent profile" : "Property photo")} fill
          sizes={wide ? "(max-width: 760px) 100vw, 530px" : portrait ? "72px" : "160px"} onError={() => setFailedPath(source)} />
        : <Placeholder aria-hidden="true" />}
    </div>
  );
}
