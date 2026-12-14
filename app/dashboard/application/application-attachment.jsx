"use client";

import { useEffect, useState } from "react";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";
import mediaUrl from "@/app/urlConfig/mediaUrl";

export default function ApplicationAttachment({ file }) {
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const name = file.name || "Application attachment";

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    setSource("");
    setError("");

    async function load() {
      try {
        const url = mediaUrl(file.filePath);
        if (!url || !new URL(url).pathname.startsWith("/ApplicationFormFiles/")) {
          throw new Error("This attachment has an invalid file path.");
        }

        const response = await apiFetch(url, {
          signal: controller.signal,
          cache: "no-store",
          redirect: "error",
        });
        if (!response.ok) {
          throw new Error(response.status === 404
            ? "This attachment is missing from storage."
            : await getApiError(response, "Unable to load the attachment."));
        }
        const image = await response.blob();
        if (!["image/jpeg", "image/png"].includes(image.type.toLowerCase())) {
          throw new Error("This attachment is not a supported image.");
        }
        if (!controller.signal.aborted) {
          objectUrl = URL.createObjectURL(image);
          setSource(objectUrl);
        }
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof TypeError
          ? "Unable to reach the attachment server."
          : failure.message);
      }
    }

    load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.filePath]);

  return (
    <li className="mb-3">
      <p className="break-all font-medium">{name}</p>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!source && !error && <p role="status">Loading attachment…</p>}
      {source && <>
        {/* The authenticated response is displayed through a browser-local object URL. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={source} alt={name} className="my-2 max-h-80 max-w-full rounded object-contain" />
        <a href={source} download={name} className="text-blue-700 underline">Download {name}</a>
      </>}
    </li>
  );
}
