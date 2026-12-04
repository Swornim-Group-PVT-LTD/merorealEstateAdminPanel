"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Modal } from "flowbite-react";
import { MdAdd, MdCheck, MdOutlineAccountTree, MdOutlineAddPhotoAlternate, MdOutlineCategory } from "react-icons/md";
import apiFetch from "@/app/urlConfig/apiFetch";
import BASE_URL from "../../urlConfig/urlConfig";
import styles from "./create-category-dialog.module.css";

const categoryPath = "MenuCategory/CategoryList";
const settings = {
  category: {
    label: "category",
    icon: MdOutlineCategory,
    code: "categoryCode",
    name: "categoryName",
    lookup: categoryPath,
    create: "MenuCategory/CreateMenuCategory",
  },
  subcategory: {
    label: "subcategory",
    icon: MdOutlineAccountTree,
    code: "subCategoryCode",
    name: "subCategoryName",
    lookup: "MenuSubCategory/SubCategoryList",
    create: "MenuSubCategory/CreateSubMenuCategory",
  },
};

async function getRecords(path, signal) {
  const response = await apiFetch(`${BASE_URL}/${path}`, { signal });
  if (!response.ok) throw new Error("Unable to load catalog");
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error("Unexpected catalog response");
  return records;
}

export default function CreateCategoryDialog({ kind, onCreated }) {
  const config = settings[kind];
  const isSubcategory = kind === "subcategory";
  const Icon = config.icon;
  const formId = useId();
  const nameInput = useRef(null);
  const fileInput = useRef(null);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    async function prepare() {
      setLoading(true);
      setLookupFailed(false);
      try {
        const [records, categories] = await Promise.all([
          getRecords(config.lookup, controller.signal),
          isSubcategory ? getRecords(categoryPath, controller.signal) : [],
        ]);
        const maxCode = records.reduce((max, item) => Math.max(max, parseInt(item[config.code], 10) || 0), 0);
        if (!controller.signal.aborted) {
          setCode((previous) => previous || String(maxCode + 1).padStart(3, "0"));
          setParents(categories);
        }
      } catch {
        if (!controller.signal.aborted) setLookupFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    prepare();
    return () => controller.abort();
  }, [open, config, isSubcategory, retry]);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function openDialog() {
    setCode("");
    setParents([]);
    setFile(null);
    setPreview("");
    setError("");
    setLookupFailed(false);
    setLoading(true);
    setOpen(true);
  }

  function removeFile() {
    setFile(null);
    setPreview("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function save(event) {
    event.preventDefault();
    if (saving || loading || (isSubcategory && (!code || !parents.length))) return;

    const data = new FormData(event.currentTarget);
    if (!file) data.delete("ThumbnailImgFile");
    if (isSubcategory) {
      data.set("status", "false");
      data.set("deleted", "false");
    }
    setSaving(true);
    setError("");
    try {
      const response = await apiFetch(`${BASE_URL}/${config.create}`, { method: "POST", body: data });
      if (!response.ok) {
        setError(`The ${config.label} could not be saved. Check the details and try again.`);
        return;
      }
      setOpen(false);
      removeFile();
      onCreated();
    } catch {
      setError("Unable to reach the server. Try saving again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <button className="primary-action" type="button" onClick={openDialog}>
        <MdAdd aria-hidden="true" /> Add {config.label}
      </button>
      <Modal show={open} size="lg" dismissible={!saving} initialFocus={nameInput}
        onClose={() => { if (!saving) setOpen(false); }}
        theme={{ content: { base: "relative w-full p-4" } }}>
        <Modal.Header className={styles.heading} theme={{ title: styles.title, close: { base: styles.close } }}>
          <span className={styles.icon}><Icon aria-hidden="true" /></span>
          <span>Add {config.label}</span>
        </Modal.Header>

        <Modal.Body className={styles.body}>
          <form id={formId} className={styles.form} onSubmit={save}>
            <fieldset disabled={saving}>
              {isSubcategory && (
                <label>Parent category <span className={styles.required}>*</span>
                  <select name="categoryId" required disabled={loading || lookupFailed || !parents.length}>
                    <option value="">{loading ? "Loading categories…" : "Select a category"}</option>
                    {parents.map((parent) => <option key={parent.id} value={parent.id}>{parent.categoryTitle}</option>)}
                  </select>
                </label>
              )}
              <div className={styles.fields}>
                <label>{isSubcategory ? "Subcategory name" : "Category name"} <span className={styles.required}>*</span>
                  <input ref={nameInput} name={config.name} placeholder={isSubcategory ? "e.g. Apartments" : "e.g. Residential"} required />
                </label>
                <label>{isSubcategory ? "Subcategory code" : "Category code"}
                  <input name={config.code} value={code} readOnly={isSubcategory} onChange={(event) => setCode(event.target.value)}
                    placeholder={loading ? "Loading…" : "Enter code"} required={isSubcategory} />
                </label>
              </div>
              {lookupFailed && (
                <div className={styles.notice}>
                  <span role="status">{isSubcategory ? "Catalog details could not be loaded." : "A code could not be suggested. You can enter one manually."}</span>
                  <button type="button" onClick={() => setRetry((previous) => previous + 1)}>Retry</button>
                </div>
              )}
              {isSubcategory && !loading && !lookupFailed && !parents.length && <p className={styles.notice}>Add a parent category first.</p>}

              <div className={styles.imageField}>
                <p>Thumbnail <span>Optional</span></p>
                <label className={styles.upload}>
                  <input ref={fileInput} name="ThumbnailImgFile" aria-label="Thumbnail image" type="file" accept="image/*"
                    onChange={(event) => { setPreview(""); setFile(event.target.files[0] ?? null); }} />
                  {file && preview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="Selected thumbnail preview" />
                      <span><strong>Replace image</strong><small>{file.name}</small></span>
                    </>
                  ) : (
                    <>
                      <span className={styles.uploadIcon}><MdOutlineAddPhotoAlternate aria-hidden="true" /></span>
                      <span><strong>Choose an image</strong><small>Shown alongside the {config.label}.</small></span>
                    </>
                  )}
                </label>
                {file && <button className={styles.remove} type="button" onClick={removeFile}>Remove image</button>}
              </div>
            </fieldset>
            {error && <p className={styles.error} role="alert">{error}</p>}
          </form>
        </Modal.Body>

        <Modal.Footer className={styles.footer}>
          <button className={styles.cancel} type="button" disabled={saving} onClick={() => setOpen(false)}>Cancel</button>
          <button className="primary-action" type="submit" form={formId}
            disabled={saving || loading || (isSubcategory && (!code || !parents.length))}>
            <MdCheck aria-hidden="true" /> {saving ? "Saving…" : `Save ${config.label}`}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
