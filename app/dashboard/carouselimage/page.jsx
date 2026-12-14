"use client";

import { RichTextEditor } from "@/app/ui-component/dashboard/rich-text";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MdAdd, MdCheck, MdClose, MdOutlineAddPhotoAlternate, MdOutlineCollections } from "react-icons/md";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";
import BASE_URL from "../../urlConfig/urlConfig";
import ImageDetailsList from "./imageDetailsList/imageDetailsList";
import styles from "./carousel.module.css";

function blankSlide(id) {
  return { id, caruoselTitle: "", caruoselDescription: "", caruoselLink: "", imgFile: null };
}

function SlideEditor({ slide, index, onChange, onRemove }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!slide.imgFile) return;
    const url = URL.createObjectURL(slide.imgFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [slide.imgFile]);

  return (
    <fieldset className={styles.slide}>
      <legend>Slide {index + 1}</legend>
      {onRemove && <button type="button" className={styles.remove} onClick={onRemove}>
        <MdClose aria-hidden="true" /> Remove slide
      </button>}
      <div className={styles.slideGrid}>
        <label className={styles.upload}>
          <input
            type="file"
            aria-label={`Image for slide ${index + 1}`}
            accept="image/*"
            required
            onChange={(event) => onChange("imgFile", event.target.files[0] ?? null)}
          />
          {slide.imgFile && preview ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Selected image preview" />
              <span className={styles.uploadCaption}>{slide.imgFile.name}<strong>Replace image</strong></span>
            </>
          ) : (
            <span className={styles.uploadPrompt}>
              <MdOutlineAddPhotoAlternate aria-hidden="true" />
              <strong>Choose a slide image</strong>
              <small>Use a wide image for the carousel.</small>
            </span>
          )}
        </label>
        <div className={styles.fields}>
          <label>Slide title
            <input value={slide.caruoselTitle} onChange={(event) => onChange("caruoselTitle", event.target.value)} required />
          </label>
          <label>Destination link
            <input value={slide.caruoselLink} onChange={(event) => onChange("caruoselLink", event.target.value)} inputMode="url" placeholder="/properties" required />
          </label>
          <RichTextEditor id={`slide-description-${slide.id}`} name="caruoselDescription" label="Description (optional)"
            value={slide.caruoselDescription} onChange={(event) => onChange(event.target.name, event.target.value)} />
        </div>
      </div>
    </fieldset>
  );
}

export default function CarouselImage() {
  const [slides, setSlides] = useState([]);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const nextId = useRef(0);
  const listRef = useRef(null);
  const addButton = useRef(null);

  function addSlide() {
    const slide = blankSlide(nextId.current++);
    setSlides((previous) => [...previous, slide]);
    setFeedback(null);
  }

  function closeEditor() {
    setSlides([]);
    setFeedback(null);
    addButton.current?.focus();
  }

  function changeSlide(id, field, value) {
    setSlides((previous) => previous.map((slide) => slide.id === id ? { ...slide, [field]: value } : slide));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || !slides.length) return;

    const data = new FormData();
    for (const [index, { id, ...fields }] of slides.entries()) {
      for (const [key, value] of Object.entries(fields)) {
        data.append(`caruoselDetailsVM[${index}][${key}]`, value);
      }
    }

    setPending(true);
    setFeedback(null);
    try {
      const response = await apiFetch(`${BASE_URL}/Caruosel/UploadCaruoselImage`, { method: "POST", body: data });
      if (!response.ok) {
        setFeedback({ error: true, message: await getApiError(response, "The slides could not be uploaded.") });
        return;
      }
      setSlides([]);
      setFeedback({ message: slides.length === 1 ? "Slide uploaded." : `${slides.length} slides uploaded.` });
      await listRef.current?.fetchData();
      addButton.current?.focus();
    } catch {
      setFeedback({ error: true, message: "Unable to reach the server. Try uploading again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.workspace}>
      <header className={styles.hero}>
        <div className={styles.heroTitle}>
          <span className={styles.heroIcon}><MdOutlineCollections aria-hidden="true" /></span>
          <div>
            <h1>Carousel images</h1>
            <p>Upload slides and manage which images appear in the carousel.</p>
          </div>
        </div>
        <div className={styles.heroActions}>
          <Link href="/dashboard/carouselimage/list" className={styles.heroLink}>Carousel list</Link>
          <button ref={addButton} type="button" className="primary-action" onClick={addSlide}
          aria-expanded={slides.length > 0} aria-controls={slides.length ? "carousel-upload" : undefined} disabled={pending}>
            <MdAdd aria-hidden="true" /> Add slide
          </button>
        </div>
      </header>

      {feedback && <p className={feedback.error ? styles.error : styles.success} role={feedback.error ? "alert" : "status"}>{feedback.message}</p>}
      {slides.length > 0 && (
        <form id="carousel-upload" className={styles.composer} aria-labelledby="carousel-upload-title" onSubmit={handleSubmit}>
          <header className={styles.composerHeading}><h2 id="carousel-upload-title">Upload slides</h2></header>
          <fieldset className={styles.batch} disabled={pending}>
            {slides.map((slide, index) => (
              <SlideEditor
                key={slide.id}
                slide={slide}
                index={index}
                onChange={(field, value) => changeSlide(slide.id, field, value)}
                onRemove={slides.length > 1 ? () => setSlides((previous) => previous.filter(({ id }) => id !== slide.id)) : undefined}
              />
            ))}
            <footer className={styles.formActions}>
              <button type="button" className={styles.secondary} onClick={addSlide}><MdAdd aria-hidden="true" /> Add another slide</button>
              <div>
                <button type="button" className={styles.secondary} onClick={closeEditor}>Cancel</button>
                <button type="submit" className="primary-action"><MdCheck aria-hidden="true" /> {pending ? "Uploading…" : slides.length === 1 ? "Upload slide" : `Upload ${slides.length} slides`}</button>
              </div>
            </footer>
          </fieldset>
        </form>
      )}

      <ImageDetailsList ref={listRef} />
    </div>
  );
}
