"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  TextInput,
  ToggleSwitch,
  Modal,
  FileInput,
  Breadcrumb,
  Card,
} from "flowbite-react";
import { HiHome, HiPencilAlt } from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
import Image from "next/image";
import Link from "next/link";

const UpdateCategory = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [updateCategory, setUpdateCategory] = useState({});
  const [formData, setFormData] = useState({
    id,
    categoryCode: "",
    categoryName: "",
    status: true,
    deleted: false,
    imagePath: "",
    ThumbnailImgFile: null,
  });
  const [editMode, setEditMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/MenuCategory/UpdateMenuCategory?id=${id}`
      );
      if (response.ok) {
        const data = await response.json();
        setUpdateCategory(data);
        setFormData({
          id: data.id,
          categoryCode: data.categoryCode,
          categoryName: data.categoryTitle,
          status: data.status,
          deleted: data.deleted,
          imagePath: data.thumbnailImagePath.replace("~", ""),
          ThumbnailImgFile: null,
        });
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchData();
  }, [id, fetchData]);

  const handleInputChange = (event) => {
    const { name, value, type, files } = event.target;
    if (type === "file") {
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
    setFormData((prevData) => ({
      ...prevData,
      status: !prevData.status,
    }));
  };

  const handleFormSubmit = async (
    url,
    successMessage,
    updatedFormData = formData
  ) => {
    const formDataToSend = new FormData();
    Object.entries(updatedFormData).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formDataToSend,
      });

      if (response.ok) {
        const message = await response.text();
        toast.success(successMessage, {
          position: "top-left",
          autoClose: 3000,
        });
        fetchData();
        return message;
      } else {
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
        toast.warning("Validation Error", { position: "top-left" });
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error("Server Error:", error);
      toast.error("Server Error", { position: "top-left" });
    }
  };

  const handleDelete = async () => {
    const updatedFormData = { ...formData, deleted: true };
    await handleFormSubmit(
      `${BASE_URL}/MenuCategory/UpdateMenuCategory`,
      "Successfully Deleted",
      updatedFormData
    );
    router.push("/dashboard/category");
  };

  const handleSubmit = (event) => {
    // event.preventDefault();
    handleFormSubmit(
      `${BASE_URL}/MenuCategory/UpdateMenuCategory`,
      "Successfully Updated"
    );
    setEditMode(false);
  };

  const toggleEdit = () => {
    setEditMode(!editMode);
  };

  return (
    <div>
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-50 px-5 py-3 rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Link href="/dashboard/category">Add Product Category</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Update Product Category</Breadcrumb.Item>
      </Breadcrumb>
      <div className="content-surface overflow-hidden mt-4">
        <div className="flex justify-between mr-4 ml-4 mb-4 mt-4">
          <h2 className="text-xl font-bold">Update Category</h2>
          {editMode ? (
            <Button onClick={toggleEdit} color="failure">
              <MdCancel />
              &nbsp; Cancel
            </Button>
          ) : (
            <Button onClick={toggleEdit}>
              <HiPencilAlt />
              &nbsp; Edit
            </Button>
          )}
        </div>

        {editMode ? (
          <form className="mr-4 ml-4 pb-4" onSubmit={handleSubmit}>
            <div>
              <Label>Category Image Preview</Label>

              <div className="mr-5 ml-4 mt-5">
                {formData.imagePath && (
                  <Image
                    src={`${SERVER_URL}${formData.imagePath}`}
                    alt={formData.imagePath}
                    width={300}
                    height={300}
                  />
                )}
              </div>
            </div>

            <h1 className="mr-4 pt-4 pb-4">
              Category: {updateCategory.categoryTitle}
            </h1>
            <div className="flex flex-col gap-y-8">
              {["categoryCode", "categoryName"].map((field) => (
                <div className="mb-2" key={field}>
                  <Label className="mr-2">
                    {field.replace("category", "Category ")}
                  </Label>
                  <TextInput
                    type="text"
                    name={field}
                    id={field}
                    autoComplete={field}
                    value={formData[field]}
                    onChange={handleInputChange}
                  />
                </div>
              ))}

              <div>
                <Label className="mr-2">Active/Inactive Category:</Label>
                <ToggleSwitch
                  checked={formData.status}
                  onChange={handleToggleChange}
                />
              </div>
            </div>
            <div className="mt-8">
              <Label>Update Category Image</Label>
              <FileInput
                name="ThumbnailImgFile"
                id="ThumbnailImgFile"
                autoComplete="ThumbnailImgFile"
                accept="image/*"
                onChange={handleInputChange}
              />
            </div>
            <div className="flex justify-between mt-8">
              <Button
                type="button"
                onClick={() => setIsUpdateModalOpen(true)}
                className="rounded-md bg-cyan-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 mr-2"
              >
                Update
              </Button>
              <Button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500"
              >
                Delete
              </Button>
            </div>
          </form>
        ) : (
          <Card className="max-auto container">
            <h1 className="text-2xl text-cyan-600">
              <b>Category image</b>
            </h1>

            <div className="mr-5 ml-4 mt-5">
              {formData.imagePath && (
                <Image
                  src={`${SERVER_URL}${formData.imagePath}`}
                  alt={formData.imagePath}
                  width={300}
                  height={300}
                />
              )}
            </div>
            <div className="px-4 sm:px-0">
              <h3 className="text-base font-semibold leading-7 text-cyan-600">
                Image Information
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-cyan-600">
                Category Details and Information.
              </p>
            </div>

            <div className="mt-6 border-t border-gray-100">
              <dl className="divide-y divide-gray-100">
                <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                  <dt className="text-sm font-medium leading-6 text-gray-900">
                    Category
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                    {formData.categoryName}
                  </dd>
                </div>

                <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                  <dt className="text-sm font-medium leading-6 text-gray-900">
                    Category Code
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                    {formData.categoryCode}
                  </dd>
                </div>

                <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                  <dt className="text-sm font-medium leading-6 text-gray-900">
                    Category Name
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                    {formData.categoryName}
                  </dd>
                </div>

                <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                  <dt className="text-sm font-medium leading-6 text-gray-900">
                    Active/Inactive Image
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                    <ToggleSwitch
                      checked={formData.status}
                      onChange={handleToggleChange}
                      disabled
                    />
                  </dd>
                </div>
              </dl>
            </div>
          </Card>
        )}
      </div>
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
      <Modal show={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <Modal.Header>Delete Confirmation</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this Category?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            onClick={() => setIsModalOpen(false)}
            className="bg-gray-300 text-gray-800"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setIsModalOpen(false);
              handleDelete();
            }}
            className="bg-red-600 text-white"
          >
            Confirm
          </Button>
        </Modal.Footer>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default UpdateCategory;
