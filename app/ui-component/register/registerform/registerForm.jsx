"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MdOutlineApartment } from "react-icons/md";
import apiFetch from "@/app/urlConfig/apiFetch";
import BASE_URL from "../../../urlConfig/urlConfig";

const fields = [
  ["FirstName", "First name", "text", "given-name", true],
  ["LastName", "Last name", "text", "family-name", true],
  ["Email", "Email address", "email", "email", true],
  ["UserName", "Username", "text", "username", true],
  ["Password", "Password", "password", "new-password", true],
  ["ConfirmPassword", "Confirm password", "password", "new-password", true],
  ["Address", "Address", "text", "street-address", true],
  ["ContactNo", "Phone number", "tel", "tel", true],
  ["Occupation", "Occupation", "text", "organization-title", true],
  ["Post", "Post", "text", true],
];

export default function RegisterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;

    const data = new FormData(event.currentTarget);
    if (data.get("Password") !== data.get("ConfirmPassword")) {
      setError("The passwords do not match.");
      return;
    }

    for (const [name, value] of Object.entries({
      RegRoles: "User",
      can_view_all_data: false,
      can_view_all_department: false,
      IsActive: true,
      Approved: true,
    })) {
      data.set(name, String(value));
    }
    if (!data.get("ProfileImg")?.size) data.delete("ProfileImg");

    setPending(true);
    setError("");
    try {
      const response = await apiFetch(`${BASE_URL}/Account`, { method: "POST", body: data });
      if (response.ok) {
        router.replace("/dashboard/userdetails");
      } else if (response.status === 401) {
        setError("Your session has expired. Sign out and sign in again.");
      } else if (response.status === 403) {
        setError("Only administrators can create accounts.");
      } else if (response.status === 422) {
        const { message } = await response.json();
        setError(message || "Check the required account details.");
      } else {
        setError("Account creation failed. Try again.");
      }
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card auth-card-wide" aria-labelledby="register-heading">
        <div className="auth-brand"><span className="brand-mark"><MdOutlineApartment aria-hidden="true" /></span> Mero Real Estate</div>
        <h1 id="register-heading">Create an account</h1>
        <p className="auth-description">Enter the details for the new user.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="register-fields">
            {fields.map(([name, label, type, autoComplete, required]) => (
              <label key={name}>{label}
                <input name={name} type={type} autoComplete={autoComplete} required={required} />
              </label>
            ))}
            <label>Profile photo<input name="ProfileImg" type="file" accept="image/jpeg,image/png" /></label>
          </div>
          {error && <p role="alert" className="auth-error">{error}</p>}
          <button className="primary-action" type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="auth-footer"><Link href="/dashboard/userdetails">Back to users</Link></p>
      </section>
    </main>
  );
}
