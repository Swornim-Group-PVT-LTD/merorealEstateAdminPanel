"use client";
import apiFetch from "@/app/urlConfig/apiFetch";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  ToggleSwitch,
  Modal,
  TextInput,
  Card,
  Spinner,
  Breadcrumb,
  BreadcrumbItem,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiPencilAlt, HiHome } from "react-icons/hi";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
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
  const [isModalOpen, setIsModalOpen] = useState(false);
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
        toast.error("Failed to fetch data", { position: "top-left" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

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
        toast.success("Successfully Deleted", { position: "top-left" });
        router.push("/dashboard/customerLead");
      } else {
        toast.warning("Validation Error", { position: "top-left" });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Server Error", { position: "top-left" });
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Lead/UpdateLead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Successfully Updated", { position: "top-left" });
      } else {
        toast.warning("Validation Error", { position: "top-left" });
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Server Error", { position: "top-left" });
    }
  };

  const toggleEditMode = () => {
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
            <div className="flex justify-between mr-4 ml-4 mb-4 mt-4">
              <h2 className="text-xl font-bold">Customer Lead Details</h2>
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
                          <Label>First Name</Label>
                          <TextInput
                            name="firstName"
                            value={formData.firstName}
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
                            name="phonenumber"
                            value={formData.phonenumber}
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
                          <Label>Property</Label>
                          <TextInput
                            name="property"
                            value={formData.property}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Category</Label>
                          <TextInput
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Agent</Label>
                          <TextInput
                            name="agent"
                            value={formData.agent}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Query Message</Label>
                          <TextInput
                            name="queryMessage"
                            value={formData.queryMessage}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Status</Label>
                          <ToggleSwitch
                            checked={formData.status}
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
                      <dt className="text-sm font-medium text-gray-500">
                        First Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.firstName}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Last Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.lastName}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Address
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.address}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Phone Number
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.phonenumber}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Email
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.email}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Property
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.property}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Category
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.category}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Agent
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.agent}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Query Message
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.queryMessage}
                      </dd>
                    </div>
                    <div className="py-4">
                      <dt className="text-sm font-medium text-gray-500">
                        Status
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {customerLeadUpdate.status ? "Active" : "Inactive"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      <Modal
        show={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
      >
        <Modal.Header>Delete Customer Lead</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this customer lead?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleDelete} color="failure">
            Yes, Delete
          </Button>
          <Button onClick={() => setIsUpdateModalOpen(false)}>Cancel</Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer />
    </div>
  );
};

export default UpdateCustomerLead;
