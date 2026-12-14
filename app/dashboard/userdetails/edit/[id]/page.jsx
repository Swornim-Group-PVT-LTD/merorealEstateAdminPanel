"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";
import BASE_URL from "@/app/urlConfig/urlConfig";

const fields = [
  ["firstName", "First name", "text", "given-name"],
  ["lastName", "Last name", "text", "family-name"],
  ["username", "Username", "text", "username"],
  ["email", "Email address", "email", "email"],
];

export default function EditUser({ params }) {
  const router = useRouter();
  const endpoint = `${BASE_URL}/User/${encodeURIComponent(params.id)}`;
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setUser(null);
    setError("");
    async function load() {
      try {
        const response = await apiFetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error(await getApiError(response, "Unable to load the account."));
        const result = await response.json();
        if (!controller.signal.aborted) setUser(result);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      }
    }
    load();
    return () => controller.abort();
  }, [endpoint]);

  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await apiFetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(await getApiError(response, "Unable to save the account."));
      router.replace("/dashboard/userdetails");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="auth-card auth-card-wide">
      <h1>Edit account</h1>
      {!user && !error && <p role="status">Loading account…</p>}
      {user && <form className="auth-form" onSubmit={save}>
        <div className="register-fields">
          {fields.map(([name, label, type, autoComplete]) => (
            <label key={name}>{label}
              <input name={name} type={type} autoComplete={autoComplete} defaultValue={user[name] ?? ""} required maxLength={255} />
            </label>
          ))}
        </div>
        <button className="primary-action" type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
      </form>}
      {error && <p role="alert" className="auth-error">{error}</p>}
      <p className="auth-footer"><Link href="/dashboard/userdetails">Back to users</Link></p>
    </section>
  );
}
