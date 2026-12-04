"use client";
import React, { useState, useEffect } from "react";
import {
  Button,
  Label,
  Modal,
  TextInput,
  Select,
  FileInput,
} from "flowbite-react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlinePlus } from "react-icons/hi";
import "react-toastify/dist/ReactToastify.css";
import BASE_URL from "../../../urlConfig/urlConfig";
import { ResponseCookies } from "next/dist/compiled/@edge-runtime/cookies";

const SubCategoryModal = ({ subchildRef }) => {
  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useState({
    subCategoryCode: "",
    subCategoryName: "",
    categoryId: "",
    ThumbnailImgFile: null,
    status: false,
    deleted: false,
  });
  const [categoryList, setCategoryList] = useState([]);

  useEffect(() => {
    fetchData();
    fetchSubCategoryData()
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/MenuCategory/CategoryList`);
      if (response.ok) {
        const data = await response.json();
        setCategoryList(data)
      
      } else {
        console.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchSubCategoryData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/MenuSubCategory/SubCategoryList`);
      if (response.ok) {
        const data = await response.json()

        // finds the max sub category code and increments it
        const maxSubCategoryCode = data.reduce((max, subCategory) => {
          const subcode = parseInt(subCategory.subCategoryCode, 10)
          return subcode > max ? subcode : max;
        }, 0)
        const nextSubCategoryCode = (maxSubCategoryCode + 1).toString().padStart(3, '0');

        setFormData((prevData) => ({
          ...prevData,
          subCategoryCode:nextSubCategoryCode
        }))
      }
      else{
        const errMsg = await response.text();
        console.log(`Error: ${errMsg}`);
      }


    } catch (error) {
      console.log(error)
    }
  }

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });

    try {
      const response = await fetch(
        `${BASE_URL}/MenuSubCategory/CreateSubMenuCategory`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      if (!response.ok) {
        toast.error("Server Error!", {
          position: "top-right",
        });
        throw new Error("Network response was not ok");
      }

      const responseData = await response.json();
      onCloseModal();
      alert("Success");
      setFormData({
        subCategoryCode: "",
        subCategoryName: "",
        categoryId: "",
        ThumbnailImgFile: null,
      });

      fetchSubCategoryData()

      if (subchildRef.current) {
        subchildRef.current.fetchData();
      }
    } catch (error) {
      toast.error("Error! Please contact your support team", {
        position: "top-right",
      });
      console.error("There was a problem with the fetch operation:", error);
    }
  };

  const onCloseModal = () => {
    setOpenModal(false);
  };

  return (
    <div>
      <div>
        <Button
          className="text-cyan-600 text-white shadow-sm"
          onClick={() => setOpenModal(true)}
        >
          <HiOutlinePlus />
          &nbsp; Add Sub-Category
        </Button>
        <Modal show={openModal} size="md" onClose={onCloseModal} popup>
          <Modal.Header />
          <Modal.Body>
            <div className="space-y-6">
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                Add Sub category
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="max-w-md mt-3">
                  <TextInput
                    id="subCategoryCode"
                    placeholder="Sub Category Code"
                    name="subCategoryCode"
                    value={formData.subCategoryCode}
                    onChange={handleInputChange}
                    required
                    readOnly
                  />
                </div>
                <div className="max-w-md mt-3">
                  <Select
                    id="category"
                    required
                    name="categoryId"
                    value={formData.categoryId}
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
                <div className="max-w-md mt-3">
                  <TextInput
                    id="subCategoryName"
                    placeholder="Sub Category Name"
                    name="subCategoryName"
                    value={formData.subCategoryName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="pt-3">
                  <FileInput
                    name="ThumbnailImgFile"
                    id="ThumbnailImgFile"
                    autoComplete="ThumbnailImgFile"
                    accept="image/*"
                    onChange={handleInputChange}
                  />
                </div>
                <div className="w-full pt-5">
                  <Button type="submit">Add</Button>
                </div>
              </form>
            </div>
          </Modal.Body>
        </Modal>
      </div>
      <ToastContainer />
    </div>
  );
};

export default SubCategoryModal;
