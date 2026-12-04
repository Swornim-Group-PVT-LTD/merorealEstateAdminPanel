"use client";

import { useEffect, useId, useState } from "react";
import { MdClose, MdOutlineAddPhotoAlternate } from "react-icons/md";
import styles from "./profile-photo-picker.module.css";

export default function ProfilePhotoPicker({ file, onChange }) {
  const id = useId();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choosePhoto(event) {
    const [selected] = event.target.files;
    event.target.value = "";
    if (!selected) return;
    if (!["image/jpeg", "image/png"].includes(selected.type) || selected.size > 10 * 1024 * 1024) {
      setError("Choose a JPG or PNG photo up to 10 MB.");
      return;
    }
    setError("");
    onChange(selected);
  }

  return (
    <div className={styles.picker}>
      <label className={styles.target}>
        <input type="file" name="imgfile" accept="image/jpeg,image/png"
          aria-label="Choose profile photo" aria-describedby={id} onChange={choosePhoto} />
        {file && preview
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className={styles.thumbnail} src={preview} alt="" />
          : <span className={styles.icon}><MdOutlineAddPhotoAlternate aria-hidden="true" /></span>}
        <span className={styles.text}>
          <strong>{file ? "Change photo" : "Choose photo"}</strong>
          <small id={id}>{file ? file.name : "JPG or PNG · Up to 10 MB"}</small>
        </span>
      </label>
      {file && <button className={styles.remove} type="button" onClick={() => { setError(""); setPreview(""); onChange(null); }}>
        <MdClose aria-hidden="true" /> Remove selection
      </button>}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}
