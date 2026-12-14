"use client";
import { RichTextEditor, RichText } from "@/app/ui-component/dashboard/rich-text";
import ProfilePhotoPicker from "@/app/ui-component/dashboard/profile-photo-picker";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import { RecordFacts, RecordHeading, RecordPhoto, RecordSection, RecordStatus } from "@/app/ui-component/dashboard/record-details";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Breadcrumb,
  BreadcrumbItem,
} from "flowbite-react";
import { toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import BASE_URL from "../../../../urlConfig/urlConfig";
import Link from "next/link";

const UpdateAgent = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [record, setRecord] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const formData = draft ?? record;
  const isEditable = draft !== null;

  const fetchData = useCallback(async (signal) => {
    setLoadError("");
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents?id=${encodeURIComponent(id)}`, { signal });
      if (!response.ok) throw new Error(await getApiError(response, "Unable to load agent details."));
      const data = await response.json();
      if (!data?.id) throw new Error("The server did not return agent details.");
      if (!signal?.aborted) setRecord(data);
    } catch (error) {
      if (!signal?.aborted) setLoadError(error.message);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const handleInputChange = ({ target: { name, value } }) => {
    setDraft((previous) => ({ ...previous, [name]: value }));
  };

  const handleToggleChange = () => {
    setDraft((previous) => ({ ...previous, status: !previous.status }));
  };

  const handleDelete = async () => {
    setIsModalOpen(false);
    setSaving(true);
    setSaveError("");
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, deleted: true }),
      });
      if (!response.ok) throw new Error(await getApiError(response, "The agent could not be deleted."));
      toast.success("Agent deleted.");
      router.push("/dashboard/agent/agentList");
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    setIsUpdateModalOpen(false);
    setSaveError("");
    const body = new FormData();
    body.set("id", id);
    for (const [name, value] of Object.entries(draft)) {
      if (value != null && value !== record[name]) body.set(name, value);
    }
    setSaving(true);
    try {
      const response = await apiFetch(`${BASE_URL}/Agent/UpdateAgents`, { method: "POST", body });
      if (!response.ok) throw new Error(await getApiError(response, "The agent could not be saved."));
      const result = await response.json();
      setDraft(null);
      toast.success("Agent updated.");
      if (result.data?.id) {
        setRecord({ ...result.data, canDelete: record.canDelete });
      } else {
        setRecord(null);
        await fetchData();
      }
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleEditMode = () => {
    setSaveError("");
    setDraft(isEditable ? null : { ...record });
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
      {!formData ? (
        <div className="content-surface mt-4 p-5">
          {loadError ? <>
            <p role="alert">{loadError}</p>
            <Button className="mt-3" onClick={() => fetchData()}>Retry</Button>
          </> : <p role="status">Loading agent details…</p>}
        </div>
      ) : (
      <div className="content-surface overflow-hidden mt-4 pb-4">
        <RecordHeading title={formData.agentName || "Agent details"} subtitle={formData.designation}
          media={<RecordPhoto portrait path={formData.agentImgPath} />}>
          {isEditable ? (
            <Button onClick={toggleEditMode} disabled={saving} color="light">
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
                        {name === "skill" || name === "description"
                          ? <RichTextEditor id={name} name={name} label={label} value={formData[name]} onChange={handleInputChange} />
                          : <>
                            <label htmlFor={name}>{label}</label>
                            <input id={name} name={name} value={formData[name] ?? ""} onChange={handleInputChange}
                              required={name === "agentCode" || name === "agentName"} />
                          </>}
                      </div>
                    ))}
                  </div>
                </RecordSection>
              ))}
              <RecordSection title="Profile photo and availability">
                <div className="record-field-grid">
                  <ProfilePhotoPicker file={formData.imgfile}
                    onChange={(imgfile) => setDraft((previous) => ({ ...previous, imgfile }))} />
                  <div className="record-field">
                    <span className="record-field-label">Availability</span>
                    <StatusSwitch label="Agent availability" checked={formData.status} onChange={handleToggleChange} />
                  </div>
                </div>
              </RecordSection>
            </div>
            {saveError && <p className="px-6 text-red-700" role="alert">{saveError}</p>}
            <div className="record-action-row">
              <Button type="submit" disabled={saving}><HiSave aria-hidden="true" />&nbsp; Save changes</Button>
              {record.canDelete !== false && <Button type="button" color="failure" disabled={saving} onClick={() => setIsModalOpen(true)}>
                <HiOutlineXCircle aria-hidden="true" />&nbsp; Delete agent
              </Button>}
            </div>
          </form>
        ) : (
          <div className="record-sections">
            <RecordSection title="Profile">
              <RecordFacts items={[
                ["Agent code", formData.agentCode], ["Designation", formData.designation],
                ["Experience", formData.experience], ["Availability", <RecordStatus key="availability" active={formData.status} />],
                ["Skills", formData.skill && <RichText value={formData.skill} />], ["Description", formData.description && <RichText value={formData.description} />],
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
      )}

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
        onConfirm={handleSubmit}
      />

    </div>
  );
};

export default UpdateAgent;
