"use client";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import { RecordFacts, RecordHeading, RecordPhoto, RecordSection, RecordStatus } from "@/app/ui-component/dashboard/record-details";
import apiFetch from "@/app/urlConfig/apiFetch";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Breadcrumb,
  BreadcrumbItem,
  FileInput,
} from "flowbite-react";
import { toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import BASE_URL from "../../../../urlConfig/urlConfig";
import Link from "next/link";

const UpdateAgent = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [formData, setFormData] = useState({
    id,
    agentCode: "",
    agentName: "",
    designation: "",
    address: "",
    experience: "",
    skill: "",
    email: "",
    contact: "",
    description: "",
    fbLink: "",
    websiteLink: "",
    linkedInLink: "",
    status: true,
    deleted: false,
    agentImgPath: "",
  });
  const [isEditable, setIsEditable] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents?id=${id}`);
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setFormData({
          ...data,
        });
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file" && files[0]) {
      setFormData((prevData) => ({
        ...prevData,
        [name]: files[0],
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleToggleChange = () => {
    setFormData((prevState) => ({
      ...prevState,
      status: !prevState.status,
    }));
  };

  const validateForm = () => {
    const requiredFields = [
      "agentCode",
      "agentName",
      "designation",
      "address",
      "experience",
      "skill",
      "email",
      "contact",
      "description",
      "fbLink",
      "websiteLink",
      "linkedInLink",
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        return false;
      }
    }
    return true;
  };

  const handleDelete = async (event) => {
    const updatedFormData = { ...formData, deleted: true };
    setFormData(updatedFormData);
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedFormData),
      });

      if (response.ok) {
        toast.success("Successfully Deleted", {

          autoClose: 3000,
        });
        router.push("/dashboard/agent/agentList");
      } else {
        toast.warning("Validation Error");
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
        throw new Error(errorMessage);
      }
    } catch (error) {
      toast.error("Server Error");
    }
  };

  const handleSubmit = async (updatedFormData = formData) => {
    if (!validateForm()) {
      toast.warning("Please fill all required fields");
      return;
    }
    const formDataToSend = new FormData();
    Object.entries(updatedFormData).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents`, {
        method: "POST",
        body: formDataToSend,
      });

      if (response.ok) {
        toast.success("Successfully Uploaded", {

          autoClose: 3000,
        });
        setIsEditable(false);
        fetchData();
      } else {
        toast.warning("Validation Error");
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
        throw new Error(errorMessage);
      }
    } catch (error) {
      toast.error("Server Error");
    }
  };

  const toggleEditMode = () => {
    if (isEditable) fetchData();
    setIsEditable(!isEditable);
  };

  return (
    <div>
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-50 px-5 py-3  rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Link href="/dashboard/agent">Add Agent</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Link href="/dashboard/agent/agentList">Agent List</Link>
        </Breadcrumb.Item>
        <BreadcrumbItem>Update Agent</BreadcrumbItem>
      </Breadcrumb>
      {/* <h1 className="text-2xl pt-4 pb-4 text-slate-50 font-extrabold">
                Update Agent Information
            </h1> */}
      <div className="content-surface overflow-hidden mt-4 pb-4">
        <RecordHeading title={formData.agentName || "Agent details"} subtitle={formData.designation}
          media={<RecordPhoto portrait path={formData.agentImgPath} />}>
          {isEditable ? (
            <Button onClick={toggleEditMode} color="light">
              <MdCancel />
              &nbsp; Cancel
            </Button>
          ) : (
            <Button onClick={toggleEditMode}>
              <HiPencilAlt />
              &nbsp; Edit
            </Button>
          )}
        </RecordHeading>
        {isEditable ? (
          <form className="admin-editor record-editor" onSubmit={(event) => { event.preventDefault(); setIsUpdateModalOpen(true); }}>
            <div className="record-editor-stack">
              {[
                ["Profile", [["agentCode", "Agent code"], ["agentName", "Agent name"], ["designation", "Designation"], ["experience", "Experience"], ["skill", "Skills"], ["description", "Description"]]],
                ["Contact and links", [["address", "Address"], ["email", "Email"], ["contact", "Phone"], ["fbLink", "Facebook"], ["websiteLink", "Website"], ["linkedInLink", "LinkedIn"]]],
              ].map(([title, fields]) => (
                <RecordSection key={title} title={title}>
                  <div className="record-field-grid">
                    {fields.map(([name, label]) => (
                      <div key={name} className="record-field">
                        <label htmlFor={name}>{label}</label>
                        {name === "skill" || name === "description"
                          ? <textarea id={name} name={name} value={formData[name] ?? ""} onChange={handleInputChange} />
                          : <input id={name} name={name} value={formData[name] ?? ""} onChange={handleInputChange} />}
                      </div>
                    ))}
                  </div>
                </RecordSection>
              ))}
              <RecordSection title="Profile photo and availability">
                <div className="record-field-grid">
                  <div className="record-field">
                    <label htmlFor="agent-image">Replace profile photo</label>
                    <FileInput id="agent-image" name="imgfile" accept="image/jpeg,image/png" onChange={handleInputChange} />
                  </div>
                  <StatusSwitch label="Agent availability" checked={formData.status} onChange={handleToggleChange} />
                </div>
              </RecordSection>
            </div>
            <div className="record-action-row">
              <Button type="submit"><HiSave aria-hidden="true" />&nbsp; Save changes</Button>
              <Button type="button" color="failure" onClick={() => setIsModalOpen(true)}>
                <HiOutlineXCircle aria-hidden="true" />&nbsp; Delete agent
              </Button>
            </div>
          </form>
        ) : (
          <div className="record-sections">
            <RecordSection title="Profile">
              <RecordFacts items={[
                ["Agent code", formData.agentCode], ["Designation", formData.designation],
                ["Experience", formData.experience], ["Availability", <RecordStatus key="availability" active={formData.status} />],
                ["Skills", formData.skill], ["Description", formData.description],
              ]} />
            </RecordSection>
            <RecordSection title="Contact and links">
              <RecordFacts items={[
                ["Address", formData.address], ["Email", formData.email], ["Phone", formData.contact],
                ["Facebook", formData.fbLink], ["Website", formData.websiteLink], ["LinkedIn", formData.linkedInLink],
              ]} />
            </RecordSection>
          </div>
        )}
      </div>

      <ConfirmationDialog
        open={isModalOpen}
        title="Delete agent?"
        description="This agent will be removed from the list."
        label="Delete agent"
        action="delete"
        onCancel={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
      />

      <ConfirmationDialog
        open={isUpdateModalOpen}
        title="Save changes?"
        description="Apply these changes to the agent?"
        label="Save changes"
        onCancel={() => setIsUpdateModalOpen(false)}
        onConfirm={() => { setIsUpdateModalOpen(false); handleSubmit(); }}
      />

    </div>
  );
};

export default UpdateAgent;
