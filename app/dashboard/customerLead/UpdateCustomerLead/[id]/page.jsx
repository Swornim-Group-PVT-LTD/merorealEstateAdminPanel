"use client";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import { RecordFacts, RecordHeading, RecordSection, RecordStatus } from "@/app/ui-component/dashboard/record-details";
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
    status: true,
    deleted: false,
    queryMessage: "",
  });
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead?id=${id}`);
        if (response.ok) {
          const data = await response.json();
          console.log("here i am", data);
          setCustomerLeadUpdate(data);
          setFormData(data);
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

  const handleToggleChange = () => {
    setFormData({ ...formData, status: !formData.status });
  };

  const handleDelete = async () => {
    const updatedFormData = { ...formData, deleted: true };
    setFormData(updatedFormData);
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedFormData),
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
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: formData.id, status: formData.status }),
      });

      if (response.ok) {
        toast.success("Lead status updated.");
        setCustomerLeadUpdate((current) => ({ ...current, status: formData.status }));
        setIsEditable(false);
      } else {
        toast.error(await getApiError(response, "The changes could not be saved."));
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Server Error");
    }
  };

  const toggleEditMode = () => {
    if (isEditable) setFormData(customerLeadUpdate);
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
              <Button onClick={toggleEditMode} color={isEditable ? "light" : undefined}>
                {isEditable ? "Cancel" : <><HiPencilAlt aria-hidden="true" />&nbsp; Edit status</>}
              </Button>
            </RecordHeading>

            {isEditable ? (
              <form className="admin-editor record-editor" onSubmit={(event) => { event.preventDefault(); handleSubmit(); }}>
                <RecordSection title="Follow-up status">
                  <StatusSwitch checked={formData.status} label="Lead status" followUp onLabel="Pending" offLabel="Called" onChange={handleToggleChange} />
                </RecordSection>
                <div className="record-action-row">
                  <Button type="submit"><HiSave aria-hidden="true" />&nbsp; Save status</Button>
                  <Button type="button" color="failure" onClick={() => setIsUpdateModalOpen(true)}>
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
                    ["Follow-up status", <RecordStatus key="follow-up" active={customerLeadUpdate.status} followUp onLabel="Pending" offLabel="Called" />],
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
