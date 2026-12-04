"use client";
import React, { useState, useRef, forwardRef, useEffect } from "react";
import {
  FileInput,
  Label,
  Button,
  TextInput,
  Textarea,
  Breadcrumb,
} from "flowbite-react";
import { HiOutlineXCircle, HiSave, HiHome } from "react-icons/hi";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import dynamic from "next/dynamic";
import BASE_URL from "../../urlConfig/urlConfig";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";

// Dynamically import JoditEditor with React.forwardRef
const JoditEditor = dynamic(
  () =>
    import("jodit-react").then((mod) =>
      // eslint-disable-next-line react/display-name
      forwardRef((props, ref) => <mod.default {...props} ref={ref} />)
    ),
  { ssr: false }
);

// Define initial state separately
const initialFormData = {
  AgentCode: "",
  AgentName: "",
  Contact: "",
  Designation: "",
  Experience: "",
  Address: "",
  Skill: "",
  Email: "",
  Description: "",
  ImgFile: null,
  FBLink: "",
  WebsiteLink: "",
  LinkedInLink: "",
  Status: true,
  Deleted: false,
};

const AddAgent = () => {
  const [formData, setFormData] = useState(initialFormData);
  const router = useRouter();
  const editor = useRef(null);
  const ImgFileRef = useRef(null)

  useEffect(() => {
    fetchAgentData()
  },[])


  const fetchAgentData = async () => {
    try{

        const response = await fetch(`${BASE_URL}/Agent/AgentsList`);
        if (response.ok){
          const data = await response.json()
          console.log(data)
    
          // finds the max agent code and increments it
          const maxAgentCode = data.reduce((max, Agent) => {
            const code = parseInt(Agent.agentCode,10);
            return code > max ? code : max
          },0)
    
          const nextAgentCode = (maxAgentCode + 1).toString().padStart(3,'0')
      
          setFormData((prevData) => ({
            ...prevData,
            AgentCode: nextAgentCode
          }))
        }else{
          const errorMessage = await response.text();
          console.log(`Error: ${errorMessage}`)
        }

    }catch(error){
      console.log("Error occured",error)
    }
  }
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

  // Handle Jodit Editor content change
  const handleEditorChange = (newContent) => {
    setFormData((prevData) => ({ ...prevData, Description: newContent }));
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    const formDataToSend = new FormData(); // Create a new FormData object
    Object.entries(formData).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });
    try {
      const response = await fetch(`${BASE_URL}/Agent/CreateAgent`, {
        method: "POST",
        body: formDataToSend,
      });
      if (response.ok) {
        toast.success("Successfully added agent!", {
          position: "bottom-right",
        });
        // Reset form data to initial state
        // router.push("/dashboard/agent/agentList")
        setFormData(initialFormData);
        ImgFileRef.current.value = null
      } else {
        const errorMessage = await response.text();
        console.error(`Failed to add data: ${errorMessage}`);
        toast.error(`Failed to add agent: ${errorMessage}`, {
          position: "top-right",
        });
      }

      fetchAgentData()
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please try again.", {
        position: "top-right",
      });
    }
  };

  return (
    <div className="">
      <Breadcrumb
        aria-label="Solid background breadcrumb example"
        className="bg-slate-200 px-5 py-3 rounded-md mt-4"
      >
        <Breadcrumb.Item icon={HiHome}>
          <Link href="/dashboard">Dashboard</Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>Add Agent</Breadcrumb.Item>
      </Breadcrumb>
      <div className="content-surface overflow-hidden mt-4">
        <form className="mr-4 ml-4 pt-4 pb-4" onSubmit={handleSubmit}>
          <div className="space-y-12">
            <div className="border-b border-gray-900/10 pb-12">
              <h2 className="text-base font-semibold leading-7 text-cyan-600">
                Add Agent Information
              </h2>
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <Label htmlFor="AgentCode" value="Agent Code" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="AgentCode"
                      id="AgentCode"
                      autoComplete="AgentCode"
                      value={formData.AgentCode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="AgentName" value="Agent Name" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="AgentName"
                      id="AgentName"
                      autoComplete="AgentName"
                      value={formData.AgentName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="Designation" value="Designation" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="Designation"
                      id="Designation"
                      autoComplete="Designation"
                      value={formData.Designation}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="Experience" value="Experience" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="Experience"
                      id="Experience"
                      autoComplete="Experience"
                      value={formData.Experience}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="Email" value="Email" />
                  <div className="mt-2">
                    <TextInput
                      type="email"
                      name="Email"
                      id="Email"
                      autoComplete="Email"
                      value={formData.Email}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="Contact" value="Contact Number" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="Contact"
                      id="Contact"
                      autoComplete="Contact"
                      value={formData.Contact}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-full">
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
                  <Label htmlFor="Skill" value="Skills" />
                  <div className="mt-2">
                    <Textarea
                      name="Skill"
                      id="Skill"
                      autoComplete="Skill"
                      value={formData.Skill}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="col-span-full">
                  <Label htmlFor="Description" value="Detail Information" />
                  <div className="mt-2">
                    <JoditEditor
                      ref={editor}
                      value={formData.Description}
                      config={{
                        readonly: false,
                        placeholder: "Start typing...",
                      }}
                      tabIndex={1}
                      onBlur={handleEditorChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-full">
                  <Label htmlFor="ImgFile" value="Upload Image" />
                  <div className="mt-2">
                    <FileInput
                      ref={ImgFileRef}
                      name="ImgFile"
                      id="ImgFile"
                      autoComplete="ImgFile"
                      accept="image/*"
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="FBLink" value="Facebook Link" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="FBLink"
                      id="FBLink"
                      autoComplete="FBLink"
                      value={formData.FBLink}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="WebsiteLink" value="Website Link" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="WebsiteLink"
                      id="WebsiteLink"
                      autoComplete="WebsiteLink"
                      value={formData.WebsiteLink}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="LinkedInLink" value="LinkedIn" />
                  <div className="mt-2">
                    <TextInput
                      type="text"
                      name="LinkedInLink"
                      id="LinkedInLink"
                      autoComplete="LinkedInLink"
                      value={formData.LinkedInLink}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-x-6">
            <Button
              color="failure"
              onClick={() => router.push("/dashboard/agent")}
            >
              <HiOutlineXCircle />
              &nbsp;Cancel
            </Button>
            <Button type="submit">
              <HiSave />
              &nbsp;Save
            </Button>
          </div>
        </form>
      </div>
      <ToastContainer />
    </div>
  );
};

export default AddAgent;
