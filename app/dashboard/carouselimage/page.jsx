"use client";
import React, { useState, useRef, useContext } from "react";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Breadcrumb } from "flowbite-react";
import { HiHome, HiPlus, HiSave, HiOutlinePlus } from "react-icons/hi";
import Link from "next/link";
import {
  FileInput,
  TextInput,
  Label,
  Button,
  Textarea,
  Card,
} from "flowbite-react";
import BASE_URL from "../../urlConfig/urlConfig";
import ImageDetailsList from "./imageDetailsList/imageDetailsList";
import { SearchContext } from "../SearchContext";

const CarouselImage = () => {
  const initialFormData = {
    caruoselTitle: "",
    caruoselDescription: "",
    caruoselLink: "",
    imgFile: null,
  };
  const [formData, setFormData] = useState([initialFormData]);
  const [formOpen, setFormOpen] = useState(false);

  const router = useRouter();
  const childRef = useRef();
  const fileInputRef = useRef(null);
  const { searchQuery } = useContext(SearchContext);

  const handleInputChange = (event, index) => {
    const { name, value, type } = event.target;
    const updatedFormData = [...formData];

    if (type === "file") {
      updatedFormData[index][name] = event.target.files[0];
    } else {
      updatedFormData[index][name] = value;
    }

    setFormData(updatedFormData);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const data = new FormData();

    formData.forEach((item, index) => {
      data.append(
        `caruoselDetailsVM[${index}].caruoselTitle`,
        item.caruoselTitle
      );
      data.append(
        `caruoselDetailsVM[${index}].caruoselDescription`,
        item.caruoselDescription
      );
      data.append(
        `caruoselDetailsVM[${index}].caruoselLink`,
        item.caruoselLink
      );
      data.append(`caruoselDetailsVM[${index}].imgFile`, item.imgFile);
    });

    try {
      const response = await fetch(`${BASE_URL}/Caruosel/UploadCaruoselImage`, {
        method: "POST",
        body: data,
      });

      if (response.ok) {
        setFormData([initialFormData]);
        fileInputRef.current.value = null;
        if (childRef.current) {
          childRef.current.fetchData();
        }
        alert("Successfully Added");
        router.push("/dashboard/carouselimage"); // Example redirect after successful upload
      } else {
        toast.warning("Validation Error", {
          position: "top-left",
        });
      }
    } catch (error) {
      console.error("Error occurred during fetch: ", error);
      toast.error("Server Error", {
        position: "top-left",
      });
    }
  };

  const addImageField = () => {
    setFormData([
      ...formData,
      {
        caruoselTitle: "",
        caruoselDescription: "",
        caruoselLink: "",
        imgFile: null,
      },
    ]);
  };

  const removeImageField = (index) => {
    const updatedFormData = [...formData];
    updatedFormData.splice(index, 1);
    setFormData(updatedFormData);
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
        <Breadcrumb.Item>Carousel Image</Breadcrumb.Item>
      </Breadcrumb>

      <Button
        className="mt-4 text-white shadow-sm"
        onClick={() => setFormOpen(!formOpen)}
      >
        <HiOutlinePlus />
        &nbsp; Add Carousel Image
      </Button>
      {formOpen ? (
        <div className="content-surface overflow-hidden mt-4 ">
          <h1 className="text-base font-semibold leading-7 ml-4 mt-4 text-cyan-600">
            Add Information
          </h1>
          <form className="mr-4 ml-4 pt-4 pb-4" onSubmit={handleSubmit}>
            {formData.map((item, index) => (
              <Card className="max-w-auto mt-4" key={index}>
                <div className="sm:col-span-full mt-2">
                  <Label htmlFor={`caruoselTitle${index}`} value="Title" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="caruoselTitle"
                      id={`caruoselTitle${index}`}
                      value={item.caruoselTitle}
                      onChange={(event) => handleInputChange(event, index)}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-full mt-2">
                  <Label
                    htmlFor={`caruoselDescription${index}`}
                    value="Description"
                  />
                  <div className="mt-2">
                    <Textarea
                      name="caruoselDescription"
                      id={`caruoselDescription${index}`}
                      value={item.caruoselDescription}
                      onChange={(event) => handleInputChange(event, index)}
                    />
                  </div>
                </div>
                <div className="sm:col-span-full mt-2">
                  <Label htmlFor={`caruoselLink${index}`} value="Page Link" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="caruoselLink"
                      id={`caruoselLink${index}`}
                      value={item.caruoselLink}
                      onChange={(event) => handleInputChange(event, index)}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-full mt-2">
                  <Label htmlFor={`imgFile${index}`} value="Image" />
                  <div className="mt-2">
                    <FileInput
                      name="imgFile"
                      id={`imgFile${index}`}
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={(event) => handleInputChange(event, index)}
                      required
                    />
                  </div>
                </div>
                {index > 0 && (
                  <Button
                    type="button"
                    onClick={() => removeImageField(index)}
                    className="rounded-md bg-red-600 px-3 py-2 text-sm mt-2 font-semibold text-white shadow-sm hover:bg-red-500"
                  >
                    Remove
                  </Button>
                )}
              </Card>
            ))}
            <div className="flex justify-center">
              <Button
                type="button"
                onClick={addImageField}
                className=" bg-green-600 p-3 text-sm mt-2 font-semibold text-white shadow-sm hover:bg-green-500"
              >
                <HiPlus />
                &nbsp; Add
              </Button>
            </div>

            <Button
              type="submit"
              className="rounded-md bg-cyan-600 px-3 py-2 text-sm mt-2 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <HiSave />
              &nbsp; Save
            </Button>
          </form>
        </div>
      ) : (
        ""
      )}
      <div className="mt-2 mb-10">
        <ImageDetailsList ref={childRef} />
      </div>
      <ToastContainer />
    </div>
  );
};

export default CarouselImage;
