// components/ProductPage.js
"use client";
import React, { useState, useEffect, useRef, forwardRef } from "react";
import {
  FileInput,
  Label,
  Button,
  TextInput,
  Select,
  Textarea,
  Breadcrumb,
} from "flowbite-react";
import dynamic from "next/dynamic";
import BASE_URL from "../../urlConfig/urlConfig";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { HiHome } from "react-icons/hi";
import { useRouter } from "next/navigation";

const ProductPage = () => {
  const router = useRouter();
  const JoditEditor = dynamic(
    () =>
      import("jodit-react").then((mod) => {
        const ForwardedJoditEditor = forwardRef((props, ref) => (
          <mod.default {...props} ref={ref} />
        ));
        ForwardedJoditEditor.displayName = "JoditEditor";
        return ForwardedJoditEditor;
      }),
    { ssr: false },
  );

  const [formData, setFormData] = useState({
    ThumbnailImg: null,
    ProductCode: "",
    ProductName: "",
    CategoryId: "",
    SubCategoryId: "",
    Price: "",
    Address: "",
    MapLink: "",
    VideoLink: "",
    Description: "",
    Details: "",
    RoomCount: "",
    BathRoomCount: "",
    ParkingCount: "",
    PropertyStatus: "",
    Area: "",
    ProductFiles: {
      ImgFile: [],
    },
    Status: true,
    Deleted: false,
  });

  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [imageInputs, setImageInputs] = useState([0]);
  const descriptionEditorRef = useRef(null);
  const detailsEditorRef = useRef(null);

  useEffect(() => {
    fetchProductData();
    fetchCategoryData();
    fetchSubCategoryData();
  }, []);

  const fetchProductData = async () => {
    console.log("start");
    try {
      const response = await fetch(`${BASE_URL}/Product/ProductList`);
      if (response.ok) {
        const data = await response.json();
        console.log(data);

        // finding the maximum product code and incrementing it
        const maxProductCode = data.reduce((max, product) => {
          const code = parseInt(product.productCode, 10);
          return code > max ? code : max;
        }, 0);

        const nextProductCode = (maxProductCode + 1)
          .toString()
          .padStart(3, "0");

        setFormData((prevData) => ({
          ...prevData,
          ProductCode: nextProductCode,
        }));
      } else {
        const errMsg = await response.text();
        console.log(`Error: ${errMsg}`);
      }
    } catch (error) {
      console.log("encountered an error", error);
    }
  };

  const fetchCategoryData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/MenuCategory/CategoryList`);
      if (response.ok) {
        const data = await response.json();
        setCategoryList(data);
      } else {
        console.error("Failed to fetch category data");
      }
    } catch (error) {
      console.error("Error fetching category data:", error);
    }
  };

  const fetchSubCategoryData = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/MenuSubCategory/SubCategoryList`,
      );
      if (response.ok) {
        const data = await response.json();
        setSubCategoryList(data);
      } else {
        console.error("Failed to fetch sub-category data");
      }
    } catch (error) {
      console.error("Error fetching sub-category data:", error);
    }
  };

  // check if product code already exists
  const checkProductCodeExists = async (inputscode) => {
    try {
      const response = await fetch(`${BASE_URL}/Product/ProductList`);
      const data = await response.json();
      return data.some((item) => item.productCode === inputscode);
    } catch (error) {
      console.log("Error occured", error);
      return false;
    }
  };

  const handleInputChange = (event) => {
    const { name, value, type, files } = event.target;
    if (type === "file") {
      if (name === "ThumbnailImg") {
        setFormData((prevState) => ({
          ...prevState,
          ThumbnailImg: files[0],
        }));
      } else if (name === "ProductFiles") {
        setFormData((prevState) => ({
          ...prevState,
          ProductFiles: {
            ImgFile: [...prevState.ProductFiles.ImgFile, ...Array.from(files)],
          },
        }));
      }
    } else {
      setFormData((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (event) => {
    // debugger;
    event.preventDefault();

    const productCodeExists = await checkProductCodeExists(
      formData.ProductCode,
    );
    // check if product code already exists
    if (productCodeExists) {
      toast.error("This product code already exists", {
        position: "top-right",
      });
      return;
    }

    // Check if the product code is exactly 3 digits
    const productCodeRegex = /^\d{3}$/;
    if (!productCodeRegex.test(formData.ProductCode)) {
      toast.error("Please enter a 3 digit product code", {
        position: "top-right",
      });
      return; // Stop the form submission if the category code is invalid
    }

    if (formData.ProductFiles.ImgFile.length === 0) {
      alert("Please upload at least one product image.");
      return;
    }

    try {
      const formDataToSubmit = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "ProductFiles") {
          formData.ProductFiles.ImgFile.forEach((file, index) => {
            formDataToSubmit.append(`ProductFiles.ImgFile`, file);
          });
        } else {
          formDataToSubmit.append(key, value);
        }
      });

      formDataToSubmit.append("ThumbnailImg", formData.ThumbnailImg);

      const response = await fetch(`${BASE_URL}/Product/CreateProduct`, {
        method: "POST",
        body: formDataToSubmit,
      });

      if (response.ok) {
        toast.success("Successfully Uploaded", {
          position: "top-left",
          autoClose: 3000,
        });
      } else {
        const errorMessage = await response.text();
        console.log(`Failed to submit form data: ${errorMessage}`);
        toast.warning("Validation Error", {
          position: "top-left",
        });
      }

      fetchProductData();
    } catch (error) {
      console.error("Error occurred during fetch: ", error);
      toast.error("Server Error", {
        position: "top-left",
      });
    }
  };

  const addImageInput = () => {
    setImageInputs((prevState) => [...prevState, prevState.length]);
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
        <Breadcrumb.Item>Add Product</Breadcrumb.Item>
      </Breadcrumb>

      <div className="container mx-auto pt-4 pb-10">
        <div className="content-surface overflow-hidden">
          <form className="mr-4 ml-4 pt-4 pb-4" onSubmit={handleSubmit}>
            <div className="space-y-12">
              <div className="border-b border-gray-900/10 pb-12">
                <h1 className="text-base font-semibold leading-7 text-cyan-600">
                  Add Product Information
                </h1>
                <div className="mt-2">
                  <Label htmlFor="file-upload-helper-text" className="mt-2">
                    Upload Thumbnail Image
                  </Label>
                </div>
                <div className="mt-2">
                  <FileInput
                    name="ThumbnailImg"
                    id="ThumbnailImg"
                    autoComplete="ThumbnailImg"
                    accept="image/*"
                    onChange={handleInputChange}
                  />
                </div>
                <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                  <div className="sm:col-span-2">
                    <Label htmlFor="ProductCode" value="Product Code" />
                    <div className="mt-2">
                      <TextInput
                        // type="text"
                        name="ProductCode"
                        id="ProductCode"
                        // autoComplete="ProductCode"
                        value={formData.ProductCode}
                        onChange={handleInputChange}
                        required
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="ProductName" value="Product Name" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="ProductName"
                        id="ProductName"
                        autoComplete="ProductName"
                        value={formData.ProductName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="CategoryId" value="Category" />
                    <div className="max-w-md mt-3">
                      <Select
                        id="CategoryId"
                        required
                        name="CategoryId"
                        value={formData.CategoryId}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Category</option>
                        {categoryList.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.categoryTitle}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="SubCategoryId" value="Sub Category" />
                    <div className="max-w-md mt-3">
                      <Select
                        id="SubCategoryId"
                        required
                        name="SubCategoryId"
                        value={formData.SubCategoryId}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Sub Category</option>
                        {subCategoryList.map((subCategory) => (
                          <option key={subCategory.id} value={subCategory.id}>
                            {subCategory.categoryTitle}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="Price" value="Price" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="Price"
                        id="Price"
                        autoComplete="Price"
                        value={formData.Price}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="Address" value="Address" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="Address"
                        id="Address"
                        autoComplete="Address"
                        value={formData.Address}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-full">
                    <Label htmlFor="ProductFiles" value="Add Product Images" />
                    <div className="mt-2">
                      {imageInputs.map((input, index) => (
                        <div key={index} className="mt-2">
                          <FileInput
                            name="ProductFiles"
                            id={`ProductFiles-${index}`}
                            autoComplete="ProductFiles"
                            accept="image/*"
                            multiple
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
                  <div className="col-span-full">
                    <Label
                      htmlFor="Description"
                      value="Description Information"
                    />
                    <div className="mt-2">
                      <Textarea
                        name="Description"
                        value={formData.Description}
                        onChange={handleInputChange}
                      />
                    </div>
                    {/* <div className="mt-2">
                    <JoditEditor
                      ref={descriptionEditorRef}
                      value={formData.Description}
                      config={{
                        readonly: false,
                        placeholder: "Start typing...",
                      }}
                      tabIndex={1}
                      onBlur={(newContent) =>
                        setFormData((prevFormData) => ({
                          ...prevFormData,
                          Description: newContent,
                        }))
                      }
                    />
                  </div> */}
                  </div>
                  <div className="sm:col-span-full">
                    <Label htmlFor="Details" value="Description" />

                    <div className="mt-2">
                      <Textarea
                        name="Details"
                        value={formData.Details}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="RoomCount" value="Room" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="RoomCount"
                        id="RoomCount"
                        autoComplete="RoomCount"
                        value={formData.RoomCount}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="BathRoomCount" value="Bath Room" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="BathRoomCount"
                        id="BathRoomCount"
                        autoComplete="BathRoomCount"
                        value={formData.BathRoomCount}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="ParkingCount" value="Parking Count" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="ParkingCount"
                        id="ParkingCount"
                        autoComplete="ParkingCount"
                        value={formData.ParkingCount}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="Area" value="Area" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="Area"
                        id="Area"
                        autoComplete="Area"
                        value={formData.Area}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="VideoLink" value="Video Link" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="VideoLink"
                        id="VideoLink"
                        autoComplete="VideoLink"
                        value={formData.VideoLink}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="MapLink" value="Map Link" />
                    <div className="mt-2">
                      <TextInput
                        type="text"
                        name="MapLink"
                        id="MapLink"
                        autoComplete="MapLink"
                        value={formData.MapLink}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="PropertyStatus" value="Property Status" />
                    <div className="mt-2">
                      <Select
                        id="PropertyStatus"
                        required
                        name="PropertyStatus"
                        value={formData.PropertyStatus}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Property Status</option>
                        <option value="0">Sale</option>
                        <option value="1">Sold</option>Appraisal
                        <option value="2">On Lease</option>
                        <option value="3">Leased</option>
                        <option value="4">On Rent</option>
                        <option value="5">Buy</option>
                        <option value="6">Under Management</option>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-x-6">
              <Button color="failure" type="reset">
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </div>
        <ToastContainer />
      </div>
    </div>
  );
};

export default ProductPage;
