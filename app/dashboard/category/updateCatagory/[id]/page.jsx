"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Modal } from "flowbite-react";
import { MdArrowBack, MdCheck, MdOutlineDelete, MdOutlineEdit, MdOutlineImage, MdOutlinePhotoCamera } from "react-icons/md";
import apiFetch from "@/app/urlConfig/apiFetch";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
import { CatalogStatus } from "../../catalog-table";
import styles from "./category-details.module.css";

const categoryList = "/dashboard/category";
const endpoint = `${BASE_URL}/MenuCategory/UpdateMenuCategory`;

function getImageUrl(path) {
  if (!path) return null;
  try {
    const url = new URL(path.replace(/^~/, ""), `${SERVER_URL}/`);
    return url.origin === new URL(SERVER_URL).origin ? url.href : null;
  } catch {
    return null;
  }
}

function CategoryImage({ source, name, emptyMessage }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.image}>
      {source && !failed ? (
        // Serve stored images directly from the configured API asset origin.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={source} alt={name ? `${name} category` : "Category image"} onError={() => setFailed(true)} />
      ) : (
        <div className={styles.imageEmpty}>
          <MdOutlineImage aria-hidden="true" />
          <span>{failed || source ? "Image unavailable" : emptyMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function UpdateCategory({ params: { id } }) {
  const router = useRouter();
  const [category, setCategory] = useState(null);
  const [draft, setDraft] = useState(null);
  const [preview, setPreview] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [pending, setPending] = useState(false);
  const [mutationError, setMutationError] = useState("");
  const [feedback, setFeedback] = useState("");

  const loadCategory = useCallback(async (signal) => {
    setLoadFailed(false);
    try {
      const response = await apiFetch(`${endpoint}?id=${encodeURIComponent(id)}`, { signal });
      if (!response.ok) throw new Error("Unable to load category");
      const item = await response.json();
      if (!item || String(item.id) !== String(id)) throw new Error("Unexpected category");
      if (!signal?.aborted) setCategory(item);
    } catch {
      if (!signal?.aborted) setLoadFailed(true);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    loadCategory(controller.signal);
    return () => controller.abort();
  }, [loadCategory]);

  const file = draft?.ThumbnailImgFile;
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function startEdit() {
    setFeedback("");
    setDraft({
      categoryCode: category.categoryCode ?? "",
      categoryName: category.categoryTitle ?? "",
      status: category.status === true,
      ThumbnailImgFile: null,
    });
  }

  function updateDraft(name, value) {
    setDraft((previous) => ({ ...previous, [name]: value }));
  }

  function requestConfirmation(action) {
    setMutationError("");
    setConfirmation(action);
  }

  async function confirm() {
    if (pending || !confirmation) return;
    const deleting = confirmation === "delete";
    setPending(true);
    setMutationError("");

    try {
      const fields = {
        id: category.id,
        categoryCode: deleting ? category.categoryCode : draft.categoryCode,
        categoryName: deleting ? category.categoryTitle : draft.categoryName,
        status: deleting ? category.status : draft.status,
        deleted: deleting ? true : category.deleted,
      };
      const data = new FormData();
      for (const [key, value] of Object.entries(fields)) data.append(key, value);
      if (category.thumbnailImagePath) data.append("imagePath", category.thumbnailImagePath.replace(/^~/, ""));
      if (!deleting && file) data.append("ThumbnailImgFile", file);

      const response = await apiFetch(endpoint, { method: "POST", body: data });
      if (!response.ok) throw new Error("Category change failed");

      setConfirmation(null);
      setDraft(null);
      if (deleting) {
        router.push(categoryList);
      } else {
        setCategory((previous) => ({
          ...previous,
          categoryCode: fields.categoryCode,
          categoryTitle: fields.categoryName,
          status: fields.status,
        }));
        setFeedback("Category updated.");
        await loadCategory();
      }
    } catch {
      setMutationError(deleting ? "The category could not be deleted. Try again." : "The changes could not be saved. Try again.");
    } finally {
      setPending(false);
    }
  }

  const source = file && preview ? preview : getImageUrl(category?.thumbnailImagePath);
  const deleting = confirmation === "delete";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href={categoryList} className={styles.back}><MdArrowBack aria-hidden="true" /> Categories</Link>
          <h1>{draft ? "Edit category" : category?.categoryTitle || "Category details"}</h1>
        </div>
        {category && !draft && <button type="button" className="primary-action" onClick={startEdit}>
          <MdOutlineEdit aria-hidden="true" /> Edit category
        </button>}
      </header>

      {feedback && <p role="status" className={styles.success}>{feedback}</p>}
      {loadFailed && <div className={styles.notice}>
        <p role="alert">The latest category details could not be loaded.</p>
        <button type="button" className={styles.secondary} onClick={() => loadCategory()}>Retry</button>
      </div>}

      {category ? (
        <form onSubmit={(event) => { event.preventDefault(); requestConfirmation("save"); }}>
          <div className={styles.columns}>
            <section className={styles.panel} aria-labelledby="category-image-heading">
              <h2 id="category-image-heading">Category image</h2>
              <CategoryImage key={source} source={source} name={category.categoryTitle}
                emptyMessage={category.thumbnailImagePath ? "Image unavailable" : "No image added"} />
              {draft && <label className={styles.upload}>
                <MdOutlinePhotoCamera aria-hidden="true" />
                <span>{file ? file.name : source ? "Replace image" : "Choose image"}</span>
                <input type="file" accept="image/*" aria-label="Category image" onChange={(event) => {
                  setPreview("");
                  updateDraft("ThumbnailImgFile", event.target.files[0] ?? null);
                }} />
              </label>}
            </section>

            <section className={styles.panel} aria-labelledby="category-details-heading">
              <h2 id="category-details-heading">Category details</h2>
              {draft ? (
                <div className={styles.fields}>
                  <label>Category name<input value={draft.categoryName}
                    onChange={(event) => updateDraft("categoryName", event.target.value)} required /></label>
                  <label>Category code<input value={draft.categoryCode}
                    onChange={(event) => updateDraft("categoryCode", event.target.value)} required /></label>
                  <div className={styles.statusRow}>
                    <span>Status</span>
                    <CatalogStatus active={draft.status} title={draft.categoryName || "category"}
                      onChange={() => updateDraft("status", !draft.status)} />
                  </div>
                </div>
              ) : (
                <dl className={styles.details}>
                  <div><dt>Name</dt><dd>{category.categoryTitle || "—"}</dd></div>
                  <div><dt>Code</dt><dd><span className={styles.code}>{category.categoryCode || "—"}</span></dd></div>
                  <div><dt>Status</dt><dd><span className={styles.badge} data-active={category.status === true}>
                    {category.status === true ? "Active" : "Inactive"}
                  </span></dd></div>
                </dl>
              )}
            </section>
          </div>

          {draft && <footer className={styles.footer}>
            <button type="button" className={styles.danger} onClick={() => requestConfirmation("delete")}>
              <MdOutlineDelete aria-hidden="true" /> Delete category
            </button>
            <div>
              <button type="button" className={styles.secondary} onClick={() => setDraft(null)}>Cancel</button>
              <button className="primary-action" type="submit"><MdCheck aria-hidden="true" /> Save changes</button>
            </div>
          </footer>}
        </form>
      ) : !loadFailed && <p role="status" className={styles.panel}>Loading category…</p>}

      <Modal show={Boolean(confirmation)} onClose={() => { if (!pending) setConfirmation(null); }}>
        <Modal.Header>{deleting ? "Delete category?" : "Save changes?"}</Modal.Header>
        <Modal.Body>
          <p>{deleting ? `“${category?.categoryTitle}” will be removed from the category list.` : "Apply these changes to the category?"}</p>
          {mutationError && <p className={styles.error} role="alert">{mutationError}</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button color={deleting ? "failure" : "info"} disabled={pending} onClick={confirm}>
            {pending ? "Working…" : deleting ? "Delete category" : "Save changes"}
          </Button>
          <Button color="gray" disabled={pending} onClick={() => setConfirmation(null)}>Cancel</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
