"use client";
import StatusSwitch from "@/app/ui-component/dashboard/status-switch";
import ConfirmationDialog from "@/app/ui-component/feedback/confirmation-dialog";
import { RecordFacts, RecordHeading, RecordPhoto, RecordSection, RecordStatus } from "@/app/ui-component/dashboard/record-details";
import apiFetch, { getApiError } from "@/app/urlConfig/apiFetch";

import React, { useEffect, useState, useRef, forwardRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Label,
  Button,
  TextInput,
  FileInput,
  Spinner,
  Breadcrumb,
} from "flowbite-react";
import { toast } from "react-toastify";
import {
  HiOutlineXCircle,
  HiSave,
  HiPencilAlt,
  HiHome,
  HiTrash,
} from "react-icons/hi";
import { MdCancel } from "react-icons/md";
import Image from "next/image";
import BASE_URL from "../../../../urlConfig/urlConfig";
import mediaUrl from "@/app/urlConfig/mediaUrl";
import Link from "next/link";
import dynamic from "next/dynamic";

const UpdateProduct = ({ params }) => {
  const router = useRouter();
  const { id } = params;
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
  const [currentImages, setCurrentImages] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  const [propertyStatusList, setPropertyStatusList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);

  const [imageInputs, setImageInputs] = useState([0]);
  const addImageInput = () => {
    setImageInputs((prevState) => [...prevState, prevState.length]);
  };

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const response = await apiFetch(
        `${BASE_URL}/Product/UpdateProduct?id=${encodeURIComponent(id)}`
      );
      if (response.ok) {
        const data = await response.json();
        setCurrentImages(
          (data.images ?? []).map((img) => ({
            id: img.imageId,
            filePath: (img.filePath ?? "").replace(/^~/, ""),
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
          ThumbnailImgPath: (data.thumbnailImgPath || "").replace("~", ""),
          Images: data.images,
          NewImgFile: [],
          ImagesToDelete: [],
          createdDate: data.createdDate,
          updatedDate: data.updatedDate,
        });
      } else {
        setLoadError(await getApiError(response, "The property could not be loaded."));
      }
    } catch {
      setLoadError("Unable to load the property. Try again.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const getPropertystatusList = async () => {
      try {
        const response = await apiFetch(`${BASE_URL}/Product/PropertyStatusList`);
        if (response.ok) {
          const data = await response.json();
          setPropertyStatusList(data);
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
        }
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchData();
    getPropertystatusList();
    getCategory();
    getSubCategory();
  }, [fetchData]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "NewImgFile") {
      const index = Number(e.target.dataset.index);
      const file = files[0];
      setFormData((previous) => {
        const images = [...previous.NewImgFile];
        images[index] = file;
        return { ...previous, NewImgFile: images };
      });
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

  async function saveChange(url, options, failureMessage, successMessage) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setActionError("");
    try {
      const response = await apiFetch(url, { method: "POST", ...options });
      if (!response.ok) {
        setActionError(await getApiError(response, failureMessage));
        return;
      }
      if ((await response.json()).status !== true) {
        setActionError(failureMessage);
        return;
      }
      toast.success(successMessage);
      router.push("/dashboard/products/productList");
    } catch {
      setActionError("Unable to confirm the change. Check the property before trying again.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function handleDelete() {
    return saveChange(
      `${BASE_URL}/Product/DeleteProduct?id=${encodeURIComponent(formData.ID)}`,
      {},
      "The property could not be deleted.",
      "Property deleted."
    );
  }

  const handleRemoveImage = (imageId) => {
    setFormData((prevData) => ({
      ...prevData,
      ImagesToDelete: [...prevData.ImagesToDelete, imageId],
    }));

    setCurrentImages((prevImages) =>
      prevImages.filter((img) => img.id !== imageId)
    );

    toast.info("Image marked for deletion. Save to apply changes.", {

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

  const handleSubmit = () => {
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "NewImgFile") {
        value.filter(Boolean).forEach((file, index) => formDataToSend.append(`NewImgFile[${index}]`, file));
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

    return saveChange(
      `${BASE_URL}/Product/UpdateProductDes`,
      { body: formDataToSend },
      "The property could not be updated.",
      "Property updated."
    );
  };

  const toggleEditMode = () => {
    if (isEditable) fetchData();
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
      ) : loadError ? (
        <div className="content-surface p-5">
          <p role="alert">{loadError}</p>
          <Button className="mt-3" onClick={fetchData}>Try again</Button>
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
            <RecordHeading title={formData.ProductName || "Property details"} subtitle={formData.Address}
              media={<RecordPhoto path={formData.ThumbnailImgPath} />}>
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
              <form
                className="admin-editor record-editor"
                onSubmit={(e) => {
                  e.preventDefault();
                  setActionError("");
                  setIsUpdateModalOpen(true);
                }}
              >
                <div className="record-editor-stack">
                  <RecordSection title="Listing details">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
                      <div className="sm:col-span-2">
                        {formData.ThumbnailImgPath && (
                          <div className="mt-4">
                            <Image
                              src={mediaUrl(formData.ThumbnailImgPath) ?? "/noavatar.png"}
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
                            accept="image/jpeg,image/png"
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="mt-2">
                          <Label>Listing code</Label>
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
                          <Label htmlFor="sub-category">Subcategory</Label>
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
                          <Label>Property name</Label>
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
                    </div>
                  </RecordSection>
                  <RecordSection title="Description">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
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

                    </div>
                  </RecordSection>
                  <RecordSection title="Features and visibility">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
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
                          <StatusSwitch
                            checked={formData.Status}
                            label="Listing visibility"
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

                    </div>
                  </RecordSection>
                  <RecordSection title="Gallery">
                    <div className="admin-editor-grid grid grid-cols-1 gap-4 sm:grid-cols-6">
                      <div className="sm:col-span-6">
                        <Label>Current Images</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                          {currentImages.map((image) => (
                            <div key={image.id} className="relative">
                              <Image
                                src={mediaUrl(image.filePath) ?? "/noavatar.png"}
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
                          htmlFor="NewImgFile-0"
                          value="Add Product Images"
                        />
                        <div className="mt-2">
                          {imageInputs.map((input, index) => (
                            <div key={index} className="mt-2">
                              <FileInput
                                name="NewImgFile"
                                id={`NewImgFile-${index}`}
                                data-index={index}
                                accept="image/jpeg,image/png"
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
                  </RecordSection>
                </div>

                <div className="record-action-row">
                  <Button type="submit">
                    <HiSave />
                    &nbsp; Save changes
                  </Button>
                  <Button
                    type="button"
                    color="failure"
                    onClick={() => { setActionError(""); setIsDeleteModalOpen(true); }}
                  >
                    <HiOutlineXCircle />
                    &nbsp; Delete
                  </Button>
                </div>
              </form>
            ) : (
              <div className="record-sections">
                <RecordSection title="Listing details">
                  <RecordFacts items={[
                    ["Listing code", formData.ProductCode],
                    ["Category", categoryList.find((item) => item.id === formData.CategoryId)?.categoryTitle],
                    ["Subcategory", subCategoryList.find((item) => item.id === formData.SubCategoryId)?.subCategoryTitle],
                    ["Price", formData.Price],
                    ["Property status", formData.PropertyStatusValue],
                    ["Visibility", <RecordStatus key="visibility" active={formData.Status} />],
                    ["Address", formData.Address],
                    ["Map link", formData.MapLink],
                    ["Video link", formData.VideoLink],
                  ]} />
                </RecordSection>
                <RecordSection title="Property features">
                  <RecordFacts items={[
                    ["Rooms", formData.RoomCount], ["Bathrooms", formData.BathRoomCount],
                    ["Parking spaces", formData.ParkingCount], ["Area", formData.Area],
                  ]} />
                </RecordSection>
                {(formData.Description || formData.Details) && <RecordSection title="Description">
                  {formData.Description && <div className="record-copy" dangerouslySetInnerHTML={{ __html: formData.Description }} />}
                  {formData.Details && <p className="record-copy">{formData.Details}</p>}
                </RecordSection>}
                {currentImages.length > 0 && <RecordSection title="Gallery">
                  <div className="flex flex-wrap gap-3">
                    {currentImages.map((image) => <RecordPhoto key={image.id} path={image.filePath} />)}
                  </div>
                </RecordSection>}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={isDeleteModalOpen}
        title="Delete property?"
        description="This property will be removed from the list."
        label="Delete property"
        action="delete"
        busy={busy}
        error={actionError}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />

      <ConfirmationDialog
        open={isUpdateModalOpen}
        title="Save changes?"
        description="Apply these changes to the property?"
        label="Save changes"
        busy={busy}
        error={actionError}
        onCancel={() => setIsUpdateModalOpen(false)}
        onConfirm={handleSubmit}
      />

    </div>
  );
};

export default UpdateProduct;
