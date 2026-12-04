"use client";

import { MdDeleteOutline, MdOutlineCheckCircle, MdOutlineVisibility, MdOutlineVisibilityOff } from "react-icons/md";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";

const actionDetails = {
  activate: { title: "Activate slide?", label: "Activate slide", description: "This slide will be visible in the carousel.", icon: MdOutlineVisibility },
  deactivate: { title: "Deactivate slide?", label: "Deactivate slide", description: "This slide will be hidden from the carousel. You can reactivate it later.", icon: MdOutlineVisibilityOff },
  delete: { title: "Delete slide?", label: "Delete slide", description: "This slide will be removed from the carousel and the slide library.", icon: MdDeleteOutline },
  save: { title: "Save changes?", label: "Save changes", description: "Your changes to this slide will be saved.", icon: MdOutlineCheckCircle },
};

export default function SlideConfirmation({ action, slideTitle, busy = false, error, onCancel, onConfirm }) {
  if (!action) return null;

  return (
    <ConfirmationDialog open {...actionDetails[action]} action={action}
      subject={slideTitle} busy={busy} error={error} onCancel={onCancel} onConfirm={onConfirm} />
  );
}
