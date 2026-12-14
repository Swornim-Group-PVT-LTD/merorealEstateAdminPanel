"use client";
import LeadCallStatus, { callStatuses, getCallStatus } from "../../lead-call-status";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import { RecordFacts, RecordHeading, RecordSection } from "@/app/ui-component/dashboard/record-details";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Spinner,
  Breadcrumb,
  BreadcrumbItem,
} from "flowbite-react";
import { toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import BASE_URL from "../../../../urlConfig/urlConfig";
import Link from "next/link";

const UpdateCustomerLead = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [customerLeadUpdate, setCustomerLeadUpdate] = useState({});
  const [formData, setFormData] = useState({
    id: id,
    firstName: "",
    lastName: "",
    address: "",
    phonenumber: "",
    email: "",
    property: "",
    category: "",
    agent: "",
    callStatus: "pending",
    deleted: false,
    queryMessage: "",
  });
  const [isEditable, setIsEditable] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead?id=${id}`);
        if (response.ok) {
          const data = await response.json();
          setCustomerLeadUpdate(data);
          setFormData({ ...data, callStatus: getCallStatus(data) });
        } else {
          console.error("Failed to fetch data");
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Failed to fetch data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleDelete = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: formData.id, deleted: true }),
      });

      if (response.ok) {
        toast.success("Successfully Deleted");
        router.push("/dashboard/customerLead");
      } else {
        toast.error(await getApiError(response, "The changes could not be saved."));
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Server Error");
    }
  };

  const handleSubmit = async () => {
    if (savingStatus) return;
    setSavingStatus(true);
    const status = formData.callStatus === "pending";
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: formData.id, status }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data?.status !== status) {
          toast.error("The server could not confirm the new call status.");
          return;
        }
        toast.success("Lead status updated.");
        setCustomerLeadUpdate(result.data);
        setIsEditable(false);
      } else {
        toast.error(await getApiError(response, "The changes could not be saved."));
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Unable to save the lead status. Try again.");
    } finally {
      setSavingStatus(false);
    }
  };

  const toggleEditMode = () => {
    if (isEditable) setFormData({ ...customerLeadUpdate, callStatus: getCallStatus(customerLeadUpdate) });
    setIsEditable(!isEditable);
  };

  return (
    <div>
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div>
          <Breadcrumb
            aria-label="Breadcrumb navigation"
            className="bg-slate-50 px-5 py-3 rounded-md mt-4"
          >
            <Breadcrumb.Item icon={HiHome}>
              <Link href="/dashboard">Dashboard</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Link href="/dashboard/customerLead">Customer Lead</Link>
            </Breadcrumb.Item>
            <BreadcrumbItem>Update Customer Lead</BreadcrumbItem>
          </Breadcrumb>

          <div className="content-surface overflow-hidden mt-4">
            <RecordHeading title={[formData.firstName, formData.lastName].filter(Boolean).join(" ") || "Customer lead"}
              subtitle={formData.property}>
              <Button onClick={toggleEditMode} disabled={savingStatus} color={isEditable ? "light" : undefined}>
                {isEditable ? "Cancel" : <><HiPencilAlt aria-hidden="true" />&nbsp; Edit status</>}
              </Button>
            </RecordHeading>

            {isEditable ? (
              <form className="admin-editor record-editor" onSubmit={(event) => { event.preventDefault(); handleSubmit(); }}>
                <RecordSection title="Follow-up status">
                  <div className="record-field max-w-xs">
                    <label htmlFor="lead-call-status">Lead status</label>
                    <select id="lead-call-status" disabled={savingStatus} value={formData.callStatus}
                      onChange={(event) => setFormData({ ...formData, callStatus: event.target.value })}>
                      {Object.entries(callStatuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </div>
                </RecordSection>
                <div className="record-action-row">
                  <Button type="submit" disabled={savingStatus}><HiSave aria-hidden="true" />&nbsp; Save status</Button>
                  <Button type="button" color="failure" disabled={savingStatus} onClick={() => setIsUpdateModalOpen(true)}>
                    <HiOutlineXCircle aria-hidden="true" />&nbsp; Delete lead
                  </Button>
                </div>
              </form>
            ) : (
              <div className="record-sections">
                <RecordSection title="Contact information">
                  <RecordFacts items={[
                    ["Address", customerLeadUpdate.address], ["Phone", customerLeadUpdate.phonenumber], ["Email", customerLeadUpdate.email],
                  ]} />
                </RecordSection>
                <RecordSection title="Property inquiry">
                  <RecordFacts items={[
                    ["Property", customerLeadUpdate.property], ["Category", customerLeadUpdate.category],
                    ["Agent", customerLeadUpdate.agent],
                    ["Follow-up status", <LeadCallStatus key="follow-up" status={getCallStatus(customerLeadUpdate)} />],
                    ["Message", customerLeadUpdate.queryMessgae || customerLeadUpdate.queryMessage],
                  ]} />
                </RecordSection>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={isUpdateModalOpen}
        title="Delete customer lead?"
        description="This customer lead will be removed from the list."
        label="Delete customer lead"
        action="delete"
        onCancel={() => setIsUpdateModalOpen(false)}
        onConfirm={handleDelete}
      />

    </div>
  );
};

export default UpdateCustomerLead;
