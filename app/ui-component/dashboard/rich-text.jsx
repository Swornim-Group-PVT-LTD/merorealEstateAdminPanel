"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import DOMPurify from "dompurify";

const JoditEditor = dynamic(() => import("jodit-react"), {
  ssr: false,
  loading: () => <p role="status">Loading text editor…</p>,
});

const markup = /<\/?[a-z][^>]*>/i;
const allowedHtml = {
  ALLOWED_TAGS: ["p", "br", "div", "span", "b", "strong", "i", "em", "u", "s", "ul", "ol", "li", "a", "blockquote", "h2", "h3", "h4", "hr", "sub", "sup"],
  ALLOWED_ATTR: ["href", "title"],
  ALLOW_DATA_ATTR: false,
};

function editorHtml(value) {
  if (markup.test(value)) return DOMPurify.sanitize(value, allowedHtml);
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replace(/\r\n|\r|\n/g, "<br>");
}

export function RichTextEditor({ id, name, label, value, onChange, placeholder = "", className }) {
  const [initialHtml] = useState(() => typeof window === "undefined" ? "" : editorHtml(value ?? ""));
  const config = useMemo(() => ({
    placeholder,
    buttons: ["bold", "italic", "underline", "ul", "ol", "link", "undo", "redo"],
    toolbarAdaptive: false,
    toolbarButtonSize: "small",
    statusbar: false,
    minHeight: 140,
  }), [placeholder]);
  const labelEditor = useCallback((instance) => {
    instance.editor.id = id;
    instance.editor.setAttribute("role", "textbox");
    instance.editor.setAttribute("aria-multiline", "true");
    instance.editor.setAttribute("aria-labelledby", `${id}-label`);
  }, [id]);

  return <div className={className}>
    <label id={`${id}-label`}>{label}</label>
    <JoditEditor value={initialHtml} config={config} editorRef={labelEditor}
      onChange={(html) => onChange({ target: { name, value: html } })} />
  </div>;
}

export function RichText({ value, className }) {
  if (!value) return null;

  const formatted = markup.test(value);
  const html = formatted && typeof window !== "undefined" ? DOMPurify.sanitize(value, allowedHtml) : "";
  return html
    ? <div className={`admin-rich-copy ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />
    : <div className={`admin-rich-copy whitespace-pre-wrap ${className ?? ""}`}>{formatted ? "" : value}</div>;
}
