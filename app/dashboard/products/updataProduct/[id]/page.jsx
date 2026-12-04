"use client";
import apiFetch from "@/app/urlConfig/apiFetch";

import React, { useEffect, useState, useRef, forwardRef } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  ToggleSwitch,
  Modal,
  TextInput,
  Card,
  FileInput,
  Spinner,
  Breadcrumb,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import {
  HiOutlineXCircle,
  HiSave,
  HiPencilAlt,
  HiHome,
  HiTrash,
} from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import BASE_URL from "../../../../urlConfig/urlConfig";
import SERVER_URL from "../../../../urlConfig/serverUrl";
import Link from "next/link";
import dynamic from "next/dynamic";

const UpdateProduct = ({ params }) => {
  const router = useRouter();
  const { id } = params;
  const [productUpdate, setProductUpdate] = useState({});
  const [formData, setFormData] = useState({
    ID: id,
    ProductCode: "",
    ProductName: "",
    CategoryId: "",
    SubCategoryId: "",
    Price: 0,
    Address: "",
    MapLink: "",
    ThumbnailImgPath: "",
    NewThumbnailImg: null,
    VideoLink: "",
    Description: "",
    Details: "",
    PropertyStatusValue: "",
    PropertyStatus: 0,
    RoomCount: 0,
    ParkingCount: 0,
    BathRoomCount: 0,
    Area: 0,
    Status: true,
    Deleted: false,
    Images: [],
    NewImgFile: [],
    ImagesToDelete: [],
  });

  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [currentImages, setCurrentImages] = useState([]); // New state to store current images

  const [propertyStatusList, setPropertyStatusList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);

  const [imageInputs, setImageInputs] = useState([0]);
  const addImageInput = () => {
    setImageInputs((prevState) => [...prevState, prevState.length]);
  };

  const fetchData = async () => {
    try {
      const response = await apiFetch(
        `${BASE_URL}/Product/UpdateProduct?id=${id}`
      );
      if (response.ok) {
        const data = await response.json();
        console.log(data);

        setProductUpdate({
          ...data,
          imagePath: data.images[0]?.filePath.replace("~", ""),
        });

        setCurrentImages(
          data.images.map((img) => ({
            id: img.imageId,
            filePath: img.filePath.replace("~", ""),
          }))
        );

        setFormData({
          ID: data.id,
          ProductCode: data.productCode,
          ProductName: data.productName,
          CategoryId: data.categoryId,
          SubCategoryId: data.subCategoryId,
          Price: data.price,
          Address: data.address,
          MapLink: data.mapLink,
          NewThumbnailImg: null,
          VideoLink: data.videoLink,
          Description: data.description,
          Details: data.details,
          PropertyStatusValue: data.propertyStatusValue,
          PropertyStatus: data.propertyStatus,
          RoomCount: data.roomCount,
          BathRoomCount: data.bathRoomCount,
          ParkingCount: data.parkingCount,
          Area: data.area,
          Status: data.status,
          Deleted: data.deleted,
          ThumbnailImgPath: data.thumbnailImgPath.replace("~", ""),
          Images: data.images,
          NewImgFile: [],
          ImagesToDelete: [],
          createdDate: data.createdDate,
          updatedDate: data.updatedDate,
        });
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const getPropertystatusList = async () => {
      try {
        const response = await apiFetch(`${BASE_URL}/Product/PropertyStatusList`);
        if (response.ok) {
          const data = await response.json();
          setPropertyStatusList(data);
          console.log("Get List", data);
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    const getCategory = async () => {
      try {
        const response = await apiFetch(`${BASE_URL}/MenuCategory/CategoryList`);
        if (response.ok) {
          const data = await response.json();
          setCategoryList(data);
          console.log("Get CategoryList", data);
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    const getSubCategory = async () => {
      try {
        const response = await apiFetch(
          `${BASE_URL}/MenuSubCategory/SubCategoryList`
        );
        if (response.ok) {
          const data = await response.json();
          setSubCategoryList(data);
          console.log("Get Sub CategoryList", data);
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchData();
    getPropertystatusList();
    getCategory();
    getSubCategory();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "NewImgFile") {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: [...prevFormData.NewImgFile, ...files],
      }));
    } else if (name === "NewThumbnailImg") {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: files[0],
      }));
    } else {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: value,
      }));
    }
  };

  const handleToggleChange = () => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      Status: !prevFormData.Status,
    }));
  };

  const handleDelete = async () => {
    try {
      const response = await apiFetch(
        `${BASE_URL}/Product/DeleteProduct?id=${formData.ID}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "text/plain",
          },
        }
      );

      if (response.ok) {
        toast.success("Successfully Deleted", {
          position: "top-left",
          autoClose: 3000,
        });
        router.push("/dashboard/products/productList");
      } else {
        const errorMessage = await response.text();
        toast.warning(`Error: ${errorMessage}`, {
          position: "top-left",
        });
      }
    } catch (error) {
      toast.error(`Server Error: ${error.message}`, {
        position: "top-left",
      });
    }
  };

  const handleRemoveImage = (imageId) => {
    setFormData((prevData) => ({
      ...prevData,
      ImagesToDelete: [...prevData.ImagesToDelete, imageId],
    }));

    setCurrentImages((prevImages) =>
      prevImages.filter((img) => img.id !== imageId)
    );

    toast.info("Image marked for deletion. Save to apply changes.", {
      position: "top-left",
      autoClose: 2000,
    });
  };

  const handlePropertyStatusChange = (selectedOption) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      PropertyStatusValue: selectedOption?.displayField || "",
      PropertyStatus: selectedOption?.bindField || 0,
    }));
  };

  const handleSubmit = async (event) => {
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "NewImgFile") {
        value.forEach((file, index) => formDataToSend.append(`NewImgFile[${index}]`, file));
      } else if (key !== "Images" && key !== "ImagesToDelete" && value != null) {
        formDataToSend.append(key, value);
      }
    });

    if (formData.ImagesToDelete.length) {
      if (currentImages.length) {
        currentImages.forEach(({ id }, index) => formDataToSend.append(`Images[${index}][ImageId]`, id));
      } else {
        // Multipart requests need an entry to distinguish removing every image from keeping them.
        formDataToSend.append("Images[0][ImageId]", "");
      }
    }

    try {
      const response = await apiFetch(`${BASE_URL}/Product/UpdateProductDes`, {
        method: "POST",
        body: formDataToSend,
      });

      if (response.ok) {
        toast.success("Successfully Updated", {
          position: "top-left",
          autoClose: 3000,
        });
        setIsEditable(false);
        fetchData();
        router.push("/dashboard/products/productList");
      } else {
        toast.warning("Validation Error", {
          position: "top-left",
        });
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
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

  const JoditEditor = dynamic(
    () =>
      import("jodit-react").then((mod) => {
        const ForwardedJoditEditor = forwardRef((props, ref) => (
          <mod.default {...props} ref={ref} />
        ));
        ForwardedJoditEditor.displayName = "JoditEditor";
        return ForwardedJoditEditor;
      }),
    { ssr: false }
  );

  return (
    <div>
      {isLoading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div>
          <Breadcrumb
            aria-label="Solid background breadcrumb example"
            className="bg-slate-50 px-5 py-3 rounded-md mt-4"
          >
            <Breadcrumb.Item icon={HiHome}>
              <Link href="/dashboard">Dashboard</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Link href="/dashboard/products">Add Product</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              <Link href="/dashboard/products/productList">Product List</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>Update Product</Breadcrumb.Item>
          </Breadcrumb>
          <div className="content-surface overflow-hidden mt-4">
            <div className="flex justify-between mr-4 ml-4 mb-4 mt-4">
              <h2 className="text-xl font-bold">Product Details</h2>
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
              <form
                className="admin-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  setIsUpdateModalOpen(true);
                }}
              >
                <div className="space-y-12">
                  <div className="border-b border-gray-900/10 pb-12">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
                      <div className="sm:col-span-2">
                        {formData.ThumbnailImgPath && (
                          <div className="mt-4">
                            <Image
                              src={`${SERVER_URL}${formData.ThumbnailImgPath}`}
                              alt="Current Thumbnail"
                              width={200}
                              height={200}
                            />
                          </div>
                        )}
                        <Label htmlFor="NewThumbnailImg" className="mt-2">
                          Update Thumbnail Image
                        </Label>
                        <div className="mt-2">
                          <FileInput
                            name="NewThumbnailImg"
                            id="NewThumbnailImg"
                            autoComplete="NewThumbnailImg"
                            accept="image/*"
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Product Code</Label>
                          <TextInput
                            name="ProductCode"
                            value={formData.ProductCode}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label htmlFor="category">Category</Label>
                          <select
                            id="category"
                            name="CategoryId"
                            value={formData.CategoryId}
                            onChange={handleInputChange}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          >
                            <option value="" disabled>
                              Select Category
                            </option>
                            {categoryList.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.categoryTitle}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label htmlFor="sub-category">Sub Category</Label>
                          <select
                            id="sub-category"
                            name="SubCategoryId"
                            value={formData.SubCategoryId}
                            onChange={handleInputChange}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          >
                            <option value="" disabled>
                              Select Sub Category
                            </option>
                            {subCategoryList
                              .filter(
                                (sub) => sub.categoryID === formData.CategoryId
                              )
                              .map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                  {sub.subCategoryTitle}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Product Name</Label>
                          <TextInput
                            name="ProductName"
                            value={formData.ProductName}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Price</Label>
                          <TextInput
                            name="Price"
                            type="number"
                            value={formData.Price}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Address</Label>
                          <TextInput
                            name="Address"
                            value={formData.Address}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Map Link</Label>
                          <TextInput
                            name="MapLink"
                            value={formData.MapLink}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Video Link</Label>
                          <TextInput
                            name="VideoLink"
                            value={formData.VideoLink}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-6">
                        <div className="mt-2">
                          <div className="sm:col-span-6">
                            <div className="mt-2">
                              <Label>Description</Label>
                              <JoditEditor
                                value={formData.Description}
                                config={{
                                  readonly: false,
                                  placeholder: "Start typing...",
                                }}
                                onBlur={(newContent) =>
                                  setFormData((prevData) => ({
                                    ...prevData,
                                    Description: newContent,
                                  }))
                                }
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="sm:col-span-6">
                        <div className="mt-2">
                          <Label>Details</Label>
                          <TextInput
                            name="Details"
                            value={formData.Details}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Room Count</Label>
                          <TextInput
                            name="RoomCount"
                            type="number"
                            value={formData.RoomCount}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>BathRoom Count</Label>
                          <TextInput
                            name="BathRoomCount"
                            type="number"
                            value={formData.BathRoomCount}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Parking Count</Label>
                          <TextInput
                            name="ParkingCount"
                            type="number"
                            value={formData.ParkingCount}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Area</Label>
                          <TextInput
                            name="Area"
                            type="number"
                            value={formData.Area}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <ToggleSwitch
                            checked={formData.Status}
                            label="Active"
                            onChange={handleToggleChange}
                          />
                        </div>
                      </div>

                      <br />
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Created Date</Label>
                          <TextInput
                            name="Created Date"
                            type="text"
                            value={formData.createdDate}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Updated Date</Label>
                          <TextInput
                            name="Updated Date"
                            type="text"
                            value={formData.updatedDate}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label htmlFor="property-status">
                            Property Status
                          </Label>
                          <select
                            id="property-status"
                            name="PropertyStatusValue"
                            value={formData.PropertyStatusValue}
                            onChange={(e) => {
                              const selectedOption = propertyStatusList.find(
                                (status) =>
                                  status.displayField === e.target.value
                              );
                              handlePropertyStatusChange(selectedOption);
                            }}
                            className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                          >
                            <option value="" disabled>
                              Select Property Status
                            </option>
                            {propertyStatusList.map((status) => (
                              <option
                                key={status.bindField}
                                value={status.displayField}
                              >
                                {status.displayField}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-6">
                        <Label>Current Images</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                          {currentImages.map((image) => (
                            <div key={image.id} className="relative">
                              <Image
                                src={`${SERVER_URL}${image.filePath}`}
                                alt="Product Image"
                                width={200}
                                height={200}
                                className="rounded-md object-cover h-40 w-full"
                              />
                              <Button
                                color="failure"
                                size="xs"
                                className="absolute top-2 right-2"
                                onClick={() => handleRemoveImage(image.id)}
                              >
                                <HiTrash />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="sm:col-span-full">
                        <Label
                          htmlFor="ProductFiles"
                          value="Add Product Images"
                        />
                        <div className="mt-2">
                          {imageInputs.map((input, index) => (
                            <div key={index} className="mt-2">
                              <FileInput
                                name="NewImgFile"
                                id="NewImgFile"
                                accept="image/*"
                                onChange={handleInputChange}
                              />
                            </div>
                          ))}
                          <Button
                            onClick={addImageInput}
                            type="button"
                            className="mt-2"
                          >
                            Add Image
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between mt-4">
                  <Button type="submit">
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
              </form>
            ) : (
              <Card>
                <dl className="divide-y divide-gray-100">
                  {formData.ThumbnailImgPath && (
                    <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                      <dt className="text-sm font-medium leading-6 text-gray-900">
                        Thumbnail Image
                      </dt>
                      <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                        <Image
                          src={`${SERVER_URL}${formData.ThumbnailImgPath}`}
                          alt="Current Thumbnail"
                          width={200}
                          height={200}
                        />
                      </dd>
                    </div>
                  )}
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Product Code
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.ProductCode}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Category
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.CategoryId}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Sub Category
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.SubCategoryId}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Product Name
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.ProductName}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Price
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.Price}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Address
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.Address}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Map Link
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.MapLink}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Video Link
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.VideoLink}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Description
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: formData.Description,
                        }}
                      />
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Details
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.Details}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Property Status
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.PropertyStatusValue}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Room Count
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.RoomCount}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Parking Count
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.ParkingCount}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      BathRoom Count
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.BathRoomCount}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Area
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.Area}
                    </dd>
                  </div>
                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Status
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      {formData.Status ? "Active" : "Inactive"}
                    </dd>
                  </div>

                  <div className="px-4 py-6 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0">
                    <dt className="text-sm font-medium leading-6 text-gray-900">
                      Images
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-gray-700 sm:col-span-2 sm:mt-0">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {currentImages.map((image) => (
                          <div key={image.id}>
                            <Image
                              src={`${SERVER_URL}${image.filePath}`}
                              alt="Product Image"
                              width={200}
                              height={200}
                              className="rounded-md object-cover h-40 w-full"
                            />
                          </div>
                        ))}
                      </div>
                    </dd>
                  </div>
                </dl>
              </Card>
            )}
          </div>
        </div>
      )}

      <Modal
        show={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      >
        <Modal.Header>Delete Confirmation</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this product?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button color="failure" onClick={handleDelete}>
            Yes, Delete
          </Button>
          <Button onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
      >
        <Modal.Header>Update Confirmation</Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to update this product?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            onClick={(e) => {
              setIsUpdateModalOpen(false);
              handleSubmit(e);
            }}
          >
            Yes
          </Button>
          <Button color="failure" onClick={() => setIsUpdateModalOpen(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer />
    </div>
  );
};

export default UpdateProduct;
