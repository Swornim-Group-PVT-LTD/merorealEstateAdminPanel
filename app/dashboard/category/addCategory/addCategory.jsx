"use client";
import {
  Button,
  Modal,
  TextInput,
  FileInput,
  Breadcrumb,
} from "flowbite-react";
import { useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import { HiOutlinePlus, HiHome } from "react-icons/hi";
import "react-toastify/dist/ReactToastify.css";
import BASE_URL from "../../../urlConfig/urlConfig";
import Link from "next/link";

const AddCategory = ({ childRef }) => {
  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useState({
    categoryCode: "",
    categoryName: "",
    ThumbnailImgFile: null,
  });

  useEffect(() => {
    fetchCategoryData();
  }, []);

  const fetchCategoryData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/MenuCategory/CategoryList`);
      if (response.ok) {
        const data = await response.json();

        // finds the max category code and increments it
        const maxCategoryCode = data.reduce((max, category) => {
          const code = parseInt(category.categoryCode, 10);
          return code > max ? code : max;
        }, 0);
        const nextCategoryCode = (maxCategoryCode + 1)
          .toString()
          .padStart(3, "0");

        setFormData((prevData) => ({
          ...prevData,
          categoryCode: nextCategoryCode,
        }));
      } else {
        const errorMessage = await response.text();
        console.error(`Error: ${errorMessage}`);
      }
    } catch (error) {
      console.log("error occured:", error);
    }
  };

  const onCloseModal = () => {
    setOpenModal(false);
  };

  // Handle input change for all form fields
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
        `${BASE_URL}/MenuCategory/CreateMenuCategory`,
        {
          method: "POST",
          body: formDataToSend,
        }
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const responseData = await response.json();
      console.log(responseData); // Handle response data as needed

      onCloseModal();
      // toast.success("Successfully Added!", {
      //   position: "bottom-right",
      // });

      setFormData({
        categoryCode: "",
        categoryName: "",
        ThumbnailImgFile: null,
      });

      fetchCategoryData();

      if (childRef.current) {
        childRef.current.fetchData();
      }
    } catch (error) {
      console.error("There was a problem with the fetch operation:", error);
      toast.error("Fetch Error! Contact your support team", {
        position: "top-right",
      });
    }
  };

  return (
    <>
      <div>
        <Breadcrumb
          aria-label="Solid background breadcrumb example"
          className="bg-slate-50 px-5 py-3 rounded-md mt-4"
        >
          <Breadcrumb.Item icon={HiHome}>
            <Link href="/dashboard">Dashboard</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>Add Product Category</Breadcrumb.Item>
        </Breadcrumb>
        <div className="pt-4">
          <Button
            className="text-cyan-600 text-white shadow-sm"
            onClick={() => setOpenModal(true)}
          >
            <HiOutlinePlus />
            &nbsp; Add Category
          </Button>
          <Modal show={openModal} size="md" onClose={onCloseModal} popup>
            <Modal.Header />
            <Modal.Body>
              <div className="space-y-6">
                <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                  Add category with the new one.
                </h3>
                <form onSubmit={handleSubmit}>
                  <div className="">
                    <TextInput
                      id="categoryCode"
                      name="categoryCode"
                      placeholder="Category Code"
                      value={formData.categoryCode}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="pt-3">
                    <TextInput
                      id="categoryName"
                      name="categoryName"
                      placeholder="Category Name"
                      value={formData.categoryName}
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
    </>
  );
};

export default AddCategory;
