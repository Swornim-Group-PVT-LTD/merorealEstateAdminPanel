"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MdArrowBack, MdCheck, MdOutlineBadge, MdOutlineContactPhone, MdOutlineLink,
  MdOutlinePerson, MdOutlinePhotoCamera, MdOutlineSubject,
} from "react-icons/md";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";
import BASE_URL from "../../urlConfig/urlConfig";
import styles from "./agent-form.module.css";

const agentList = "/dashboard/agent/agentList";
const JoditEditor = dynamic(() => import("jodit-react"), {
  ssr: false,
  loading: () => <p className={styles.editorLoading} role="status">Loading biography editor…</p>,
});

const editorConfig = {
  placeholder: "Write a short biography for the agent’s profile.",
  buttons: ["bold", "italic", "ul", "ol", "link", "undo", "redo"],
  toolbarAdaptive: false,
  toolbarButtonSize: "small",
  statusbar: false,
  minHeight: 145,
};

const initialFields = {
  AgentCode: "",
  AgentName: "",
  Contact: "",
  Designation: "",
  Experience: "",
  Address: "",
  Skill: "",
  Email: "",
  FBLink: "",
  WebsiteLink: "",
  LinkedInLink: "",
  Status: true,
  Deleted: false,
};

function Section({ title, icon: Icon, children }) {
  return (
    <section className={styles.panel}>
      <header className={styles.sectionHeading}>
        <span className={styles.icon}><Icon aria-hidden="true" /></span>
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  );
}

export default function AddAgent() {
  const router = useRouter();
  const editor = useRef(null);
  const fileInput = useRef(null);
  const [fields, setFields] = useState(initialFields);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [lookupFailed, setLookupFailed] = useState(false);
  const attachEditor = useCallback((instance) => { editor.current = instance; }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCode() {
      try {
        const response = await apiFetch(`${BASE_URL}/Agent/AgentsList`, { signal: controller.signal });
        if (!response.ok) throw new Error("Unable to load agent codes");
        const agents = await response.json();
        const maxCode = agents.reduce((max, agent) => Math.max(max, parseInt(agent.agentCode, 10) || 0), 0);
        setFields((previous) => previous.AgentCode ? previous : {
          ...previous,
          AgentCode: String(maxCode + 1).padStart(3, "0"),
        });
      } catch {
        if (!controller.signal.aborted) setLookupFailed(true);
      }
    }
    loadCode();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function bind(name) {
    return {
      id: name,
      name,
      value: fields[name],
      onChange: (event) => {
        const { value } = event.target;
        setFields((previous) => ({ ...previous, [name]: value }));
      },
    };
  }

  function removePhoto() {
    setPhoto(null);
    setPreview("");
    if (fileInput.current) fileInput.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");

    try {
      const data = new FormData();
      for (const [key, value] of Object.entries(fields)) data.append(key, value);
      data.append("Description", editor.current?.value ?? "");
      if (photo) data.append("ImgFile", photo);
      const response = await apiFetch(`${BASE_URL}/Agent/CreateAgent`, { method: "POST", body: data });
      if (!response.ok) {
        setError(await getApiError(response, "The agent could not be saved."));
        return;
      }
      router.push(agentList);
    } catch {
      setError("Unable to reach the server. Try saving again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Add agent</h1>
          <p>Create an agent profile with contact details and a biography.</p>
        </div>
        <Link href={agentList}><MdArrowBack aria-hidden="true" /> Agent list</Link>
      </header>

      <form className={styles.form} aria-label="New agent" onSubmit={handleSubmit}>
        <fieldset className={styles.columns} disabled={pending}>
          <div className={styles.stack}>
            <Section title="Agent details" icon={MdOutlineBadge}>
              <div className={styles.fields}>
                <label className={styles.wide}>Full name <span aria-hidden="true">*</span>
                  <input {...bind("AgentName")} autoComplete="name" required />
                </label>
                <label>Agent code <span aria-hidden="true">*</span>
                  <input {...bind("AgentCode")} inputMode="numeric" required />
                </label>
                <label>Designation<input {...bind("Designation")} autoComplete="organization-title" /></label>
                <label className={styles.wide}>Experience<input {...bind("Experience")} placeholder="e.g. 5 years in residential sales" /></label>
                {lookupFailed && <p className={styles.wide} role="status">Could not suggest an agent code. Enter one manually.</p>}
              </div>
            </Section>

            <Section title="Contact details" icon={MdOutlineContactPhone}>
              <div className={styles.fields}>
                <label>Email<input {...bind("Email")} type="email" autoComplete="email" /></label>
                <label>Phone number<input {...bind("Contact")} type="tel" autoComplete="tel" /></label>
                <label className={styles.wide}>Address<input {...bind("Address")} autoComplete="street-address" /></label>
              </div>
            </Section>

            <Section title="Biography and skills" icon={MdOutlineSubject}>
              <div className={styles.fields}>
                <label className={styles.wide}>Skills
                  <textarea {...bind("Skill")} rows={2} placeholder="e.g. Negotiation, property valuation" />
                </label>
                <div className={`${styles.wide} ${styles.editor}`}>
                  <label htmlFor="Description">Biography</label>
                  <JoditEditor id="Description" config={editorConfig} editorRef={attachEditor} />
                </div>
              </div>
            </Section>
          </div>

          <div className={styles.stack}>
            <Section title="Profile photo" icon={MdOutlinePhotoCamera}>
              <label className={styles.upload}>
                <input ref={fileInput} id="ImgFile" aria-label="Profile photo" type="file" accept="image/*"
                  onChange={(event) => setPhoto(event.target.files[0] ?? null)} />
                {photo && preview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview} alt="Selected profile photo" />
                    <span>{photo.name}</span>
                  </>
                ) : (
                  <>
                    <MdOutlinePerson aria-hidden="true" />
                    <strong>Choose a photo</strong>
                  </>
                )}
              </label>
              {photo && <button className={styles.remove} type="button" onClick={removePhoto}>Remove photo</button>}
            </Section>

            <Section title="Online links" icon={MdOutlineLink}>
              <div className={styles.fields}>
                <label className={styles.wide}>Facebook <span aria-hidden="true">*</span>
                  <input {...bind("FBLink")} inputMode="url" placeholder="https://facebook.com/…" required />
                </label>
                <label className={styles.wide}>Website
                  <input {...bind("WebsiteLink")} inputMode="url" placeholder="https://…" />
                </label>
                <label className={styles.wide}>LinkedIn
                  <input {...bind("LinkedInLink")} inputMode="url" placeholder="https://linkedin.com/…" />
                </label>
              </div>
            </Section>
          </div>
        </fieldset>

        <footer className={styles.footer}>
          {error ? <p role="alert" className={styles.error}>{error}</p> : <p>Fields marked with * are required.</p>}
          <div className={styles.actions}>
            <Link href={agentList}>Cancel</Link>
            <button type="submit" className="primary-action" disabled={pending}><MdCheck aria-hidden="true" /> {pending ? "Saving…" : "Save agent"}</button>
          </div>
        </footer>
      </form>
    </div>
  );
}
