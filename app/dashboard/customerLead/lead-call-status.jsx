import { HiOutlinePhone } from "react-icons/hi";

export const callStatuses = {
  called: { label: "Called", color: "bg-emerald-100 text-emerald-900" },
  pending: { label: "Pending", color: "bg-orange-100 text-orange-900" },
  not_called: { label: "Not called", color: "bg-red-100 text-red-900" },
};

export function getCallStatus(lead) {
  return lead.callStatus ?? (lead.status === false ? "called" : "pending");
}

export default function LeadCallStatus({ status }) {
  const { label, color } = callStatuses[status] ?? callStatuses.pending;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold ${color}`}>
      <HiOutlinePhone className="shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
