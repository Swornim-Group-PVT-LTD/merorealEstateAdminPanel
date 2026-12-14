"use client";
import { RecordStatus } from "@/app/ui-component/dashboard/record-details";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Label,
  Button,
  TextInput,
  Card,
  Spinner,
  Breadcrumb,
  BreadcrumbItem,
} from "flowbite-react";
import { toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import Link from "next/link";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "@/app/urlConfig/serverUrl";
import Image from "next/image";

const UpdateApplication = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const pathname = useParams();

  // Our data structure is for an application form record.
  // Note: Using emailAddress and contactNumber instead of email and phonenumber.
  const [applicationData, setApplicationData] = useState({});
  const [formData, setFormData] = useState({
    id: id,
    firstName: "",
    middleName: "",
    lastName: "",
    address: "",
    emailAddress: "",
    contactNumber: "",
    description: "",
    status: true,
    deleted: false,
    images: [],
  });
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiFetch(
          `${BASE_URL}/ApplicationForm/UpdateApplicationForm?id=${id}`
        );

        if (response.ok) {
          const data = await response.json();
          console.log("Fetched Data:", data);

          const record = Array.isArray(data) ? data[0] : data;

          const updatedImages = (record.images || []).map((image) => ({
            ...image,
            filePath: image.filePath.replace(/~/g, ""),
          }));

          setApplicationData(record);
          setFormData({
            id: id,
            firstName: record.firstName || "",
            middleName: record.middleName || "",
            lastName: record.lastName || "",
            address: record.address || "",
            emailAddress: record.emailAddress || "",
            contactNumber: record.contactNumber || "",
            description: record.description || "",
            status: record.status === true,
            deleted: record.deleted || false,
            images: updatedImages,
          });
        } else {
          console.error("Failed to fetch data");
          toast.error("Failed to fetch data");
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleChange = () => {
    setFormData((prev) => ({ ...prev, status: !prev.status }));
  };

  const handleDelete = async () => {
    const updatedData = { ...formData, deleted: true };

    setFormData(updatedData);
    try {
      const response = await apiFetch(
        `${BASE_URL}/ApplicationForm/UpdateApplicationForm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedData),
        }
      );

      if (response.ok) {
        toast.success("Successfully Deleted");
        router.push("/dashboard/application");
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
      const response = await apiFetch(
        `${BASE_URL}/ApplicationForm/UpdateApplicationForm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      if (response.ok) {
        toast.success("Application updated.");
        setApplicationData((current) => ({ ...current, ...formData }));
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
    setIsEditable((prev) => !prev);
  };

  const handleDownload = (filePath, fileName) => {
    const link = document.createElement("a");
    link.href = `${SERVER_URL}${filePath}`; // URL for the file
    link.download = fileName || "file"; // Fallback filename
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
              <Link href="/dashboard/application">Application</Link>
            </Breadcrumb.Item>
            <BreadcrumbItem>Update Application</BreadcrumbItem>
          </Breadcrumb>

          <div className="content-surface overflow-hidden mt-4">
            <div className="flex justify-between mr-4 ml-4 mb-4 mt-4">
              <h2 className="text-xl font-bold">Application Details</h2>
              {!isEditable && (
                <Button onClick={toggleEditMode}>
                  <HiPencilAlt />
                  &nbsp; Edit
                </Button>
              )}
            </div>

            {isEditable ? (
              <form className="admin-editor">
                <div className="space-y-12">
                  <div className="border-b border-gray-900/10 pb-12">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>First Name </Label>
                          <TextInput
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Middle Name</Label>
                          <TextInput
                            name="middleName"
                            value={formData.middleName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Last Name</Label>
                          <TextInput
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Address</Label>
                          <TextInput
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Phone Number</Label>
                          <TextInput
                            name="contactNumber"
                            value={formData.contactNumber}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Email Address</Label>
                          <TextInput
                            name="emailAddress"
                            value={formData.emailAddress}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-6">
                        <div className="mt-2">
                          <Label>Description</Label>
                          <TextInput
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Status</Label>
                          <StatusSwitch
                            checked={formData.status}
                            label="Application status"
                            followUp onLabel="Pending" offLabel="Called"
                            onChange={handleToggleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between mt-4">
                  <Button onClick={handleSubmit}>
                    <HiSave />
                    &nbsp; Save
                  </Button>
                  <Button
                    onClick={() => setIsUpdateModalOpen(true)}
                    color="failure"
                  >
                    <HiOutlineXCircle />
                    &nbsp; Delete
                  </Button>
                </div>
              </form>
            ) : (
              <Card className="bg-slate-50">
                <div className="mr-4 ml-4 mb-4 mt-4">
                  <dl className="divide-y divide-gray-200">
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500"></dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.firstName}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Middle Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.middleName}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Last Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.lastName}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Address
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.address}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Phone Number
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.contactNumber}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Email Address
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.emailAddress}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Description
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {applicationData.description}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Status
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        <RecordStatus active={applicationData.status} followUp onLabel="Pending" offLabel="Called" />
                      </dd>
                    </div>

                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Attachments
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {formData.images.length > 0 ? (
                          <ul>
                            {formData.images.map((file) => (
                              <li key={file.imageId} className="mb-2">
                                <button
                                  onClick={() =>
                                    handleDownload(file.filePath, file.name)
                                  }
                                  className="text-blue-600 hover:underline"
                                >
                                  View File
                                </button>
                                <Image
                                  src={`${SERVER_URL}${file.filePath}`}
                                  alt={file.name}
                                  width={200}
                                  height={500}
                                  priority
                                />
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span>No attachments available</span>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={isUpdateModalOpen}
        title="Delete application?"
        description="This application will be removed from the list."
        label="Delete application"
        action="delete"
        onCancel={() => setIsUpdateModalOpen(false)}
        onConfirm={handleDelete}
      />

    </div>
  );
};

export default UpdateApplication;
