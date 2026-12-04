"use client";
import apiFetch from "@/app/urlConfig/apiFetch";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  ToggleSwitch,
  Modal,
  TextInput,
  Spinner,
  Card,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlineXCircle, HiSave, HiHome, HiPencilAlt } from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import Link from "next/link";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
import { Breadcrumb } from "flowbite-react";

const UpdateCarouselImage = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [carouselImageUpdate, setCarouselImageUpdate] = useState({});
  const [formData, setFormData] = useState({
    id: id,
    imagePath: "",
    imageName: "",
    caruoselDescription: "",
    caruoselTitle: "",
    caruoselLink: "",
    status: true,
    deleted: false,
    NewImgFile: [],
  });
  const [editMode, setEditMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await apiFetch(
        `${BASE_URL}/Caruosel/CaruoselInfoUpdate?id=${id}`
      );
      if (response.ok) {
        const data = await response.json();
        setCarouselImageUpdate({
          ...data,
          imagePath: data.imagePath.replace("~", ""),
        });
        setFormData({
          id: data.id,
          imagePath: data.imagePath.replace("~", ""),
          imageName: data.imageName,
          caruoselDescription: data.caruoselDescription,
          caruoselTitle: data.caruoselTitle,
          caruoselLink: data.caruoselLink,
          status: data.status,
          deleted: data.deleted,
        });
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "NewThumbnailImg") {
      setFormData({
        ...formData,
        NewImgFile: files[0],
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleToggleChange = () => {
    setFormData((prevState) => ({
      ...prevState,
      status: !prevState.status,
    }));
    setCarouselImageUpdate((prevState) => ({
      ...prevState,
      status: !prevState.status,
    }));
  };

  const handleDelete = async () => {
    const updatedFormData = { ...formData, deleted: true };
    setFormData(updatedFormData);
    try {
      const response = await apiFetch(`${BASE_URL}/Caruosel/CaruoselInfoUpdate`, {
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
        const errorMessage = await response.text();
        toast.warning("Validation Error", {
          position: "top-left",
        });
        console.error(`Failed to delete data: ${errorMessage}`);
      }
    } catch (error) {
      toast.error("Server Error", {
        position: "top-left",
      });
      console.error("Error:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      const response = await apiFetch(`${BASE_URL}/Caruosel/CaruoselInfoUpdate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Successfully Updated", {
          position: "top-left",
          autoClose: 3000,
        });
        setEditMode(false);
      } else {
        const errorMessage = await response.text();
        toast.warning("Validation Error", {
          position: "top-left",
        });
        console.error(`Failed to update data: ${errorMessage}`);
      }
    } catch (error) {
      toast.error("Server Error", {
        position: "top-left",
      });
      console.error("Error:", error);
    }
  };

  const toggleEdit = () => {
    setEditMode(!editMode);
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
          <Link href="/dashboard/carouselimage">Carousal Image</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Update Carousal Image</Breadcrumb.Item>
      </Breadcrumb>
      <div className="content-surface overflow-hidden mt-4">
        {isLoading ? (
          <div className="flex justify-center items-center h-36">
            <Spinner />
          </div>
        ) : (
          <div>
            <div className="flex justify-between mr-4 ml-4 mb-4 mt-4">
              <h2 className="text-xl font-bold">Update Carousel Image</h2>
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
              <form className="admin-editor">
                <div className="flex flex-col gap-y-8">
                  <div>
                    <Label htmlFor="file-upload-helper-text" className="mt-2">
                      Carousel Image Preview
                    </Label>
                    <div className="mt-2">
                      <div className="mr-5  ml-4 mt-5">
                        {carouselImageUpdate.imagePath && (
                          <Image
                            src={`${SERVER_URL}${carouselImageUpdate.imagePath}`}
                            alt={carouselImageUpdate.imagePath}
                            width={300}
                            height={300}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  {["caruoselTitle", "caruoselDescription", "caruoselLink"].map(
                    (field) => (
                      <div className=" mb-2" key={field}>
                        <Label className="mr-2">
                          {field
                            .replace("caruosel", "Caruosel ")
                            .replace(/([a-z])([A-Z])/g, "$1 $2")}
                        </Label>

                        <TextInput
                          type="text"
                          name={field}
                          id={field}
                          autoComplete={field}
                          value={formData[field] || ""}
                          onChange={handleInputChange}
                        />
                      </div>
                    )
                  )}
                  <div className="mb-2">
                    <Label>Active/Inactive Image</Label>
                    <ToggleSwitch
                      checked={formData.status}
                      onChange={handleToggleChange}
                    />
                  </div>
                </div>
                <div className="flex justify-between mt-8">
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
                    onClick={() => setIsModalOpen(true)}
                    className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                  >
                    <HiOutlineXCircle />
                    &nbsp; Delete
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <Card className="max-auto container">
                  <h1 className="text-2xl text-cyan-600">
                    <b>Carousel image</b>
                  </h1>

                  <div className="mr-5  ml-4 mt-5">
                    {carouselImageUpdate.imagePath && (
                      <Image
                        src={`${SERVER_URL}${carouselImageUpdate.imagePath}`}
                        alt={carouselImageUpdate.imagePath}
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
                      Carousel Image Details and Information.
                    </p>
                  </div>

                  <div className="mt-6 border-t border-gray-100">
                    <dl className="divide-y divide-gray-100">
                      <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                        <dt className="text-sm font-medium leading-6 text-gray-900">
                          Carousel Title
                        </dt>
                        <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                          {formData.caruoselTitle}
                        </dd>
                      </div>

                      <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                        <dt className="text-sm font-medium leading-6 text-gray-900">
                          Carousel Description
                        </dt>
                        <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                          {formData.caruoselDescription}
                        </dd>
                      </div>

                      <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                        <dt className="text-sm font-medium leading-6 text-gray-900">
                          Carousel Link
                        </dt>
                        <dd className="mt-1 text-sm leading-6 text-cyan-700 sm:col-span-2 sm:mt-0">
                          <a
                            href={formData.caruoselLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {formData.caruoselLink}
                          </a>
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
              </>
            )}
          </div>
        )}
      </div>

      <ToastContainer />
      <Modal show={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <Modal.Header>Delete Confirmation</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this Image?</p>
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
            className="text-white"
          >
            Yes
          </Button>
          <Button
            className="bg-red-600 text-gray-50"
            onClick={() => setIsUpdateModalOpen(false)}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default UpdateCarouselImage;
