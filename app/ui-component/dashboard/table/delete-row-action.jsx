"use client";

import { useRef, useState } from "react";
import { MdDeleteOutline } from "react-icons/md";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import apiFetch from "@/app/urlConfig/apiFetch";
import BASE_URL from "@/app/urlConfig/urlConfig";

const updatePaths = {
  application: "ApplicationForm/UpdateApplicationForm",
  agent: "Agent/UpdateAgents",
  category: "MenuCategory/UpdateMenuCategory",
  "customer lead": "Lead/UpdateLead",
  subcategory: "MenuSubCategory/UpdateSubCategory",
};

async function deleteRecord(entity, id) {
  if (entity === "user") {
    return apiFetch(`${BASE_URL}/User/${encodeURIComponent(id)}`, { method: "DELETE" });
  }
  if (entity === "property") {
    return apiFetch(`${BASE_URL}/Product/DeleteProduct?id=${encodeURIComponent(id)}`, { method: "POST" });
  }
  return apiFetch(`${BASE_URL}/${updatePaths[entity]}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, deleted: true }),
  });
}

export default function DeleteRowAction({ entity, id, name, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const label = `Delete ${entity}`;

  async function confirm() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await deleteRecord(entity, id);
      if (response.status === 401) throw new Error("Your session has expired. Sign in and try again.");
      if (response.status === 403) throw new Error("You do not have permission to delete this record.");
      if (!response.ok) throw new Error(`Could not delete this ${entity}. Try again.`);
      const result = await response.json();
      if (result.status === false) throw new Error(`Could not delete this ${entity}. Try again.`);
      toast.success(`${entity[0].toUpperCase()}${entity.slice(1)} deleted.`);
      setOpen(false);
      onDeleted(id);
    } catch (failure) {
      setError(failure.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="admin-table-action admin-table-delete"
        aria-label={name ? `${label}: ${name}` : label} title={label}
        onClick={() => { setError(""); setOpen(true); }}>
        <MdDeleteOutline aria-hidden="true" />
      </button>
      {open && <ConfirmationDialog
        open title={`${label}?`} subject={name} label={label} action="delete"
        description={entity === "user" ? "This account will be deleted and will lose access." : `This ${entity} will be removed from the list.`}
        busy={busy} error={error} onCancel={() => setOpen(false)} onConfirm={confirm}
      />}
    </>
  );
}
