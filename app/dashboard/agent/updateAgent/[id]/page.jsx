"use client";
import apiFetch from "@/app/urlConfig/apiFetch";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  ToggleSwitch,
  Modal,
  TextInput,
  Card,
  Breadcrumb,
  BreadcrumbItem,
  FileInput,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
import Link from "next/link";

const UpdateAgent = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [agentUpdate, setAgentUpdate] = useState({});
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
        setAgentUpdate({
          ...data,
          agentImgPath: data.agentImgPath.replace("~", ""),
        });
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
    setAgentUpdate((prevState) => ({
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
          position: "top-left",
          autoClose: 3000,
        });
        router.push("/dashboard/carouselimage");
      } else {
        toast.warning("Validation Error", {
          position: "top-left",
        });
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
        throw new Error(errorMessage);
      }
    } catch (error) {
      toast.error("Server Error", {
        position: "top-left",
      });
    }
  };

  const handleSubmit = async (updatedFormData = formData) => {
    if (!validateForm()) {
      toast.warning("Please fill all required fields", {
        position: "top-left",
      });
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
          position: "top-left",
          autoClose: 3000,
        });
        setIsEditable(false);
        // fetchData();
      } else {
        toast.warning("Validation Error", {
          position: "top-left",
        });
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
        throw new Error(errorMessage);
      }
    } catch (error) {
      toast.error("Server Error", {
        position: "top-left",
      });
    }
  };

  const toggleEditMode = () => {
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
        <div className="flex justify-between  mr-4 ml-4 mb-4 mt-4">
          <h2 className="text-xl font-bold">Agent Details</h2>
          {isEditable ? (
            <Button onClick={toggleEditMode} color="failure">
              <MdCancel />
              &nbsp; Cancel
            </Button>
          ) : (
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
                      <Label>Agent Code</Label>
                      <TextInput
                        name="agentCode"
                        value={formData.agentCode}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Agent Name</Label>
                      <TextInput
                        name="agentName"
                        value={formData.agentName}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Designation</Label>
                      <TextInput
                        name="designation"
                        value={formData.designation}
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
                      <Label>Experience</Label>
                      <TextInput
                        name="experience"
                        value={formData.experience}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Skill</Label>
                      <TextInput
                        name="skill"
                        value={formData.skill}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Email</Label>
                      <TextInput
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Contact</Label>
                      <TextInput
                        name="contact"
                        value={formData.contact}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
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
                      <Label>Facebook Link</Label>
                      <TextInput
                        name="fbLink"
                        value={formData.fbLink}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Website Link</Label>
                      <TextInput
                        name="websiteLink"
                        value={formData.websiteLink}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>LinkedIn Link</Label>
                      <TextInput
                        name="linkedInLink"
                        value={formData.linkedInLink}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <Label>Image</Label>
                      <FileInput name="imgfile" onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mt-2">
                      <ToggleSwitch
                        label="Status"
                        checked={formData.status}
                        onChange={handleToggleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-between mt-4">
                <Button
                  type="button"
                  onClick={() => setIsUpdateModalOpen(true)}
                  className="rounded-md bg-cyan-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 mr-2"
                >
                  <HiSave />
                  &nbsp; Update
                </Button>
                <Button
                  type="button"
                  color="failure"
                  onClick={() => setIsDeleteModalOpen(true)}
                >
                  <HiOutlineXCircle />
                  &nbsp; Delete
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <Card className="mr-4 ml-4 pt-4 pb-4">
            <dl className="divide-y divide-gray-100">
              {formData.agentImgPath && (
                <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                  <dt className="text-sm font-medium leading-6 text-gray-900">
                    Image
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                    <Image
                      src={`${SERVER_URL}${agentUpdate.agentImgPath}`}
                      alt="Agent Image"
                      width={150}
                      height={150}
                    />
                  </dd>
                </div>
              )}
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Agent Code
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.agentCode}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Agent Name
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.agentName}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Designation
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.designation}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Address
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.address}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Experience
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.experience}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Skill
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.skill}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Email
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.email}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Contact
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.contact}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Description
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.description}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Facebook Link
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.fbLink}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Website Link
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.websiteLink}
                </dd>
              </div>
              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  LinkedIn Link
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  {formData.linkedInLink}
                </dd>
              </div>

              <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                <dt className="text-sm font-medium leading-6 text-gray-900">
                  Status
                </dt>
                <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                  <ToggleSwitch
                    checked={formData.status}
                    label="Status"
                    disabled
                  />
                </dd>
              </div>
            </dl>
          </Card>
        )}
      </div>

      <Modal show={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <Modal.Header>Confirm Delete</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this agent?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
          <Button color="red" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
      >
        <Modal.Header>Update Confirmation</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to update?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            onClick={() => {
              setIsUpdateModalOpen(false);
              handleSubmit();
            }}
          >
            Yes
          </Button>
          <Button
            className="bg-red-700 text-gray-100"
            onClick={() => setIsUpdateModalOpen(false)}
          >
           Cancel
          </Button>
        </Modal.Footer>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default UpdateAgent;
