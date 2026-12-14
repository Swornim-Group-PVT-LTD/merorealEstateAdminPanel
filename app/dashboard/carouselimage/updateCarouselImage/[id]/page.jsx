"use client";

import { RichTextEditor, RichText } from "@/app/ui-component/dashboard/rich-text";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Spinner } from "flowbite-react";
import { HiOutlineArrowLeft, HiOutlinePencilAlt, HiOutlineTrash, HiSave } from "react-icons/hi";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  RecordFacts, RecordHeading, RecordPhoto, RecordSection, RecordStatus,
} from "@/app/ui-component/dashboard/record-details";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";
import BASE_URL from "@/app/urlConfig/urlConfig";
import SlideConfirmation from "../../slide-confirmation";
import styles from "./slide-details.module.css";

const updateUrl = `${BASE_URL}/Caruosel/CaruoselInfoUpdate`;

function SlideLink({ value }) {
  if (!/^https?:\/\//i.test(value || "")) return value || "—";
  return <a className={styles.link} href={value} target="_blank" rel="noopener noreferrer">{value}</a>;
}

export default function UpdateCarouselImage({ params: { id } }) {
  const router = useRouter();
  const [slide, setSlide] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setSlide(null);
    setDraft(null);

    async function load() {
      try {
        const response = await apiFetch(`${updateUrl}?id=${encodeURIComponent(id)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Could not load slide");
        const result = await response.json();
        if (!controller.signal.aborted && String(result.id) === String(id)) setSlide(result);
      } catch {
        if (!controller.signal.aborted) setSlide(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  function requestAction(nextAction) {
    setError("");
    setAction(nextAction);
  }

  async function confirm() {
    if (inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError("");
    const deleting = action === "delete";
    const updated = deleting ? { ...slide, deleted: true } : draft;

    try {
      const response = await apiFetch(updateUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!response.ok) {
        setError(await getApiError(response, deleting ? "The slide could not be deleted." : "The slide could not be saved."));
        return;
      }
      if ((await response.json()).status === false) {
        throw new Error("Slide update failed");
      }

      setAction(null);
      if (deleting) {
        toast.success("Slide deleted.");
        router.push("/dashboard/carouselimage");
      } else {
        setSlide(updated);
        setDraft(null);
        toast.success("Slide updated.");
      }
    } catch {
      setError(deleting ? "Could not delete this slide. Try again." : "Could not save this slide. Try again.");
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((previous) => ({ ...previous, [name]: value }));
  }

  return (
    <>
      <Link className={styles.back} href="/dashboard/carouselimage">
        <HiOutlineArrowLeft aria-hidden="true" /> Carousel images
      </Link>
      <div className="content-surface overflow-hidden">
        {loading ? (
          <div className={styles.loading}><Spinner aria-label="Loading slide" /></div>
        ) : !slide ? (
          <p className={styles.loading} role="alert">Could not load this carousel slide.</p>
        ) : (
          <>
            <RecordHeading title={slide.caruoselTitle || "Untitled slide"} subtitle={slide.imageName}>
              {draft ? (
                <Button color="light" onClick={() => setDraft(null)}>Cancel</Button>
              ) : (
                <Button onClick={() => setDraft(slide)}><HiOutlinePencilAlt aria-hidden="true" />&nbsp; Edit slide</Button>
              )}
            </RecordHeading>

            <div className={`record-sections ${styles.layout}`}>
              <RecordSection title="Slide preview">
                <RecordPhoto wide path={slide.imagePath} alt={slide.caruoselTitle || "Carousel slide"} />
              </RecordSection>

              {draft ? (
                <form className={styles.editor} onSubmit={(event) => { event.preventDefault(); requestAction("save"); }}>
                  <RecordSection title="Slide details">
                    <div className={styles.fields}>
                      <div className="record-field">
                        <label htmlFor="slide-title">Title</label>
                        <input id="slide-title" name="caruoselTitle" value={draft.caruoselTitle ?? ""} onChange={updateField} />
                      </div>
                      <div className="record-field">
                        <RichTextEditor id="slide-description" name="caruoselDescription" label="Description" value={draft.caruoselDescription} onChange={updateField} />
                      </div>
                      <div className="record-field">
                        <label htmlFor="slide-link">Destination link</label>
                        <input id="slide-link" type="text" inputMode="url" name="caruoselLink" value={draft.caruoselLink ?? ""} onChange={updateField} />
                      </div>
                      <div className="record-field">
                        <span className="record-field-label">Visibility</span>
                        <StatusSwitch checked={draft.status} label="Slide visibility"
                          onChange={(status) => setDraft((previous) => ({ ...previous, status }))} />
                      </div>
                    </div>
                    <div className="record-action-row">
                      <Button type="submit"><HiSave aria-hidden="true" />&nbsp; Save changes</Button>
                      <Button type="button" color="failure" onClick={() => requestAction("delete")}>
                        <HiOutlineTrash aria-hidden="true" />&nbsp; Delete slide
                      </Button>
                    </div>
                  </RecordSection>
                </form>
              ) : (
                <RecordSection title="Slide details">
                  <div className={styles.details}>
                    <RecordFacts items={[
                      ["Title", slide.caruoselTitle],
                      ["Description", <RichText key="description" value={slide.caruoselDescription} />],
                      ["Destination link", <SlideLink key="link" value={slide.caruoselLink} />],
                      ["Visibility", <RecordStatus key="visibility" active={slide.status} />],
                    ]} />
                  </div>
                </RecordSection>
              )}
            </div>
          </>
        )}
      </div>
      <SlideConfirmation action={action} slideTitle={slide?.caruoselTitle || slide?.imageName || "Untitled slide"}
        busy={saving} error={error} onCancel={() => setAction(null)} onConfirm={confirm} />
    </>
  );
}
